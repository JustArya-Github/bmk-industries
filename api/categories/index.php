<?php
/**
 * BMK Industries - Categories REST API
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
            $stmt = $pdo->query("SELECT `name`, `domain` FROM `custom_categories` ORDER BY `name`");
            $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($categories as &$cat) {
                if (empty($cat['domain'])) {
                    $cat['domain'] = 'Other / Legacy';
                }
            }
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
        if (!$data || empty($data['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Category name is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("INSERT INTO `custom_categories` (`name`, `domain`) VALUES (?, ?)");
            $stmt->execute([
                $data['name'],
                $data['domain'] ?? ''
            ]);
            echo json_encode(['success' => true, 'message' => 'Category created successfully'], JSON_UNESCAPED_UNICODE);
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
        if (!$data || empty($data['name']) || empty($data['oldName'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Category name and oldName are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE `custom_categories` SET `name` = ?, `domain` = ? WHERE `name` = ?");
            $stmt->execute([
                $data['name'],
                $data['domain'] ?? '',
                $data['oldName']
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

        $name = $_GET['name'] ?? null;
        if (!$name) {
            $data = json_decode(file_get_contents('php://input'), true);
            $name = $data['name'] ?? null;
        }

        if (!$name) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Category name is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare('DELETE FROM `custom_categories` WHERE `name` = ?');
            $stmt->execute([$name]);

            // Update products that were using this category
            $updateStmt = $pdo->prepare("UPDATE `products` SET `category` = 'General' WHERE `category` = ?");
            $updateStmt->execute([$name]);

            sync_products_to_json($pdo);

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
