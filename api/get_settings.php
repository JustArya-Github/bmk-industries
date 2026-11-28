<?php
/**
 * BMK Industries - Get Site Settings API
 */

require_once __DIR__ . '/config.php';

set_cors_headers('GET, OPTIONS');

try {
    $pdo = get_pdo();
    $stmt = $pdo->query("SELECT setting_key, setting_value FROM `site_settings` ");
    $settings = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

    echo json_encode($settings ?: new stdClass());

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
