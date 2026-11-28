<?php
/**
 * BMK Industries - List Images API
 */

require_once __DIR__ . '/config.php';

set_cors_headers('GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$projectRoot = dirname(__DIR__);

if (is_dir($projectRoot . DIRECTORY_SEPARATOR . 'public')) {
    $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
} else {
    $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
}

if (!is_dir($uploadDir)) {
    echo json_encode([]);
    exit;
}

$allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf'];
$files = scandir($uploadDir);
$images = [];

foreach ($files as $file) {
    if ($file === '.' || $file === '..') continue;
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExt)) continue;
    $size = filesize($uploadDir . DIRECTORY_SEPARATOR . $file);
    $images[] = [
        'name' => $file,
        'url'  => 'images/products/' . $file,
        'size' => $size,
    ];
}

// Sort newest first
usort($images, fn($a, $b) => strcmp($b['name'], $a['name']));

echo json_encode($images);
