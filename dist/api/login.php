<?php
require_once __DIR__ . '/_auth.php';
gb_send_cors('POST, OPTIONS');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);
if (!is_array($body)) {
    $body = $_POST;
}

$username = trim((string)($body['username'] ?? ''));
$password = trim((string)($body['password'] ?? ''));

if (GB_ADMIN_PASS === '' || GB_AUTH_SECRET === '') {
    http_response_code(503);
    echo json_encode([
        'success' => false,
        'message' => 'Admin authentication is not configured',
    ]);
    exit;
}

if ($username === GB_ADMIN_USER && hash_equals(GB_ADMIN_PASS, $password)) {
    if (session_status() === PHP_SESSION_NONE) {
        @session_start();
    }
    $token = gb_issue_token($username);
    $_SESSION['gb_admin_authed'] = true;
    $_SESSION['gb_admin_user'] = $username;
    $_SESSION['gb_admin_token'] = $token;

    echo json_encode([
        'success' => true,
        'token' => $token,
        'user' => [
            'username' => $username,
            'role' => 'Administrator',
        ],
        'message' => 'Authentication successful',
    ]);
    exit;
}

http_response_code(401);
echo json_encode([
    'success' => false,
    'message' => 'Invalid credentials',
]);
