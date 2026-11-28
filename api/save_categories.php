<?php
/**
 * BMK Industries - Save Categories API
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
if (!$body) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Empty request body']);
    exit;
}

$categories = json_decode($body, true);
if (json_last_error() !== JSON_ERROR_NONE || !is_array($categories)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid JSON']);
    exit;
}

$errors = [];

try {
    $pdo = get_pdo();

    $existingNames = $pdo->query('SELECT name FROM custom_categories')->fetchAll(PDO::FETCH_COLUMN);
    $newNames      = array_column($categories, 'name');

    $pdo->beginTransaction();

    $driver = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'sqlite') {
        $stmt = $pdo->prepare("
            INSERT OR REPLACE INTO `custom_categories` (`name`, `domain`)
            VALUES (?, ?)
        ");
    } else {
        $stmt = $pdo->prepare("
            INSERT INTO `custom_categories` (`name`, `domain`)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE `domain` = VALUES(`domain`)
        ");
    }

    foreach ($categories as $cat) {
        if (empty($cat['name']) || empty($cat['domain'])) continue;
        $stmt->execute([$cat['name'], $cat['domain']]);
    }

    $toDelete = array_diff($existingNames, $newNames);
    if (!empty($toDelete)) {
        $placeholders = implode(',', array_fill(0, count($toDelete), '?'));
        $pdo->prepare("DELETE FROM custom_categories WHERE name IN ($placeholders)")
            ->execute(array_values($toDelete));
    }

    $pdo->commit();
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $errors[] = 'MySQL error: ' . $e->getMessage();
}

if (empty($errors)) {
    echo json_encode(['success' => true, 'message' => 'Categories saved']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'errors' => $errors]);
}
