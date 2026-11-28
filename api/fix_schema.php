<?php
require_once __DIR__ . '/config.php';

header('Content-Type: text/plain');
echo "=== BMK Industries - Database Schema Fix ===\n\n";

try {
    $pdo = get_pdo();

    // 1. Fix custom_categories: Add domain column if missing
    $cols = $pdo->query("DESCRIBE custom_categories")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('domain', $cols)) {
        echo "Adding 'domain' column to 'custom_categories'...\n";
        $pdo->exec("ALTER TABLE `custom_categories` ADD COLUMN `domain` VARCHAR(255) NOT NULL AFTER `name` ");
        echo "✅ Success\n";
    } else {
        echo "Column 'domain' already exists in 'custom_categories'.\n";
    }

    // 2. Create custom_domains table if missing
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('custom_domains', $tables)) {
        echo "Creating 'custom_domains' table...\n";
        $pdo->exec("
            CREATE TABLE `custom_domains` (
              `id`         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
              `name`       VARCHAR(255)  NOT NULL,
              `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (`id`),
              UNIQUE KEY `uq_domain_name` (`name`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        echo "✅ Success\n";
    } else {
        echo "Table 'custom_domains' already exists.\n";
    }

    // 3. Ensure 'featured' column is boolean (tinyint) in products
    $productsCols = $pdo->query("DESCRIBE products")->fetchAll();
    $foundFeatured = false;
    foreach ($productsCols as $c) {
        if ($c['Field'] === 'featured') {
            $foundFeatured = true;
            break;
        }
    }
    if (!$foundFeatured) {
        echo "Adding 'featured' column to 'products'...\n";
        $pdo->exec("ALTER TABLE `products` ADD COLUMN `featured` TINYINT(1) NOT NULL DEFAULT 0 AFTER `technical_specification` ");
        echo "✅ Success\n";
    }

    // 4. Create uploaded_images table if missing
    if (!in_array('uploaded_images', $tables)) {
        echo "Creating 'uploaded_images' table...\n";
        $pdo->exec("
            CREATE TABLE `uploaded_images` (
              `id`            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
              `original_name` VARCHAR(255)  NOT NULL,
              `stored_name`   VARCHAR(255)  NOT NULL,
              `file_path`     VARCHAR(500)  NOT NULL,
              `public_url`    VARCHAR(500)  NOT NULL,
              `file_size`     INT UNSIGNED  NOT NULL,
              `mime_type`     VARCHAR(100)  NOT NULL,
              `product_id`    VARCHAR(100)  DEFAULT NULL,
              `uploaded_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (`id`),
              UNIQUE KEY `uq_stored_name` (`stored_name`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        echo "✅ Success\n";
    } else {
        echo "Table 'uploaded_images' already exists.\n";
    }

    // 5. Create catalogues table if missing
    if (!in_array('catalogues', $tables)) {
        echo "Creating 'catalogues' table...\n";
        $pdo->exec("
            CREATE TABLE `catalogues` (
              `id`         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
              `title`      VARCHAR(255)  NOT NULL,
              `file_url`   VARCHAR(500)  NOT NULL,
              `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        echo "✅ Success\n";
    } else {
        echo "Table 'catalogues' already exists.\n";
    }

    // 6. Create site_settings table if missing
    if (!in_array('site_settings', $tables)) {
        echo "Creating 'site_settings' table...\n";
        $pdo->exec("
            CREATE TABLE `site_settings` (
              `setting_key`   VARCHAR(100) NOT NULL,
              `setting_value` TEXT         NOT NULL,
              `updated_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              PRIMARY KEY (`setting_key`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        echo "✅ Success\n";
    } else {
        echo "Table 'site_settings' already exists.\n";
    }

    echo "\nDatabase schema is now up to date.\n";

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
