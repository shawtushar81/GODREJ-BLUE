<?php
/**
 * Hostinger Shared Hosting PHP Fallback — Admin Leads API
 * Supports login, stats, list/filter, status/notes PATCH, DELETE, and CSV export.
 */
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$ADMIN_USER = getenv('ADMIN_USER') ?: 'admin';
$ADMIN_PASS = getenv('ADMIN_PASS') ?: 'godrej@2026';
$leadsFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'leads.json';

function readLeads($file) {
    if (!file_exists($file)) return [];
    $data = json_decode((string)file_get_contents($file), true);
    return is_array($data) ? $data : [];
}

function writeLeads($file, $leads) {
    file_put_contents($file, json_encode(array_values($leads), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
}

function annotateDuplicateIps($leads) {
    $ipCounts = [];
    foreach ($leads as $l) {
        $ip = trim((string)($l['ip'] ?? ''));
        if ($ip !== '') {
            $ipCounts[$ip] = ($ipCounts[$ip] ?? 0) + 1;
        }
    }
    return array_map(function ($l) use ($ipCounts) {
        $ip = trim((string)($l['ip'] ?? ''));
        $count = $ip !== '' ? ($ipCounts[$ip] ?? 1) : 1;
        $isDup = ($ip !== '' && $count >= 2);
        $l['sameIpCount'] = $count;
        $l['isDuplicateIp'] = $isDup;
        $l['redMark'] = $isDup;
        return $l;
    }, $leads);
}

$action = $_GET['action'] ?? 'leads';
$method = $_SERVER['REQUEST_METHOD'];

// 1. Login
if ($action === 'login' && $method === 'POST') {
    header('Content-Type: application/json; charset=utf-8');
    $body = json_decode((string)file_get_contents('php://input'), true) ?: [];
    if (($body['username'] ?? '') === $ADMIN_USER && ($body['password'] ?? '') === $ADMIN_PASS) {
        echo json_encode([
            'success' => true,
            'token' => 'tok_' . base64_encode($ADMIN_USER . ':' . time()),
            'user' => ['username' => $ADMIN_USER, 'role' => 'Administrator'],
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid username or password']);
    }
    exit;
}

// 2. Stats
if ($action === 'stats' && $method === 'GET') {
    header('Content-Type: application/json; charset=utf-8');
    $leads = annotateDuplicateIps(readLeads($leadsFile));
    $todayStart = strtotime('today midnight');
    echo json_encode([
        'success' => true,
        'total' => count($leads),
        'brochures' => count(array_filter($leads, fn($l) => !empty($l['downloadBrochure']) || ($l['actionType'] ?? '') === 'brochure')),
        'enquiries' => count(array_filter($leads, fn($l) => empty($l['downloadBrochure']) && ($l['actionType'] ?? '') !== 'brochure')),
        'today' => count(array_filter($leads, fn($l) => strtotime($l['createdAt'] ?? 'now') >= $todayStart)),
        'sameIpLeads' => count(array_filter($leads, fn($l) => !empty($l['isDuplicateIp']))),
        'dbConnected' => false,
        'dbStatus' => 'Hostinger PHP Fallback (leads.json)',
    ]);
    exit;
}

// 3. CSV Export
if ($action === 'export' && $method === 'GET') {
    $leads = annotateDuplicateIps(readLeads($leadsFile));
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="godrej_blue_leads_' . date('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Lead #', 'Lead ID', 'Same IP Red Mark', 'IP Address', 'Date & Time', 'Action Type', 'Brochure Downloaded', 'Name', 'Email', 'Phone', 'Country', 'WhatsApp Consent', 'Status', 'Notes']);
    foreach ($leads as $idx => $l) {
        fputcsv($out, [
            '#' . ($idx + 1),
            $l['_id'] ?? '',
            !empty($l['isDuplicateIp']) ? 'RED MARK (' . ($l['sameIpCount'] ?? 2) . ' from same IP)' : 'Normal',
            $l['ip'] ?? '',
            $l['createdAt'] ?? '',
            $l['actionType'] ?? 'enquiry',
            !empty($l['downloadBrochure']) ? 'Yes' : 'No',
            $l['name'] ?? '',
            $l['email'] ?? '',
            $l['phone'] ?? '',
            $l['country'] ?? 'India',
            !empty($l['whatsappConsent']) ? 'Yes' : 'No',
            $l['status'] ?? 'New',
            $l['notes'] ?? '',
        ]);
    }
    fclose($out);
    exit;
}

// 4. PATCH Lead
if ($method === 'PATCH') {
    header('Content-Type: application/json; charset=utf-8');
    $id = $_GET['id'] ?? '';
    $body = json_decode((string)file_get_contents('php://input'), true) ?: [];
    $leads = readLeads($leadsFile);
    $updated = null;
    foreach ($leads as &$l) {
        if (($l['_id'] ?? '') === $id) {
            if (isset($body['status'])) $l['status'] = $body['status'];
            if (isset($body['notes'])) $l['notes'] = $body['notes'];
            $l['updatedAt'] = gmdate('c');
            $updated = $l;
            break;
        }
    }
    writeLeads($leadsFile, $leads);
    echo json_encode(['success' => true, 'lead' => $updated]);
    exit;
}

// 5. DELETE Lead
if ($method === 'DELETE') {
    header('Content-Type: application/json; charset=utf-8');
    $id = $_GET['id'] ?? '';
    $leads = array_filter(readLeads($leadsFile), fn($l) => ($l['_id'] ?? '') !== $id);
    writeLeads($leadsFile, $leads);
    echo json_encode(['success' => true, 'message' => 'Lead deleted successfully']);
    exit;
}

// 6. GET Leads List
header('Content-Type: application/json; charset=utf-8');
$leads = annotateDuplicateIps(readLeads($leadsFile));
$search = strtolower(trim($_GET['search'] ?? ''));
$filter = $_GET['filter'] ?? 'all';
$status = $_GET['status'] ?? 'all';

if ($search !== '') {
    $leads = array_values(array_filter($leads, function ($l) use ($search) {
        return str_contains(strtolower((string)($l['name'] ?? '')), $search)
            || str_contains(strtolower((string)($l['email'] ?? '')), $search)
            || str_contains(strtolower((string)($l['phone'] ?? '')), $search)
            || str_contains(strtolower((string)($l['ip'] ?? '')), $search)
            || str_contains(strtolower((string)($l['_id'] ?? '')), $search)
            || str_contains(strtolower((string)($l['notes'] ?? '')), $search);
    }));
}
if ($filter === 'brochure') {
    $leads = array_values(array_filter($leads, fn($l) => !empty($l['downloadBrochure']) || ($l['actionType'] ?? '') === 'brochure'));
} elseif ($filter === 'enquiry') {
    $leads = array_values(array_filter($leads, fn($l) => empty($l['downloadBrochure']) && ($l['actionType'] ?? '') !== 'brochure'));
} elseif ($filter === 'today') {
    $todayStart = strtotime('today midnight');
    $leads = array_values(array_filter($leads, fn($l) => strtotime($l['createdAt'] ?? 'now') >= $todayStart));
} elseif ($filter === 'same_ip') {
    $leads = array_values(array_filter($leads, fn($l) => !empty($l['isDuplicateIp'])));
}
if ($status !== 'all') {
    $leads = array_values(array_filter($leads, fn($l) => strtolower((string)($l['status'] ?? 'New')) === strtolower($status)));
}

echo json_encode(['success' => true, 'count' => count($leads), 'source' => 'php_fallback', 'leads' => $leads]);
