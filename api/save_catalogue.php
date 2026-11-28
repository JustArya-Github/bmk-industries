<?php
/**
 * BMK Industries - Save Catalogue API
 */

require_once __DIR__ . '/config.php';

set_cors_headers('POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

if (!check_admin_auth()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized access']);
    exit;
}

$body = file_get_contents('php://input');
$data = json_decode($body, true);

if (!$data || empty($data['title']) || empty($data['file_url'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Title and file_url are required']);
    exit;
}

try {
    $pdo = get_pdo();
    
    if (!empty($data['id'])) {
        // Update
        $stmt = $pdo->prepare("UPDATE `catalogues` SET `title` = ?, `file_url` = ? WHERE `id` = ?");
        $stmt->execute([$data['title'], $data['file_url'], $data['id']]);
    } else {
        // Insert
        $stmt = $pdo->prepare("INSERT INTO `catalogues` (`title`, `file_url`) VALUES (?, ?)");
        $stmt->execute([$data['title'], $data['file_url']]);
    }

    echo json_encode(['success' => true]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
