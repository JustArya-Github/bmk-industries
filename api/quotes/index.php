<?php
/**
 * BMK Industries - Quote Requests REST API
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
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->query("SELECT * FROM `quote_requests` ORDER BY `created_at` DESC");
            $quotes = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($quotes, JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'POST':
        // Public endpoint to request a quote
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data || empty($data['name']) || empty($data['email'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Name and email are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("
                INSERT INTO `quote_requests` 
                  (`product_id`, `product_name`, `name`, `email`, `phone`, `company`, `message`, `status`)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'new')
            ");
            $stmt->execute([
                $data['productId'] ?? null,
                $data['productName'] ?? null,
                $data['name'],
                $data['email'],
                $data['phone'] ?? null,
                $data['company'] ?? null,
                $data['message'] ?? null
            ]);
            echo json_encode(['success' => true, 'message' => 'Quote request submitted successfully'], JSON_UNESCAPED_UNICODE);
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
        if (!$data || empty($data['id']) || empty($data['status'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Request ID and Status are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE `quote_requests` SET `status` = ? WHERE `id` = ?");
            $stmt->execute([
                $data['status'],
                $data['id']
            ]);
            echo json_encode(['success' => true, 'message' => 'Quote request status updated successfully'], JSON_UNESCAPED_UNICODE);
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
            echo json_encode(['success' => false, 'error' => 'Request ID is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare('DELETE FROM `quote_requests` WHERE `id` = ?');
            $stmt->execute([$id]);
            echo json_encode(['success' => true, 'message' => 'Quote request deleted successfully'], JSON_UNESCAPED_UNICODE);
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
