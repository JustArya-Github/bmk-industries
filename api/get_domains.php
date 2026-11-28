<?php
/**
 * BMK Industries - Get Domains API
 */

require_once __DIR__ . '/config.php';

set_cors_headers('GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

try {
    $pdo = get_pdo();
    // frontend expects an array of strings for domains
    $stmt = $pdo->query("SELECT name FROM custom_domains");
    $domains = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // If there are legacy categories (empty domain), ensure 'Other / Legacy' is in the domains list
    $stmtLegacy = $pdo->query("SELECT COUNT(*) FROM custom_categories WHERE domain = '' OR domain = 'Other / Legacy'");
    if ($stmtLegacy->fetchColumn() > 0) {
        if (!in_array('Other / Legacy', $domains)) {
            $domains[] = 'Other / Legacy';
        }
    }

    echo json_encode($domains);
} catch (Throwable $e) {
    // Fallback to reading data/products.json if the database is unreachable or table doesn't exist
    $jsonPath = dirname(__DIR__) . '/data/products.json';
    if (file_exists($jsonPath)) {
        $products = json_decode(file_get_contents($jsonPath), true);
        if (is_array($products)) {
            $domains = [];
            foreach ($products as $p) {
                $dom = trim($p['domain'] ?? '');
                if ($dom && !in_array($dom, $domains)) {
                    $domains[] = $dom;
                }
            }
            echo json_encode($domains);
            exit;
        }
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'MySQL error: ' . $e->getMessage()]);
}
