<?php
/**
 * Hostinger Shared Hosting PHP Fallback — Lead Submission Endpoint
 * Stores enquiry and brochure download leads in ../leads.json with Same-IP detection.
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, api-key');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
$name = trim((string)($body['name'] ?? ($fd['firstName'] ?? '') . ' ' . ($fd['lastName'] ?? '') ?: ($body['txt_firstname'] ?? '')));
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

$forwarded = isset($_SERVER['HTTP_X_FORWARDED_FOR']) ? explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0] : '';
$clientIp = trim((string)($body['userIPAddress'] ?? $fd['userIPAddress'] ?? ($forwarded ?: ($_SERVER['REMOTE_ADDR'] ?? ''))));

$leadId = !empty($body['leadId']) ? (string)$body['leadId'] : ('LEAD_' . round(microtime(true) * 1000) . '_' . rand(1000, 9999));

$leadDoc = [
    '_id' => $leadId,
    'leadId' => $leadId,
    'name' => $name,
    'email' => $email,
    'phone' => trim($countryCode . ' ' . $rawMobile),
    'countryCode' => $countryCode,
    'rawMobile' => $rawMobile,
    'country' => $country,
    'actionType' => $actionType,
    'downloadBrochure' => $isBrochure,
    'whatsappConsent' => !empty($body['whatsappConsent']) || (($body['whatsapp_check'] ?? '') === 'on'),
    'campaignId' => (string)($body['addCode'] ?? $body['Campaign_ID'] ?? '95458'),
    'projId' => (string)($body['projCode'] ?? $body['projid'] ?? 'a1lId000000TNMwIAO'),
    'webUrl' => (string)($body['websiteName'] ?? $body['WEB_URL'] ?? ($_SERVER['HTTP_REFERER'] ?? '')),
    'ip' => $clientIp,
    'userAgent' => (string)($_SERVER['HTTP_USER_AGENT'] ?? ''),
    'status' => 'New',
    'notes' => '',
    'createdAt' => gmdate('c'),
    'updatedAt' => gmdate('c'),
];

$leadsFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'leads.json';
$leads = [];
if (file_exists($leadsFile)) {
    $decoded = json_decode((string)file_get_contents($leadsFile), true);
    if (is_array($decoded)) {
        $leads = $decoded;
    }
}

array_unshift($leads, $leadDoc);
file_put_contents($leadsFile, json_encode($leads, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);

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
    'actionType' => $actionType,
    'downloadBrochure' => $isBrochure,
    'savedToDatabase' => false,
    'savedToPhpFallback' => true,
    'isDuplicateIp' => $isDuplicateIp,
    'redMark' => $isDuplicateIp,
    'sameIpCount' => $sameIpCount,
    'message' => $isBrochure ? 'Brochure request received' : 'Enquiry submitted successfully',
]);
