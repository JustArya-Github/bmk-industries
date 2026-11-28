<?php
/**
 * BMK Industries - Get Quote Requests API
 * Admin-only endpoint to list/update quote submissions.
 */

require_once __DIR__ . '/config.php';
set_cors_headers('GET, POST, OPTIONS');

// ── GET: List all quote requests ──────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!check_admin_auth()) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Unauthorized']);
        exit;
    }

    try {
        $pdo  = get_pdo();
        $rows = $pdo->query("SELECT * FROM `quote_requests` ORDER BY `created_at` DESC")->fetchAll();
        echo json_encode($rows);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
    exit;
}

// ── POST: Update status of a quote request ────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!check_admin_auth()) {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Unauthorized']);
        exit;
    }

    $body = json_decode(file_get_contents('php://input'), true);
    $id     = intval($body['id']     ?? 0);
    $status = $body['status'] ?? '';

    $allowed = ['new', 'in_progress', 'completed', 'archived'];
    if (!$id || !in_array($status, $allowed)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Invalid id or status']);
        exit;
    }

    try {
        $pdo  = get_pdo();
        $stmt = $pdo->prepare("UPDATE `quote_requests` SET `status` = ? WHERE `id` = ?");
        $stmt->execute([$status, $id]);
        echo json_encode(['success' => true]);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'error' => 'Method not allowed']);
