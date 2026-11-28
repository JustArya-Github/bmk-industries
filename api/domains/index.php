<?php
/**
 * BMK Industries - Domains REST API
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
            $stmt = $pdo->query("SELECT `name` FROM `custom_domains` ORDER BY `name`");
            $domains = $stmt->fetchAll(PDO::FETCH_COLUMN);
            echo json_encode($domains, JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Domain name is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("INSERT INTO `custom_domains` (`name`) VALUES (?)");
            $stmt->execute([$data['name']]);
            echo json_encode(['success' => true, 'message' => 'Domain created successfully'], JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Domain name and oldName are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE `custom_domains` SET `name` = ? WHERE `name` = ?");
            $stmt->execute([
                $data['name'],
                $data['oldName']
            ]);
            echo json_encode(['success' => true, 'message' => 'Domain updated successfully'], JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Domain name is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare('DELETE FROM `custom_domains` WHERE `name` = ?');
            $stmt->execute([$name]);

            // Update associated categories
            $upCat = $pdo->prepare("UPDATE `custom_categories` SET `domain` = 'General' WHERE `domain` = ?");
            $upCat->execute([$name]);

            // Update associated products
            $upProd = $pdo->prepare("UPDATE `products` SET `domain` = 'General' WHERE `domain` = ?");
            $upProd->execute([$name]);

            sync_products_to_json($pdo);

            echo json_encode(['success' => true, 'message' => 'Domain deleted successfully'], JSON_UNESCAPED_UNICODE);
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
