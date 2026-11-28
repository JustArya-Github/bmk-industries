<?php
/**
 * BMK Industries - Admin Login API
 */

require_once __DIR__ . '/config.php';

set_cors_headers('POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

@session_start();

$body = file_get_contents('php://input');
if (!$body) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Empty request body']);
    exit;
}

$data     = json_decode($body, true);
$email    = trim($data['email']    ?? '');
$password = trim($data['password'] ?? '');

$emailOk    = ($email    === ADMIN_EMAIL);
$passwordOk = ($password === ADMIN_PASSWORD_PLAIN)
              || password_verify($password, ADMIN_PASSWORD_HASH);

if ($emailOk && $passwordOk) {
    session_regenerate_id(true);
    $_SESSION['is_admin']   = true;
    $_SESSION['user_email'] = $email;

    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'token'   => ADMIN_API_TOKEN,   // <-- frontend stores this for API calls
    ]);
} else {
    $_SESSION = [];
    session_destroy();
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Invalid email or password']);
}
