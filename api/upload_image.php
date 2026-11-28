<?php
/**
 * BMK Industries - Image Upload API
 */

require_once __DIR__ . '/config.php';
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With, X-Admin-Token');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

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

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    $uploadErrors = [
        UPLOAD_ERR_INI_SIZE   => 'File exceeds server upload limit',
        UPLOAD_ERR_FORM_SIZE  => 'File exceeds form limit',
        UPLOAD_ERR_PARTIAL    => 'File was only partially uploaded',
        UPLOAD_ERR_NO_FILE    => 'No file was uploaded',
        UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
        UPLOAD_ERR_EXTENSION  => 'A PHP extension stopped the upload',
    ];
    $errCode = $_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE;
    $errMsg  = $uploadErrors[$errCode] ?? 'Unknown upload error';
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $errMsg]);
    exit;
}

$allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf'];
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($_FILES['image']['tmp_name']);

if (!in_array($mimeType, $allowedMimes)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid file type. Allowed: JPG, PNG, WEBP, GIF, SVG, PDF']);
    exit;
}

$maxSize = 10 * 1024 * 1024; // Increased to 10MB for PDFs
if ($_FILES['image']['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'File too large. Maximum size is 10 MB.']);
    exit;
}

$projectRoot = dirname(__DIR__);

// Support both Vite dev (public/) and production root
if (is_dir($projectRoot . DIRECTORY_SEPARATOR . 'public')) {
    $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
} else {
    $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
}

if (!is_dir($uploadDir)) {
    if (!mkdir($uploadDir, 0755, true)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Could not create upload directory']);
        exit;
    }
}

$extensions = [
    'image/jpeg'      => 'jpg',
    'image/png'       => 'png',
    'image/webp'      => 'webp',
    'image/gif'       => 'gif',
    'image/svg+xml'   => 'svg',
    'application/pdf' => 'pdf',
];
$ext      = $extensions[$mimeType];
$baseName = pathinfo($_FILES['image']['name'], PATHINFO_FILENAME);
$safeName = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $baseName);
$safeName = substr($safeName, 0, 80);
$fileName = $safeName . '_' . uniqid() . '.' . $ext;
$destPath = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

if (!move_uploaded_file($_FILES['image']['tmp_name'], $destPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to save file on server']);
    exit;
}

$publicUrl = 'images/products/' . $fileName;
$fileSize  = filesize($destPath);
$mimeType  = $mimeType; // already detected earlier

// Record in database
try {
    $pdo = get_pdo();
    $stmt = $pdo->prepare("
        INSERT INTO `uploaded_images` 
        (`original_name`, `stored_name`, `file_path`, `public_url`, `file_size`, `mime_type`) 
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $_FILES['image']['name'], 
        $fileName, 
        $destPath, 
        $publicUrl, 
        $fileSize, 
        $mimeType
    ]);
} catch (Throwable $e) {
    // Log error if needed: $e->getMessage()
}

echo json_encode([
    'success' => true,
    'url'     => $publicUrl,
    'message' => 'Image uploaded successfully',
]);
