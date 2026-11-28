<?php
/**
 * BMK Industries — Database Configuration & API Helpers
 */

// =========================================================================
// ERROR AND EXCEPTION HANDLING
// Guarantee that ALL errors and uncaught exceptions output valid JSON
// =========================================================================
ini_set('display_errors', '0');
error_reporting(E_ALL);

set_exception_handler(function (Throwable $e) {
    while (ob_get_level()) {
        ob_end_clean();
    }
    if (!headers_sent()) {
        http_response_code(500);
        set_cors_headers('GET, POST, PUT, DELETE, OPTIONS');
    }
    echo json_encode([
        'success' => false,
        'error'   => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
    exit;
});

register_shutdown_function(function () {
    $error = error_get_last();
    if ($error !== null && in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        while (ob_get_level()) {
            ob_end_clean();
        }
        if (!headers_sent()) {
            http_response_code(500);
            set_cors_headers('GET, POST, PUT, DELETE, OPTIONS');
        }
        echo json_encode([
            'success' => false,
            'error'   => 'Server Error: ' . $error['message']
        ], JSON_UNESCAPED_UNICODE);
    }
});

// =========================================================================
// DATABASE CONFIGURATION (Hostinger / Local XAMPP)
// For Hostinger: Create a database in hPanel, then update the values below.
// =========================================================================
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');       // Hostinger database host (usually 'localhost')
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'u235860240_bmk_industries');   // Set your Hostinger database name
define('DB_USER', getenv('DB_USER') ?: 'u235860240_bmk');             // Set your Hostinger database user
define('DB_PASS', getenv('DB_PASS') ?: '');                 // Set your Hostinger database password

// SMTP Configuration (Gmail)
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 465);

define('SMTP_USER', 'basujojo01@gmail.com');
define('SMTP_PASS', ''); // ENTER YOUR GOOGLE APP PASSWORD HERE
define('SMTP_FROM_EMAIL', 'basujojo01@gmail.com');
define('SMTP_FROM_NAME', 'BMK Industries');

// Admin credentials
define('ADMIN_EMAIL', 'basujojo01@gmail.com');

// This is a bcrypt hash of 'BMKIndustries@123'
define('ADMIN_PASSWORD_HASH', getenv('ADMIN_PASSWORD') ?: '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
// Plain fallback for local dev only (remove in production)
define('ADMIN_PASSWORD_PLAIN', getenv('ADMIN_PASSWORD_PLAIN') ?: 'BMKIndustries@123');

// Admin token (used for stateless API auth since PHP built-in server doesn't share sessions)
define('ADMIN_API_TOKEN', 'BMK_ADMIN_' . md5(ADMIN_EMAIL . ADMIN_PASSWORD_PLAIN));

define('ALLOWED_ORIGIN', '*');

/**
 * Get resilient PDO database connection.
 * Attempts MySQL first; if unavailable (local dev, offline MySQL), falls back cleanly to SQLite.
 */
function get_pdo(): PDO {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    // 1. Try MySQL (try specified host, and 127.0.0.1 if localhost failed socket connection)
    $mysqlHosts = [DB_HOST];
    if (DB_HOST === 'localhost') {
        $mysqlHosts[] = '127.0.0.1';
    }

    foreach ($mysqlHosts as $host) {
        try {
            $dsnWithoutDb = sprintf('mysql:host=%s;port=%s;charset=utf8mb4', $host, DB_PORT);
            try {
                $tempPdo = new PDO($dsnWithoutDb, DB_USER, DB_PASS, $options);
                $tempPdo->exec(sprintf("CREATE DATABASE IF NOT EXISTS `%s` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci", DB_NAME));
                $tempPdo = null;
            } catch (Throwable $ignore) {
                // Ignore failure to create DB; try selecting directly next
            }

            $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, DB_PORT, DB_NAME);
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
            return $pdo;
        } catch (Throwable $e) {
            // Try next candidate or fall back to SQLite
            continue;
        }
    }

    // 2. Fallback to SQLite (local dev or MySQL offline)
    $dbDir = dirname(__DIR__) . '/database';
    if (!is_dir($dbDir)) {
        @mkdir($dbDir, 0755, true);
    }
    $sqliteFile = $dbDir . '/bmk_industries.sqlite';

    $pdo = new PDO('sqlite:' . $sqliteFile, null, null, $options);
    $pdo->exec('PRAGMA foreign_keys = ON;');
    $pdo->exec('PRAGMA journal_mode = WAL;');

    init_sqlite_schema($pdo);
    return $pdo;
}

/**
 * Initializes SQLite schema and seeds with existing data if tables are empty.
 */
