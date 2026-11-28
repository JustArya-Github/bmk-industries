<?php
/**
 * BMK Industries - Blog Tags REST API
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

switch ($method) {
    case 'GET':
        try {
            $stmt = $pdo->query("
                SELECT t.*, 
                       (SELECT COUNT(*) FROM blog_post_tags pt 
                        JOIN blog_posts p ON p.id = pt.post_id 
                        WHERE pt.tag_id = t.id AND p.status = 'published') as post_count
                FROM blog_tags t
                ORDER BY t.name ASC
            ");
            $tags = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($tags, JSON_UNESCAPED_UNICODE);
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
        $name = trim($data['name'] ?? '');
        if (empty($name)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Tag name is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $slug = trim($data['slug'] ?? '');
        if (empty($slug)) {
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        }

        try {
            $check = $pdo->prepare("SELECT id FROM blog_tags WHERE slug = ?");
            $check->execute([$slug]);
            if ($check->fetch()) {
                $slug .= '-' . time();
            }

            $stmt = $pdo->prepare("
                INSERT INTO blog_tags (name, slug, seo_title, meta_description)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([
                $name,
                $slug,
                $data['seo_title'] ?? null,
                $data['meta_description'] ?? null
            ]);
            $newId = (int)$pdo->lastInsertId();

            echo json_encode([
                'success' => true,
                'message' => 'Tag created successfully',
                'id'      => $newId,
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
        $name = trim($data['name'] ?? '');
        if (!$id || empty($name)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'ID and name are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $slug = trim($data['slug'] ?? '');
        if (empty($slug)) {
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        }

        try {
            $stmt = $pdo->prepare("
                UPDATE blog_tags SET
                    name = ?,
                    slug = ?,
                    seo_title = ?,
                    meta_description = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $name,
                $slug,
                $data['seo_title'] ?? null,
                $data['meta_description'] ?? null,
                $id
            ]);

            echo json_encode(['success' => true, 'message' => 'Tag updated successfully'], JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Tag ID is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $delRel = $pdo->prepare("DELETE FROM blog_post_tags WHERE tag_id = ?");
            $delRel->execute([$id]);

            $del = $pdo->prepare("DELETE FROM blog_tags WHERE id = ?");
            $del->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Tag deleted successfully'], JSON_UNESCAPED_UNICODE);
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
