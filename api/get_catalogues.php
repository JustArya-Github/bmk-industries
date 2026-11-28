<?php
/**
 * BMK Industries - Get Catalogues API
 */

require_once __DIR__ . '/config.php';

set_cors_headers('GET, OPTIONS');

try {
    $pdo = get_pdo();
    $stmt = $pdo->query("SELECT * FROM `catalogues` ORDER BY created_at DESC");
    $catalogues = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($catalogues);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