function init_sqlite_schema(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `products` (
            `id`                      TEXT PRIMARY KEY,
            `name`                    TEXT NOT NULL,
            `domain`                  TEXT NOT NULL,
            `category`                TEXT NOT NULL,
            `description`             TEXT NOT NULL,
            `long_description`        TEXT DEFAULT NULL,
            `image`                   TEXT DEFAULT NULL,
            `specs`                   TEXT DEFAULT NULL,
            `features`                TEXT DEFAULT NULL,
            `applications`            TEXT DEFAULT NULL,
            `spec_table`              TEXT DEFAULT NULL,
            `technical_specification` TEXT DEFAULT NULL,
            `featured`                INTEGER NOT NULL DEFAULT 0,
            `datasheet_url`           TEXT DEFAULT NULL,
            `created_at`              TEXT DEFAULT CURRENT_TIMESTAMP,
            `updated_at`              TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `custom_domains` (
            `id`         INTEGER PRIMARY KEY AUTOINCREMENT,
            `name`       TEXT NOT NULL UNIQUE,
            `created_at` TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `custom_categories` (
            `id`         INTEGER PRIMARY KEY AUTOINCREMENT,
            `name`       TEXT NOT NULL UNIQUE,
            `domain`     TEXT NOT NULL,
            `created_at` TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `quote_requests` (
            `id`           INTEGER PRIMARY KEY AUTOINCREMENT,
            `product_id`   TEXT DEFAULT NULL,
            `product_name` TEXT DEFAULT NULL,
            `name`         TEXT NOT NULL,
            `email`        TEXT NOT NULL,
            `phone`        TEXT DEFAULT NULL,
            `company`      TEXT DEFAULT NULL,
            `message`      TEXT DEFAULT NULL,
            `status`       TEXT NOT NULL DEFAULT 'new',
            `created_at`   TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `site_settings` (
            `setting_key`   TEXT PRIMARY KEY,
            `setting_value` TEXT NOT NULL,
            `updated_at`    TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `catalogues` (
            `id`         INTEGER PRIMARY KEY AUTOINCREMENT,
            `title`      TEXT NOT NULL,
            `file_url`   TEXT NOT NULL,
            `created_at` TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `uploaded_images` (
            `id`            INTEGER PRIMARY KEY AUTOINCREMENT,
            `original_name` TEXT NOT NULL,
            `stored_name`   TEXT NOT NULL UNIQUE,
            `file_path`     TEXT NOT NULL,
            `public_url`    TEXT NOT NULL,
            `file_size`     INTEGER NOT NULL,
            `mime_type`     TEXT NOT NULL,
            `product_id`    TEXT DEFAULT NULL,
            `uploaded_at`   TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `blog_categories` (
            `id`               INTEGER PRIMARY KEY AUTOINCREMENT,
            `name`             TEXT NOT NULL,
            `slug`             TEXT NOT NULL UNIQUE,
            `description`      TEXT DEFAULT NULL,
            `seo_title`        TEXT DEFAULT NULL,
            `meta_description` TEXT DEFAULT NULL,
            `created_at`       TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `blog_tags` (
            `id`               INTEGER PRIMARY KEY AUTOINCREMENT,
            `name`             TEXT NOT NULL,
            `slug`             TEXT NOT NULL UNIQUE,
            `seo_title`        TEXT DEFAULT NULL,
            `meta_description` TEXT DEFAULT NULL,
            `created_at`       TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `blog_posts` (
            `id`                      INTEGER PRIMARY KEY AUTOINCREMENT,
            `title`                   TEXT NOT NULL,
            `slug`                    TEXT NOT NULL UNIQUE,
            `excerpt`                 TEXT DEFAULT NULL,
            `content`                 TEXT NOT NULL,
            `featured_image`          TEXT DEFAULT NULL,
            `featured_image_alt`      TEXT DEFAULT NULL,
            `author_name`             TEXT DEFAULT 'BMK Technical Team',
            `category_id`             INTEGER DEFAULT NULL,
            `status`                  TEXT DEFAULT 'draft',
            `published_at`            TEXT DEFAULT NULL,
            `reading_time`            INTEGER DEFAULT 3,
            `is_featured`             INTEGER DEFAULT 0,
            `is_pinned`               INTEGER DEFAULT 0,
            `view_count`              INTEGER DEFAULT 0,
            `meta_title`              TEXT DEFAULT NULL,
            `meta_description`        TEXT DEFAULT NULL,
            `focus_keyword`           TEXT DEFAULT NULL,
            `secondary_keywords`      TEXT DEFAULT NULL,
            `canonical_url`           TEXT DEFAULT NULL,
            `robots_index`            INTEGER DEFAULT 1,
            `robots_follow`           INTEGER DEFAULT 1,
            `og_title`                TEXT DEFAULT NULL,
            `og_description`          TEXT DEFAULT NULL,
            `og_image`                TEXT DEFAULT NULL,
            `twitter_title`           TEXT DEFAULT NULL,
            `twitter_description`     TEXT DEFAULT NULL,
            `twitter_image`           TEXT DEFAULT NULL,
            `created_at`              TEXT DEFAULT CURRENT_TIMESTAMP,
            `updated_at`              TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS `blog_post_tags` (
            `post_id` INTEGER NOT NULL,
            `tag_id`  INTEGER NOT NULL,
            PRIMARY KEY (`post_id`, `tag_id`)
        );
        CREATE TABLE IF NOT EXISTS `blog_slug_redirects` (
            `id`         INTEGER PRIMARY KEY AUTOINCREMENT,
            `old_slug`   TEXT NOT NULL UNIQUE,
            `new_slug`   TEXT NOT NULL,
            `created_at` TEXT DEFAULT CURRENT_TIMESTAMP
        );
    ");

    // Seed products from data/products.json if table is empty
    $count = (int)$pdo->query("SELECT COUNT(*) FROM `products`")->fetchColumn();
    if ($count === 0) {
        $jsonPath = dirname(__DIR__) . '/data/products.json';
        if (file_exists($jsonPath)) {
            $products = json_decode(file_get_contents($jsonPath), true);
            if (is_array($products)) {
                $stmt = $pdo->prepare("
                    INSERT OR IGNORE INTO `products`
                      (`id`, `name`, `domain`, `category`, `description`, `long_description`,
                       `image`, `specs`, `features`, `applications`, `spec_table`,
                       `technical_specification`, `featured`, `datasheet_url`)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                foreach ($products as $p) {
                    $stmt->execute([
                        $p['id'] ?? '',
                        $p['name'] ?? '',
                        $p['domain'] ?? '',
                        $p['category'] ?? '',
                        $p['description'] ?? '',
                        $p['longDescription'] ?? null,
                        $p['image'] ?? null,
                        json_encode($p['specs'] ?? []),
                        json_encode($p['features'] ?? []),
                        json_encode($p['applications'] ?? []),
                        json_encode($p['specTable'] ?? (object)[]),
                        $p['technicalSpecification'] ?? null,
                        isset($p['featured']) ? (int)(bool)$p['featured'] : 0,
                        $p['datasheetUrl'] ?? null,
                    ]);
                }
            }
        }
    }
}

/**
 * Synchronizes the products table from the database to data/products.json.
 * Keeps local JSON backup continuously up to date without modifying existing items.
 */
function sync_products_to_json(PDO $pdo): void {
    $jsonPath = dirname(__DIR__) . '/data/products.json';
    try {
        $stmt = $pdo->query('SELECT * FROM `products` ORDER BY `name`');
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $products = [];
        foreach ($rows as $row) {
            $products[] = [
                'id'                     => $row['id'],
                'name'                   => $row['name'],
                'domain'                 => $row['domain'],
                'category'               => $row['category'],
                'description'            => $row['description'],
                'longDescription'        => $row['long_description'] ?? '',
                'image'                  => $row['image'] ?? '',
                'specs'                  => json_decode($row['specs'] ?? '[]', true) ?: [],
                'features'               => json_decode($row['features'] ?? '[]', true) ?: [],
                'applications'           => json_decode($row['applications'] ?? '[]', true) ?: [],
                'specTable'              => json_decode($row['spec_table'] ?? '{}', true) ?: (object)[],
                'technicalSpecification' => $row['technical_specification'] ?? '',
                'featured'               => (bool)$row['featured'],
                'datasheetUrl'           => $row['datasheet_url'] ?? '',
            ];
        }
        @file_put_contents($jsonPath, json_encode($products, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    } catch (Throwable $e) {
        error_log('Failed to sync products to JSON: ' . $e->getMessage());
    }
}

/**
 * Send standard CORS headers and JSON content type.
 */
function set_cors_headers(string $methods = 'GET, POST, PUT, DELETE, OPTIONS'): void {
    if (!headers_sent()) {
        header('Access-Control-Allow-Origin: ' . ALLOWED_ORIGIN);
        header('Access-Control-Allow-Methods: ' . $methods);
        header('Access-Control-Allow-Headers: Content-Type, X-Requested-With, X-Admin-Token, Authorization');
        header('Access-Control-Allow-Credentials: true');
        header('Content-Type: application/json; charset=utf-8');
    }

    if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        echo json_encode(['status' => 'ok']);
        exit;
    }
}

/**
 * Check if the request is from an authenticated admin.
 * Supports both:
 *   1. PHP Session (Apache / XAMPP)
 *   2. X-Admin-Token header (stateless API / Vite dev server)
 */
function check_admin_auth(): bool {
    // Method 1: PHP session
    if (session_status() === PHP_SESSION_NONE) {
        @session_start();
    }
    if (isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
        return true;
    }

    // Method 2: Token-based (header)
    $token = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
    if (empty($token) && function_exists('getallheaders')) {
        $headers = array_change_key_case(getallheaders(), CASE_LOWER);
        $token = $headers['x-admin-token'] ?? '';
    }

    if ($token === ADMIN_API_TOKEN) {
        return true;
    }

    return false;
}
