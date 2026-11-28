<?php
require_once __DIR__ . '/config.php';

echo "Starting synchronization of products.json to MySQL database...\n\n";

try {
    $pdo = get_pdo();
    
    $projectRoot  = dirname(__DIR__);
    $productsFile = $projectRoot . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'products.json';
    
    if (!file_exists($productsFile)) {
        die("products.json not found!\n");
    }
    
    $products = json_decode(file_get_contents($productsFile), true);
    if (!is_array($products)) {
        die("Invalid JSON format in products.json\n");
    }
    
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
    
    $count = 0;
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
        $count++;
    }
    
    $pdo->commit();
    echo "Successfully synced $count products to MySQL database!\n";
    
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    echo "Error: " . $e->getMessage() . "\n";
}
?>
