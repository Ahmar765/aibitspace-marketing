<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'message' => 'Use the website inquiry form.']);
}
if (strtolower($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') respond(403, ['ok' => false, 'message' => 'Please submit the form from this website.']);
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== '') {
    $originParts = parse_url($origin);
    $originHost = is_array($originParts) ? strtolower(($originParts['host'] ?? '') . (isset($originParts['port']) ? ':' . $originParts['port'] : '')) : '';
    if ($originHost === '' || $originHost !== strtolower($host)) respond(403, ['ok' => false, 'message' => 'Please submit the form from this website.']);
}
if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) respond(415, ['ok' => false, 'message' => 'Unsupported request format.']);
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) respond(413, ['ok' => false, 'message' => 'The inquiry is too long.']);
$raw = file_get_contents('php://input', false, null, 0, 16385);
if ($raw === false || strlen($raw) > 16384) respond(413, ['ok' => false, 'message' => 'The inquiry is too long.']);
$input = json_decode($raw, true);
if (!is_array($input) || json_last_error() !== JSON_ERROR_NONE) respond(400, ['ok' => false, 'message' => 'Please check the form and try again.']);

try {
    require_once __DIR__ . '/contact-handler.php';
    $config = require __DIR__ . '/contact-config.php';
    if (!is_array($config)) respond(503, ['ok' => false, 'message' => 'Email delivery is unavailable.']);
    try { aibitspace_validate($input); }
    catch (InvalidArgumentException $error) { respond(422, ['ok' => false, 'message' => $error->getMessage()]); }
    if (!aibitspace_configured($config)) respond(503, ['ok' => false, 'message' => 'Email delivery is not configured yet.']);
    $rateStatus = aibitspace_rate_limit($config, $_SERVER['REMOTE_ADDR'] ?? 'unknown');
    if ($rateStatus !== 200) {
        if ($rateStatus === 429) header('Retry-After: 900');
        respond($rateStatus, ['ok' => false, 'message' => $rateStatus === 429 ? 'Too many inquiries. Please try again later.' : 'Please try again later.']);
    }
    [$status, $result] = aibitspace_deliver($input, $config, static fn(string $to, string $subject, string $body, array $headers): bool => mail($to, $subject, $body, $headers));
    respond($status, $result);
} catch (Throwable $error) {
    error_log('AibitSpace contact endpoint encountered a server error.');
    respond(500, ['ok' => false, 'message' => 'Your inquiry could not be sent. Please try again later.']);
}
