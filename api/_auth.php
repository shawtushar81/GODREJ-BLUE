<?php
/**
 * Shared Auth & CORS Helpers for Hostinger Native PHP APIs
 */
define('GB_ADMIN_USER', getenv('ADMIN_USER') ?: 'admin');
define('GB_ADMIN_PASS', getenv('ADMIN_PASS') ?: '');
define('GB_AUTH_SECRET', getenv('ADMIN_SECRET') ?: '');

function gb_send_cors($methods = 'GET, POST, PATCH, DELETE, OPTIONS') {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: ' . $methods);
    header('Access-Control-Allow-Headers: Content-Type, Authorization, api-key');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

function gb_issue_token($username) {
    $payload = base64_encode(json_encode([
        'u' => $username,
        'iat' => time(),
        'exp' => time() + (86400 * 7),
    ]));
    $sig = hash_hmac('sha256', $payload, GB_AUTH_SECRET);
    return $payload . '.' . $sig;
}

function gb_verify_token($token) {
    if (GB_AUTH_SECRET === '' || !is_string($token) || strpos($token, '.') === false) {
        return false;
    }
    [$payload, $sig] = explode('.', $token, 2);
    $expected = hash_hmac('sha256', $payload, GB_AUTH_SECRET);
    if (!hash_equals($expected, $sig)) {
        return false;
    }
    $data = json_decode((string)base64_decode($payload), true);
    if (!is_array($data) || ($data['exp'] ?? 0) < time()) {
        return false;
    }
    return true;
}

function gb_require_auth() {
    if (GB_ADMIN_PASS === '' || GB_AUTH_SECRET === '') {
        http_response_code(503);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => 'Admin authentication is not configured']);
        exit;
    }

    if (session_status() === PHP_SESSION_NONE) {
        @session_start();
    }
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (function_exists('apache_request_headers')) {
        $hdrs = apache_request_headers();
        if (empty($authHeader) && !empty($hdrs['Authorization'])) {
            $authHeader = $hdrs['Authorization'];
        }
    }
    $token = '';
    if (preg_match('/Bearer\s+(.+)/i', $authHeader, $m)) {
        $token = trim($m[1]);
    } elseif (!empty($_GET['token'])) {
        $token = trim((string)$_GET['token']);
    }

    $sessionOk = !empty($_SESSION['gb_admin_authed']);
    if ($sessionOk || gb_verify_token($token)) {
        return true;
    }

    http_response_code(401);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}
