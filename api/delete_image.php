<?php
/**
 * BMK Industries - Delete Image API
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

$body     = file_get_contents('php://input');
$data     = json_decode($body, true);
$filename = $data['filename'] ?? null;

if (!$filename) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Filename is required']);
    exit;
}

if (strpos($filename, '..') !== false || strpos($filename, '/') !== false || strpos($filename, '\\') !== false) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid filename']);
    exit;
}

$projectRoot = dirname(__DIR__);

if (is_dir($projectRoot . DIRECTORY_SEPARATOR . 'public')) {
    $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
} else {
    $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
}

$filePath = $uploadDir . DIRECTORY_SEPARATOR . $filename;

if (file_exists($filePath)) {
    if (unlink($filePath)) {
        // Also remove from database
        try {
            $pdo = get_pdo();
            $stmt = $pdo->prepare("DELETE FROM `uploaded_images` WHERE `stored_name` = ?");
            $stmt->execute([$filename]);
        } catch (Throwable $e) {}

        echo json_encode(['success' => true, 'message' => 'Image deleted successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Failed to delete file']);
    }
} else {
    // If file doesn't exist on disk, still try to delete from DB just in case
    try {
        $pdo = get_pdo();
        $stmt = $pdo->prepare("DELETE FROM `uploaded_images` WHERE `stored_name` = ?");
        $stmt->execute([$filename]);
    } catch (Throwable $e) {}

    http_response_code(404);
    echo json_encode(['success' => false, 'error' => 'File not found on server']);
}
