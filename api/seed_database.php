<?php
/**
 * BMK Industries - Database Seeding & Initialization API
 * Supports both MySQL and SQLite drivers seamlessly.
 */

require_once __DIR__ . '/config.php';

set_cors_headers('POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!check_admin_auth()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized access'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Get the raw POST data
$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? 'seed'; // 'seed' (sync) or 'reset_seed' (full reset & seed)

try {
    $pdo = get_pdo();
    $driver = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME); // 'mysql' or 'sqlite'
    $isSqlite = ($driver === 'sqlite');

    if ($action === 'reset_seed') {
        if ($isSqlite) {
            // Full Reset for SQLite
            $pdo->exec("PRAGMA foreign_keys = OFF;");
            $tables = ['uploaded_images', 'quote_requests', 'admin_sessions', 'custom_categories', 'custom_domains', 'products', 'catalogues', 'site_settings'];
            foreach ($tables as $tbl) {
                $pdo->exec("DROP TABLE IF EXISTS `$tbl`");
            }
            init_sqlite_schema($pdo);
            $pdo->exec("PRAGMA foreign_keys = ON;");
        } else {
            // Full Reset for MySQL
            $sqlFile = dirname(__DIR__) . '/database/bmk_industries.sql';
            if (!file_exists($sqlFile)) {
                throw new Exception("Schema file database/bmk_industries.sql not found");
            }

            $sql = file_get_contents($sqlFile);
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 0");

            $queries = array_filter(array_map('trim', explode(';', $sql)));
            foreach ($queries as $query) {
                if (!empty($query)) {
                    $pdo->exec($query);
                }
            }

            // Supplementary tables for MySQL
            $pdo->exec("DROP TABLE IF EXISTS `catalogues`");
            $pdo->exec("CREATE TABLE `catalogues` (
              `id`         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
              `title`      VARCHAR(255)  NOT NULL,
              `file_url`   VARCHAR(500)  NOT NULL,
              `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
              PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

            $pdo->exec("DROP TABLE IF EXISTS `site_settings`");
            $pdo->exec("CREATE TABLE `site_settings` (
              `setting_key`   VARCHAR(100) NOT NULL,
              `setting_value` TEXT         NOT NULL,
              `updated_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              PRIMARY KEY (`setting_key`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

            $pdo->exec("SET FOREIGN_KEY_CHECKS = 1");
        }
    }

    // Load data/products.json and seed the tables
    $productsFile = dirname(__DIR__) . '/data/products.json';
    if (!file_exists($productsFile)) {
        throw new Exception("Data file data/products.json not found");
    }

    $products = json_decode(file_get_contents($productsFile), true);
    if (!is_array($products)) {
        throw new Exception("Invalid JSON format in products.json");
    }

    $pdo->beginTransaction();

    // 1. Extract unique domains and categories from products.json
    $domains = [];
    $categories = []; // key: category_name, value: domain_name

    foreach ($products as $p) {
        $dom = trim($p['domain'] ?? '');
        $cat = trim($p['category'] ?? '');

        if (!empty($dom)) {
            $domains[$dom] = true;
            if (!empty($cat)) {
                $categories[$cat] = $dom;
            }
        }
    }

    // Insert domains (dialect-aware)
    if ($isSqlite) {
        $stmtDomain = $pdo->prepare("INSERT OR IGNORE INTO `custom_domains` (`name`) VALUES (?)");
    } else {
        $stmtDomain = $pdo->prepare("INSERT INTO `custom_domains` (`name`) VALUES (?) ON DUPLICATE KEY UPDATE `name` = `name`");
    }
    foreach (array_keys($domains) as $dName) {
        $stmtDomain->execute([$dName]);
    }

    // Insert categories (dialect-aware)
    if ($isSqlite) {
        $stmtCat = $pdo->prepare("INSERT OR REPLACE INTO `custom_categories` (`name`, `domain`) VALUES (?, ?)");
    } else {
        $stmtCat = $pdo->prepare("INSERT INTO `custom_categories` (`name`, `domain`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `domain` = VALUES(`domain`)");
    }
    foreach ($categories as $cName => $dName) {
        $stmtCat->execute([$cName, $dName]);
    }

    // 2. Insert Products (dialect-aware)
    if ($isSqlite) {
        $stmtProd = $pdo->prepare("
            INSERT OR REPLACE INTO `products`
              (`id`, `name`, `domain`, `category`, `description`, `long_description`,
               `image`, `specs`, `features`, `applications`, `spec_table`,
               `technical_specification`, `featured`, `datasheet_url`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
    } else {
        $stmtProd = $pdo->prepare("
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
              `datasheet_url`           = VALUES(`datasheet_url`)
        ");
    }

    $productCount = 0;
    foreach ($products as $p) {
        $stmtProd->execute([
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
        $productCount++;
    }

    // 3. Seed Default Site Settings (if empty)
    $stmtCheckSettings = $pdo->query("SELECT COUNT(*) FROM `site_settings`");
    if ($stmtCheckSettings->fetchColumn() == 0) {
        if ($isSqlite) {
            $stmtInsertSetting = $pdo->prepare("INSERT OR REPLACE INTO `site_settings` (`setting_key`, `setting_value`) VALUES (?, ?)");
        } else {
            $stmtInsertSetting = $pdo->prepare("INSERT INTO `site_settings` (`setting_key`, `setting_value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`)");
        }
        $stmtInsertSetting->execute(['terms_url', '']);
        $stmtInsertSetting->execute(['policy_url', '']);
    }

    // 4. Seed sample Quote Requests if doing a full reset
    if ($action === 'reset_seed') {
        $dummyQuotes = [
            [
                'product_id'   => 'pg-01',
                'product_name' => 'BMK-PG 0 All SS Differential Pressure Gauge (Diaphragm)',
                'name'         => 'John Doe',
                'email'        => 'john.doe@example.com',
                'phone'        => '+1 555-0199',
                'company'      => 'Apex Engineering Solutions',
                'message'      => 'We require 15 units of the pg-01 gauge with liquid filling for filter monitoring. Please provide a quote.',
                'status'       => 'new'
            ],
            [
                'product_id'   => 'tg-01',
                'product_name' => 'Bimetal Temperature Gauge',
                'name'         => 'Sarah Jenkins',
                'email'        => 'sarah.j@industrialcorp.org',
                'phone'        => '+44 20 7946 0958',
                'company'      => 'Global Tech Power',
                'message'      => 'Looking for a bimetal temperature gauge with 10mm stem diameter. Can you confirm the availability?',
                'status'       => 'in_progress'
            ]
        ];

        $stmtQuote = $pdo->prepare("
            INSERT INTO `quote_requests` 
              (`product_id`, `product_name`, `name`, `email`, `phone`, `company`, `message`, `status`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        foreach ($dummyQuotes as $q) {
            $stmtQuote->execute([
                $q['product_id'],
                $q['product_name'],
                $q['name'],
                $q['email'],
                $q['phone'],
                $q['company'],
                $q['message'],
                $q['status']
            ]);
        }
    }

    $pdo->commit();

    // Ensure data/products.json is synced
    sync_products_to_json($pdo);

    echo json_encode([
        'success' => true,
        'message' => "Successfully seeded $productCount products, " . count($domains) . " domains, and " . count($categories) . " categories."
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
