<?php
/**
 * BMK Industries - Save Products API (with MySQL)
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

$products = json_decode($body, true);
if (json_last_error() !== JSON_ERROR_NONE || !is_array($products)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid JSON: ' . json_last_error_msg()]);
    exit;
}

$errors = [];

try {
    $pdo = get_pdo();

    $existingIds = $pdo->query('SELECT id FROM products')->fetchAll(PDO::FETCH_COLUMN);
    $newIds      = array_column($products, 'id');

    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO `products`
          (`id`, `name`, `domain`, `category`, `description`, `long_description`,
           `image`, `specs`, `features`, `applications`, `spec_table`,
           `technical_specification`, `featured`, `datasheet_url`)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          `name`                    = VALUES(`name`),
          `domain`                  = VALUES(`domain`),
          `category`                = VALUES(`category`),
          `description`             = VALUES(`description`),
          `long_description`        = VALUES(`long_description`),
          `image`                   = VALUES(`image`),
          `specs`                   = VALUES(`specs`),
          `features`                = VALUES(`features`),
          `applications`            = VALUES(`applications`),
          `spec_table`              = VALUES(`spec_table`),
          `technical_specification` = VALUES(`technical_specification`),
          `featured`                = VALUES(`featured`),
          `datasheet_url`           = VALUES(`datasheet_url`),
          `updated_at`              = CURRENT_TIMESTAMP
    ");

    foreach ($products as $p) {
        $stmt->execute([
            $p['id']                      ?? null,
            $p['name']                    ?? null,
            $p['domain']                  ?? null,
            $p['category']                ?? null,
            $p['description']             ?? null,
            $p['longDescription']         ?? null,
            $p['image']                   ?? null,
            json_encode($p['specs']        ?? []),
            json_encode($p['features']     ?? []),
            json_encode($p['applications'] ?? []),
            json_encode($p['specTable']    ?? (object)[]),
            $p['technicalSpecification']  ?? null,
            isset($p['featured']) ? (int)(bool)$p['featured'] : 0,
            $p['datasheetUrl']            ?? null,
        ]);
    }

    // Remove products that no longer exist
    $toDelete = array_diff($existingIds, $newIds);
    if (!empty($toDelete)) {
        $placeholders = implode(',', array_fill(0, count($toDelete), '?'));
        $pdo->prepare("DELETE FROM products WHERE id IN ($placeholders)")
            ->execute(array_values($toDelete));
    }

    $pdo->commit();
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $errors[] = 'MySQL error: ' . $e->getMessage();
}

// Also write fallback JSON cache
$projectRoot  = dirname(__DIR__);
$productsFile = $projectRoot . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'products.json';

if (!is_dir(dirname($productsFile))) {
    mkdir(dirname($productsFile), 0755, true);
}

$written = file_put_contents(
    $productsFile,
    json_encode($products, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
);
if ($written === false) {
    $errors[] = 'Failed to write products.json cache';
}

if (empty($errors)) {
    echo json_encode([
        'success' => true,
        'message' => 'Products saved to MySQL + JSON cache',
        'count'   => count($products),
    ]);
} else {
    http_response_code(207);
    echo json_encode([
        'success' => false,
        'errors'  => $errors,
        'count'   => count($products),
    ]);
}
