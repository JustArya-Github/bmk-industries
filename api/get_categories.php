<?php
/**
 * BMK Industries - Get Categories API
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
    // Assuming custom_categories has `name` and `domain`
    // We only select name and domain, not id or created_at, since the frontend expects {name, domain}
    $stmt = $pdo->query("SELECT name, domain FROM custom_categories");
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Ensure older categories without a domain assigned are visible in the UI
    foreach ($categories as &$cat) {
        if (empty($cat['domain'])) {
            $cat['domain'] = 'Other / Legacy';
        }
    }

    echo json_encode($categories);
} catch (Throwable $e) {
    // Fallback to reading data/products.json if the database is unreachable or table doesn't exist
    $jsonPath = dirname(__DIR__) . '/data/products.json';
    if (file_exists($jsonPath)) {
        $products = json_decode(file_get_contents($jsonPath), true);
        if (is_array($products)) {
            $categories = [];
            $seen = [];
            foreach ($products as $p) {
                $cat = trim($p['category'] ?? '');
                $dom = trim($p['domain'] ?? '');
                if ($cat && !isset($seen[$cat])) {
                    $seen[$cat] = true;
                    $categories[] = ['name' => $cat, 'domain' => $dom ?: 'Other / Legacy'];
                }
            }
            echo json_encode($categories);
            exit;
        }
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'MySQL error: ' . $e->getMessage()]);
}
