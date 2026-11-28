<?php
/**
 * BMK Industries - Blog Categories REST API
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
                SELECT c.*, 
                       (SELECT COUNT(*) FROM blog_posts p WHERE p.category_id = c.id AND p.status = 'published') as post_count
                FROM blog_categories c
                ORDER BY c.name ASC
            ");
            $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($categories, JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Category name is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $slug = trim($data['slug'] ?? '');
        if (empty($slug)) {
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        }

        try {
            // Check uniqueness
            $check = $pdo->prepare("SELECT id FROM blog_categories WHERE slug = ?");
            $check->execute([$slug]);
            if ($check->fetch()) {
                $slug .= '-' . time();
            }

            $stmt = $pdo->prepare("
                INSERT INTO blog_categories (name, slug, description, seo_title, meta_description)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $name,
                $slug,
                $data['description'] ?? null,
                $data['seo_title'] ?? null,
                $data['meta_description'] ?? null
            ]);
            $newId = (int)$pdo->lastInsertId();

            echo json_encode([
                'success' => true,
                'message' => 'Category created successfully',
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
                UPDATE blog_categories SET
                    name = ?,
                    slug = ?,
                    description = ?,
                    seo_title = ?,
                    meta_description = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $name,
                $slug,
                $data['description'] ?? null,
                $data['seo_title'] ?? null,
                $data['meta_description'] ?? null,
                $id
            ]);

            echo json_encode(['success' => true, 'message' => 'Category updated successfully'], JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Category ID is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            // Nullify category_id in posts
            $up = $pdo->prepare("UPDATE blog_posts SET category_id = NULL WHERE category_id = ?");
            $up->execute([$id]);

            $del = $pdo->prepare("DELETE FROM blog_categories WHERE id = ?");
            $del->execute([$id]);

            echo json_encode(['success' => true, 'message' => 'Category deleted successfully'], JSON_UNESCAPED_UNICODE);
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
