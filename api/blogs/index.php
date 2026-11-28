<?php
/**
 * BMK Industries - Blogs REST API
 */

require_once dirname(__DIR__) . '/config.php';

set_cors_headers('GET, POST, PUT, DELETE, OPTIONS');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = get_pdo();
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database connection failed: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Generate a clean URL slug from a title string.
 */
if (!function_exists('make_slug')) {
    function make_slug(string $title): string {
        $slug = preg_replace('~[^\pL\d]+~u', '-', $title);
        $slug = iconv('utf-8', 'us-ascii//TRANSLIT', $slug);
        $slug = preg_replace('~[^-\w]+~', '', $slug);
        $slug = trim($slug, '-');
        $slug = preg_replace('~-+~', '-', $slug);
        return strtolower($slug) ?: 'post-' . time();
    }
}

if (!function_exists('calc_reading_time')) {
    function calc_reading_time(string $content): int {
        $wordCount = str_word_count(strip_tags($content));
        return max(1, (int)ceil($wordCount / 200));
    }
}

switch ($method) {
    case 'GET':
        $isAdmin = check_admin_auth();
        $slug = $_GET['slug'] ?? null;
        $id = $_GET['id'] ?? null;

        // 1. Fetch Single Post by Slug or ID
        if ($slug || $id) {
            try {
                if ($slug) {
                    $stmt = $pdo->prepare("
                        SELECT p.*, c.name as category_name, c.slug as category_slug 
                        FROM blog_posts p 
                        LEFT JOIN blog_categories c ON c.id = p.category_id 
                        WHERE p.slug = ?
                    ");
                    $stmt->execute([$slug]);
                    $post = $stmt->fetch();

                    // If not found, check redirects
                    if (!$post) {
                        $redirStmt = $pdo->prepare("SELECT new_slug FROM blog_slug_redirects WHERE old_slug = ?");
                        $redirStmt->execute([$slug]);
                        $redirect = $redirStmt->fetch();
                        if ($redirect) {
                            echo json_encode([
                                'redirect' => true,
                                'new_slug' => $redirect['new_slug']
                            ], JSON_UNESCAPED_UNICODE);
                            exit;
                        }

                        http_response_code(404);
                        echo json_encode(['success' => false, 'error' => 'Blog post not found'], JSON_UNESCAPED_UNICODE);
                        exit;
                    }
                } else {
                    $stmt = $pdo->prepare("
                        SELECT p.*, c.name as category_name, c.slug as category_slug 
                        FROM blog_posts p 
                        LEFT JOIN blog_categories c ON c.id = p.category_id 
                        WHERE p.id = ?
                    ");
                    $stmt->execute([$id]);
                    $post = $stmt->fetch();

                    if (!$post) {
                        http_response_code(404);
                        echo json_encode(['success' => false, 'error' => 'Blog post not found'], JSON_UNESCAPED_UNICODE);
                        exit;
                    }
                }

                // Status check: non-admins can only see published posts with published_at in the past
                if (!$isAdmin && $post['status'] !== 'published') {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'error' => 'Blog post is not published'], JSON_UNESCAPED_UNICODE);
                    exit;
                }

                // Increment view count on public read
                if (!$isAdmin) {
                    $upView = $pdo->prepare("UPDATE blog_posts SET view_count = view_count + 1 WHERE id = ?");
                    $upView->execute([$post['id']]);
                    $post['view_count']++;
                }

                // Fetch tags for this post
                $tagStmt = $pdo->prepare("
                    SELECT t.id, t.name, t.slug 
                    FROM blog_tags t 
                    JOIN blog_post_tags pt ON pt.tag_id = t.id 
                    WHERE pt.post_id = ?
                    ORDER BY t.name ASC
                ");
                $tagStmt->execute([$post['id']]);
                $post['tags'] = $tagStmt->fetchAll(PDO::FETCH_ASSOC);

                // Fetch related posts (same category or common tags, published only)
                $relStmt = $pdo->prepare("
                    SELECT id, title, slug, excerpt, featured_image, featured_image_alt, published_at, reading_time, author_name 
                    FROM blog_posts 
                    WHERE status = 'published' AND id != ? AND (category_id = ? OR category_id IS NOT NULL)
                    ORDER BY (category_id = ?) DESC, published_at DESC 
                    LIMIT 3
                ");
                $relStmt->execute([$post['id'], $post['category_id'], $post['category_id']]);
                $post['related_posts'] = $relStmt->fetchAll(PDO::FETCH_ASSOC);

                echo json_encode($post, JSON_UNESCAPED_UNICODE);
            } catch (Throwable $e) {
                http_response_code(500);
                echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
            }
            break;
        }

        // 2. Fetch Blog Posts Listing (Paginated with Filters)
        try {
            $page = max(1, (int)($_GET['page'] ?? 1));
            $limit = max(1, min(100, (int)($_GET['limit'] ?? 9)));
            $offset = ($page - 1) * $limit;

            $statusFilter = $_GET['status'] ?? ($isAdmin ? 'all' : 'published');
            $categorySlug = trim($_GET['category'] ?? '');
            $tagSlug = trim($_GET['tag'] ?? '');
            $search = trim($_GET['search'] ?? '');
            $featured = isset($_GET['featured']) ? (int)$_GET['featured'] : null;

            $where = [];
            $params = [];

            // Public users always see published posts
            if (!$isAdmin || $statusFilter === 'published') {
                $where[] = "p.status = 'published'";
            } elseif ($statusFilter !== 'all' && in_array($statusFilter, ['draft', 'scheduled'])) {
                $where[] = "p.status = ?";
                $params[] = $statusFilter;
            }

            if (!empty($categorySlug)) {
                $where[] = "c.slug = ?";
                $params[] = $categorySlug;
            }

            if (!empty($tagSlug)) {
                $where[] = "p.id IN (SELECT pt.post_id FROM blog_post_tags pt JOIN blog_tags t ON t.id = pt.tag_id WHERE t.slug = ?)";
                $params[] = $tagSlug;
            }

            if (!empty($search)) {
                $where[] = "(p.title LIKE ? OR p.excerpt LIKE ? OR p.content LIKE ? OR p.focus_keyword LIKE ?)";
                $searchPattern = "%$search%";
                $params[] = $searchPattern;
                $params[] = $searchPattern;
                $params[] = $searchPattern;
                $params[] = $searchPattern;
            }

            if ($featured !== null) {
                $where[] = "p.is_featured = ?";
                $params[] = $featured;
            }

            $whereSql = !empty($where) ? "WHERE " . implode(" AND ", $where) : "";

            // Total count
            $countStmt = $pdo->prepare("
                SELECT COUNT(*) 
                FROM blog_posts p 
                LEFT JOIN blog_categories c ON c.id = p.category_id 
                $whereSql
            ");
            $countStmt->execute($params);
            $total = (int)$countStmt->fetchColumn();

            // Main query
            $query = "
                SELECT p.*, c.name as category_name, c.slug as category_slug 
                FROM blog_posts p 
                LEFT JOIN blog_categories c ON c.id = p.category_id 
                $whereSql 
                ORDER BY p.is_pinned DESC, p.published_at DESC, p.created_at DESC 
                LIMIT $limit OFFSET $offset
            ";
            $stmt = $pdo->prepare($query);
            $stmt->execute($params);
            $posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Attach tags to each post
            if (!empty($posts)) {
                $postIds = array_column($posts, 'id');
                $placeholders = implode(',', array_fill(0, count($postIds), '?'));
                $tagsStmt = $pdo->prepare("
                    SELECT pt.post_id, t.id, t.name, t.slug 
                    FROM blog_post_tags pt 
                    JOIN blog_tags t ON t.id = pt.tag_id 
                    WHERE pt.post_id IN ($placeholders)
                    ORDER BY t.name ASC
                ");
                $tagsStmt->execute($postIds);
                $allTags = $tagsStmt->fetchAll(PDO::FETCH_ASSOC);

                $tagsByPost = [];
                foreach ($allTags as $t) {
                    $tagsByPost[$t['post_id']][] = [
                        'id'   => $t['id'],
                        'name' => $t['name'],
                        'slug' => $t['slug'],
                    ];
                }

                foreach ($posts as &$post) {
                    $post['tags'] = $tagsByPost[$post['id']] ?? [];
                }
            }

            // Stats for Admin Overview
            $stats = [];
            if ($isAdmin) {
                $statStmt = $pdo->query("
                    SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
                        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft,
                        SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as scheduled
                    FROM blog_posts
                ");
                $stats = $statStmt->fetch(PDO::FETCH_ASSOC);
            }

            echo json_encode([
                'posts'       => $posts,
                'total'       => $total,
                'page'        => $page,
                'limit'       => $limit,
                'totalPages'  => (int)ceil($total / $limit),
                'stats'       => $stats
            ], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'POST':
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $title = trim($data['title'] ?? '');
        $content = trim($data['content'] ?? '');

        if (empty($title) || empty($content)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Title and content are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $slug = trim($data['slug'] ?? '');
        if (empty($slug)) {
            $slug = make_slug($title);
        } else {
            $slug = make_slug($slug);
        }

        try {
            // Guarantee unique slug
            $check = $pdo->prepare("SELECT id FROM blog_posts WHERE slug = ?");
            $check->execute([$slug]);
            if ($check->fetch()) {
                $slug .= '-' . time();
            }

            $readingTime = calc_reading_time($content);
            $status = in_array($data['status'] ?? '', ['draft', 'published', 'scheduled']) ? $data['status'] : 'draft';
            
            $publishedAt = null;
            if ($status === 'published') {
                $publishedAt = !empty($data['published_at']) ? $data['published_at'] : date('Y-m-d H:i:s');
            } elseif ($status === 'scheduled') {
                $publishedAt = !empty($data['published_at']) ? $data['published_at'] : date('Y-m-d H:i:s', strtotime('+1 day'));
            }

            $excerpt = trim($data['excerpt'] ?? '');
            if (empty($excerpt)) {
                $clean = strip_tags($content);
                $excerpt = mb_substr($clean, 0, 160) . (mb_strlen($clean) > 160 ? '...' : '');
            }

            $stmt = $pdo->prepare("
                INSERT INTO blog_posts (
                    title, slug, excerpt, content, featured_image, featured_image_alt,
                    author_name, category_id, status, published_at, reading_time,
                    is_featured, is_pinned, meta_title, meta_description, focus_keyword,
                    secondary_keywords, canonical_url, robots_index, robots_follow,
                    og_title, og_description, og_image, twitter_title, twitter_description, twitter_image
                ) VALUES (
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?,
                    ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?
                )
            ");

            $stmt->execute([
                $title,
                $slug,
                $excerpt,
                $content,
                $data['featured_image'] ?? null,
                $data['featured_image_alt'] ?? null,
                $data['author_name'] ?? 'BMK Technical Team',
                !empty($data['category_id']) ? (int)$data['category_id'] : null,
                $status,
                $publishedAt,
                $readingTime,
                isset($data['is_featured']) ? (int)(bool)$data['is_featured'] : 0,
                isset($data['is_pinned']) ? (int)(bool)$data['is_pinned'] : 0,
                $data['meta_title'] ?? $title,
                $data['meta_description'] ?? $excerpt,
                $data['focus_keyword'] ?? null,
                $data['secondary_keywords'] ?? null,
                $data['canonical_url'] ?? null,
                isset($data['robots_index']) ? (int)(bool)$data['robots_index'] : 1,
                isset($data['robots_follow']) ? (int)(bool)$data['robots_follow'] : 1,
                $data['og_title'] ?? $title,
                $data['og_description'] ?? $excerpt,
                $data['og_image'] ?? ($data['featured_image'] ?? null),
                $data['twitter_title'] ?? $title,
                $data['twitter_description'] ?? $excerpt,
                $data['twitter_image'] ?? ($data['featured_image'] ?? null)
            ]);

            $newPostId = (int)$pdo->lastInsertId();

            // Insert tags
            if (!empty($data['tag_ids']) && is_array($data['tag_ids'])) {
                $tagIns = $pdo->prepare("INSERT OR IGNORE INTO blog_post_tags (post_id, tag_id) VALUES (?, ?)");
                foreach ($data['tag_ids'] as $tagId) {
                    $tagIns->execute([$newPostId, (int)$tagId]);
                }
            }

            echo json_encode([
                'success' => true,
                'message' => 'Blog post created successfully',
                'id'      => $newPostId,
                'slug'    => $slug
            ], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'PUT':
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $id = $data['id'] ?? null;
        $title = trim($data['title'] ?? '');
        $content = trim($data['content'] ?? '');

        if (!$id || empty($title) || empty($content)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID, title, and content are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            // Fetch old post to check slug changes
            $oldStmt = $pdo->prepare("SELECT slug, status FROM blog_posts WHERE id = ?");
            $oldStmt->execute([$id]);
            $oldPost = $oldStmt->fetch();
            if (!$oldPost) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Blog post not found'], JSON_UNESCAPED_UNICODE);
                exit;
            }

            $newSlug = trim($data['slug'] ?? '');
            if (empty($newSlug)) {
                $newSlug = make_slug($title);
            } else {
                $newSlug = make_slug($newSlug);
            }

            // Track slug redirect if slug changed on a published article
            if ($oldPost['status'] === 'published' && $oldPost['slug'] !== $newSlug) {
                $redir = $pdo->prepare("INSERT OR REPLACE INTO blog_slug_redirects (old_slug, new_slug) VALUES (?, ?)");
                $redir->execute([$oldPost['slug'], $newSlug]);
            }

            $readingTime = calc_reading_time($content);
            $status = in_array($data['status'] ?? '', ['draft', 'published', 'scheduled']) ? $data['status'] : 'draft';
            
            $publishedAt = $data['published_at'] ?? null;
            if ($status === 'published' && empty($publishedAt)) {
                $publishedAt = date('Y-m-d H:i:s');
            }

            $excerpt = trim($data['excerpt'] ?? '');
            if (empty($excerpt)) {
                $clean = strip_tags($content);
                $excerpt = mb_substr($clean, 0, 160) . (mb_strlen($clean) > 160 ? '...' : '');
            }

            $stmt = $pdo->prepare("
                UPDATE blog_posts SET
                    title = ?,
                    slug = ?,
                    excerpt = ?,
                    content = ?,
                    featured_image = ?,
                    featured_image_alt = ?,
                    author_name = ?,
                    category_id = ?,
                    status = ?,
                    published_at = ?,
                    reading_time = ?,
                    is_featured = ?,
                    is_pinned = ?,
                    meta_title = ?,
                    meta_description = ?,
                    focus_keyword = ?,
                    secondary_keywords = ?,
                    canonical_url = ?,
                    robots_index = ?,
                    robots_follow = ?,
                    og_title = ?,
                    og_description = ?,
                    og_image = ?,
                    twitter_title = ?,
                    twitter_description = ?,
                    twitter_image = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ");

            $stmt->execute([
                $title,
                $newSlug,
                $excerpt,
                $content,
                $data['featured_image'] ?? null,
                $data['featured_image_alt'] ?? null,
                $data['author_name'] ?? 'BMK Technical Team',
                !empty($data['category_id']) ? (int)$data['category_id'] : null,
                $status,
                $publishedAt,
                $readingTime,
                isset($data['is_featured']) ? (int)(bool)$data['is_featured'] : 0,
                isset($data['is_pinned']) ? (int)(bool)$data['is_pinned'] : 0,
                $data['meta_title'] ?? $title,
                $data['meta_description'] ?? $excerpt,
                $data['focus_keyword'] ?? null,
                $data['secondary_keywords'] ?? null,
                $data['canonical_url'] ?? null,
                isset($data['robots_index']) ? (int)(bool)$data['robots_index'] : 1,
                isset($data['robots_follow']) ? (int)(bool)$data['robots_follow'] : 1,
                $data['og_title'] ?? $title,
                $data['og_description'] ?? $excerpt,
                $data['og_image'] ?? ($data['featured_image'] ?? null),
                $data['twitter_title'] ?? $title,
                $data['twitter_description'] ?? $excerpt,
                $data['twitter_image'] ?? ($data['featured_image'] ?? null),
                $id
            ]);

            // Update tags
            $delTags = $pdo->prepare("DELETE FROM blog_post_tags WHERE post_id = ?");
            $delTags->execute([$id]);

            if (!empty($data['tag_ids']) && is_array($data['tag_ids'])) {
                $tagIns = $pdo->prepare("INSERT OR IGNORE INTO blog_post_tags (post_id, tag_id) VALUES (?, ?)");
                foreach ($data['tag_ids'] as $tagId) {
                    $tagIns->execute([$id, (int)$tagId]);
                }
            }

            echo json_encode([
                'success' => true,
                'message' => 'Blog post updated successfully',
                'id'      => $id,
                'slug'    => $newSlug
            ], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'DELETE':
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            $data = json_decode(file_get_contents('php://input'), true);
            $id = $data['id'] ?? null;
        }

        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Blog post ID is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $delTags = $pdo->prepare("DELETE FROM blog_post_tags WHERE post_id = ?");
            $delTags->execute([$id]);

            $del = $pdo->prepare("DELETE FROM blog_posts WHERE id = ?");
            $del->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Blog post deleted successfully'], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
        break;
}
