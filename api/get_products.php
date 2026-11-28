<?php
/**
 * BMK Industries - Get Products API (with MySQL)
 * Tries to load products from MySQL first; falls back to
 * data/products.json if the database is unreachable.
 */

require_once __DIR__ . '/config.php';

set_cors_headers('GET, OPTIONS');
header('Cache-Control: no-cache, must-revalidate');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

// ── Try MySQL first ───────────────────────────────────────────────────────────
try {
    $pdo  = get_pdo();
    $rows = $pdo->query('SELECT * FROM products ORDER BY name')->fetchAll();

    $products = [];
    foreach ($rows as $row) {
        $products[] = [
            'id'                     => $row['id'],
            'name'                   => $row['name'],
            'domain'                 => $row['domain'],
            'category'               => $row['category'],
            'description'            => $row['description'],
            'longDescription'        => $row['long_description'],
            'image'                  => $row['image'],
            'specs'                  => json_decode($row['specs']        ?? '[]', true),
            'features'               => json_decode($row['features']     ?? '[]', true),
            'applications'           => json_decode($row['applications'] ?? '[]', true),
            'specTable'              => json_decode($row['spec_table']   ?? '{}', true),
            'technicalSpecification' => $row['technical_specification'],
            'featured'               => (bool)$row['featured'],
            'datasheetUrl'           => $row['datasheet_url'],
        ];
    }

    echo json_encode($products, JSON_UNESCAPED_UNICODE);
    exit;

} catch (Throwable $e) {
    // Fallback to reading data/products.json if the database is unreachable or table doesn't exist
    $jsonPath = dirname(__DIR__) . '/data/products.json';
    if (file_exists($jsonPath)) {
        $jsonData = json_decode(file_get_contents($jsonPath), true);
        if (is_array($jsonData)) {
            $products = [];
            foreach ($jsonData as $p) {
                $products[] = [
                    'id'                     => $p['id'] ?? '',
                    'name'                   => $p['name'] ?? '',
                    'domain'                 => $p['domain'] ?? '',
                    'category'               => $p['category'] ?? '',
                    'description'            => $p['description'] ?? '',
                    'longDescription'        => $p['longDescription'] ?? '',
                    'image'                  => $p['image'] ?? '',
                    'specs'                  => $p['specs'] ?? [],
                    'features'               => $p['features'] ?? [],
                    'applications'           => $p['applications'] ?? [],
                    'specTable'              => $p['specTable'] ?? (object)[],
                    'technicalSpecification' => $p['technicalSpecification'] ?? '',
                    'featured'               => (bool)($p['featured'] ?? false),
                    'datasheetUrl'           => $p['datasheetUrl'] ?? '',
                ];
            }
            echo json_encode($products, JSON_UNESCAPED_UNICODE);
            exit;
        }
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}

