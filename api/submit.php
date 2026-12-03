<?php
require_once __DIR__ . '/_auth.php';
gb_send_cors('POST, OPTIONS');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$rawInput = file_get_contents('php://input');
$body = json_decode($rawInput, true);
if (!is_array($body)) {
    $body = $_POST;
}

$fd = isset($body['formData']) && is_array($body['formData']) ? $body['formData'] : [];
$firstName = trim((string)($body['firstName'] ?? $fd['firstName'] ?? ''));
$lastName = trim((string)($body['lastName'] ?? $fd['lastName'] ?? ''));
$name = trim((string)($body['name'] ?? trim($firstName . ' ' . $lastName) ?: ($body['txt_firstname'] ?? '')));
$email = trim((string)($body['email'] ?? $fd['email'] ?? $body['txt_email'] ?? ''));
$rawMobile = trim((string)($body['rawMobile'] ?? $body['mobile'] ?? $fd['phone'] ?? $body['txt_mobile'] ?? ''));
$countryCode = trim((string)($body['countryCode'] ?? $fd['countryCode'] ?? $body['txt_countrycode'] ?? '+91'));
$country = trim((string)($body['country'] ?? $fd['country'] ?? $body['txt_country'] ?? 'India'));

$downloadType = strtolower(trim((string)($body['download_file_type'] ?? $body['actionType'] ?? $body['download'] ?? '')));
$isBrochure = ($downloadType === 'brochure') || (!empty($body['downloadBrochure']));
$actionType = $isBrochure ? 'brochure' : 'enquiry';

if ($name === '' || strpos($email, '@') === false || strlen($rawMobile) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name, valid email, and mobile are required']);
    exit;
}

$cfIp = trim((string)($_SERVER['HTTP_CF_CONNECTING_IP'] ?? ''));
$xff = trim((string)(isset($_SERVER['HTTP_X_FORWARDED_FOR']) ? explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0] : ''));
$remoteIp = trim((string)($_SERVER['REMOTE_ADDR'] ?? ''));
$clientIp = $cfIp !== '' ? $cfIp : ($xff !== '' ? $xff : ($remoteIp !== '' ? $remoteIp : trim((string)($body['userIPAddress'] ?? $fd['userIPAddress'] ?? ''))));

$leadId = !empty($body['leadId']) ? (string)$body['leadId'] : ('LEAD_' . round(microtime(true) * 1000) . '_' . rand(1000, 9999));
$nowIso = gmdate('c');

$leadDoc = [
    '_id' => $leadId,
    'leadId' => $leadId,
    'name' => $name,
    'firstName' => $firstName,
    'lastName' => $lastName,
    'email' => $email,
    'phone' => trim($countryCode . ' ' . $rawMobile),
    'countryCode' => $countryCode,
    'rawMobile' => $rawMobile,
    'country' => $country,
    'actionType' => $actionType,
    'download_file_type' => $isBrochure ? 'brochure' : '',
    'downloadBrochure' => $isBrochure,
    'whatsappConsent' => !empty($body['whatsappConsent']) || (($body['whatsapp_check'] ?? '') === 'on') || (($fd['optIn'] ?? '') === 'Yes'),
    'projCode' => (string)($body['projCode'] ?? $body['projid'] ?? $fd['property']['projCode'] ?? 'a1lId000000TNMwIAO'),
    'addCode' => (string)($body['addCode'] ?? $body['Campaign_ID'] ?? $fd['property']['addCode'] ?? '95458'),
    'campaignId' => (string)($body['addCode'] ?? $body['Campaign_ID'] ?? $fd['property']['addCode'] ?? '95458'),
    'projId' => (string)($body['projCode'] ?? $body['projid'] ?? $fd['property']['projCode'] ?? 'a1lId000000TNMwIAO'),
    'landingPageURL' => (string)($body['landingPageURL'] ?? $body['websiteName'] ?? $body['WEB_URL'] ?? ($_SERVER['HTTP_REFERER'] ?? '')),
    'ip' => $clientIp,
    'userAgent' => (string)($_SERVER['HTTP_USER_AGENT'] ?? ''),
    'status' => 'New',
    'notes' => '',
    'submitted_at' => $nowIso,
    'createdAt' => $nowIso,
    'updatedAt' => $nowIso,
];

$leadsFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'leads.json';
if (!file_exists($leadsFile)) {
    file_put_contents($leadsFile, "[]\n", LOCK_EX);
}

$leads = [];
$decoded = json_decode((string)file_get_contents($leadsFile), true);
if (is_array($decoded)) {
    $leads = $decoded;
}

array_unshift($leads, $leadDoc);
file_put_contents($leadsFile, json_encode($leads, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n", LOCK_EX);

$sameIpCount = 1;
if ($clientIp !== '') {
    $sameIpCount = count(array_filter($leads, function ($l) use ($clientIp) {
        return trim((string)($l['ip'] ?? '')) === $clientIp;
    }));
}
$isDuplicateIp = ($clientIp !== '' && $sameIpCount >= 2);

echo json_encode([
    'success' => true,
    'Id' => $leadId,
    'leadId' => $leadId,
    'lead' => $leadDoc,
    'actionType' => $actionType,
    'downloadBrochure' => $isBrochure,
    'isDuplicateIp' => $isDuplicateIp,
    'redMark' => $isDuplicateIp,
    'sameIpCount' => $sameIpCount,
    'message' => $isBrochure ? 'Brochure request received' : 'Enquiry submitted successfully',
]);
