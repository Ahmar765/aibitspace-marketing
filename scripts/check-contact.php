<?php
declare(strict_types=1);
require __DIR__ . '/../public/api/contact-handler.php';
function expect(bool $condition, string $message): void { if (!$condition) throw new RuntimeException($message); }
$data = ['name' => 'Test Visitor', 'email' => 'visitor@example.test', 'company' => 'Example Brand', 'service' => 'Performance Marketing', 'budget' => '$2k–5k', 'message' => 'We would like to discuss a new marketing campaign.', 'website' => ''];
$config = ['enabled' => true, 'recipient' => 'agency@example.test', 'from_email' => 'website@example.test', 'rate_limit_count' => 2, 'rate_limit_window' => 900];
$messages = [];
$transport = static function($to, $subject, $body, $headers) use (&$messages): bool { $messages[] = compact('to','subject','body','headers'); return true; };
[$status,$result] = aibitspace_deliver($data,$config,$transport);
expect($status === 200 && $result['ok'] === true, 'A valid inquiry should be accepted by the mock mail transport.');
expect(count($messages) === 1, 'Exactly one email should be prepared.');
expect($messages[0]['to'] === 'agency@example.test', 'Email must go only to the configured agency inbox.');
expect($messages[0]['headers']['Reply-To'] === $data['email'], 'Reply must address the visitor.');
expect(str_contains($messages[0]['body'],$data['message']), 'Email should include the complete project details.');
foreach ([['email', "visitor@example.test\r\nBcc: other@example.test"], ['name', "Test\nInjected"], ['service','Unsupported service'], ['budget','Unsupported budget'], ['website','https://spam.example.test'], ['message','short']] as [$field,$value]) {
    $bad = $data; $bad[$field] = $value;
    [$status] = aibitspace_deliver($bad,$config,$transport);
    expect($status === 422, 'Invalid '.$field.' must be rejected before email delivery.');
}
expect(count($messages) === 1, 'Rejected inquiries must never reach the email transport.');
$off = $config; $off['enabled'] = false;
[$status] = aibitspace_deliver($data,$off,$transport);expect($status===503,'Unconfigured email must not report success.');
$oldLog = ini_get('error_log');ini_set('error_log', PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null');
[$status,$result] = aibitspace_deliver($data,$config,static fn()=>false);ini_set('error_log',$oldLog);
expect($status===502 && $result['ok']===false,'A mail failure must never report success.');
$ip = 'unit-test-'.bin2hex(random_bytes(8));
$file = rtrim(sys_get_temp_dir(),DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.'aibitspace-inquiry-'.hash('sha256',$config['from_email'].'|'.$ip).'.json';
try { expect(aibitspace_rate_limit($config,$ip)===200,'First request should pass.');expect(aibitspace_rate_limit($config,$ip)===200,'Second request should pass.');expect(aibitspace_rate_limit($config,$ip)===429,'Repeated requests should be limited.'); }
finally { if (is_file($file)) unlink($file); }
echo "PASS: recipient routing, visitor Reply-To, full inquiry content, input validation, header injection prevention, honeypot, disabled setup, mail failure, and rate limiting. No real emails were sent.\n";
