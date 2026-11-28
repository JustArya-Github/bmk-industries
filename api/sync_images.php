<?php
require_once __DIR__ . '/config.php';

header('Content-Type: text/plain');
echo "=== BMK Industries - Image Sync Tool ===\n\n";

try {
    $pdo = get_pdo();
    $projectRoot = dirname(__DIR__);

    if (is_dir($projectRoot . DIRECTORY_SEPARATOR . 'public')) {
        $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
    } else {
        $uploadDir = $projectRoot . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products';
    }

    if (!is_dir($uploadDir)) {
        die("❌ Upload directory not found: $uploadDir\n");
    }

    $allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'pdf'];
    $files = scandir($uploadDir);
    $count = 0;
    $skipped = 0;

    $stmt = $pdo->prepare("
        INSERT IGNORE INTO `uploaded_images` 
        (`original_name`, `stored_name`, `file_path`, `public_url`, `file_size`, `mime_type`) 
        VALUES (?, ?, ?, ?, ?, ?)
    ");

    foreach ($files as $file) {
        if ($file === '.' || $file === '..') continue;
        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        if (!in_array($ext, $allowedExt)) continue;

        $filePath  = $uploadDir . DIRECTORY_SEPARATOR . $file;
        $publicUrl = 'images/products/' . $file;
        $fileSize  = filesize($filePath);
        
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($filePath);

        $stmt->execute([
            $file,      // original_name (we use the filename as fallback)
            $file,      // stored_name
            $filePath,  // file_path
            $publicUrl, // public_url
            $fileSize,  // file_size
            $mimeType   // mime_type
        ]);

        if ($stmt->rowCount() > 0) {
            echo "✅ Synced: $file\n";
            $count++;
        } else {
            $skipped++;
        }
    }

    echo "\nSync Complete!\n";
    echo "Total new images synced: $count\n";
    echo "Images already in DB (skipped): $skipped\n";

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
