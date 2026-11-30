<?php
declare(strict_types=1);

function aibitspace_validate(array $input): array
{
    $limits = ['name' => 100, 'email' => 254, 'company' => 200, 'service' => 100, 'budget' => 50, 'message' => 5000, 'website' => 200];
    $data = [];
    foreach ($limits as $field => $limit) {
        $value = $input[$field] ?? '';
        if (!is_string($value) || strlen($value) > $limit) {
            throw new InvalidArgumentException('Please check the form fields and try again.');
        }
        $data[$field] = trim($value);
    }
    if ($data['website'] !== '') throw new InvalidArgumentException('The form could not be accepted.');
    if (str_contains($data['message'], "\0")) throw new InvalidArgumentException('Please remove unsupported characters from your message.');
    if ($data['name'] === '' || strlen($data['message']) < 10) throw new InvalidArgumentException('Please provide your name and a little detail about your project.');
    foreach (['name', 'email', 'company', 'service', 'budget'] as $field) {
        if (preg_match('/[\r\n\x00]/', $data[$field])) throw new InvalidArgumentException('Please use a single line for your contact details.');
    }
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Please provide a valid email address.');
    $services = ['Brand Strategy & Identity', 'Performance Marketing', 'Social Media & Content', 'SEO & Organic Growth', 'Conversion & Retention', 'An integrated marketing partner'];
    $budgets = ['Under $2k', '$2k–5k', '$5k–10k', '$10k–20k', '$20k+', 'Let’s discuss'];
    if (!in_array($data['service'], $services, true) || !in_array($data['budget'], $budgets, true)) throw new InvalidArgumentException('Please select a service and budget.');
    return $data;
}

function aibitspace_configured(array $config): bool
{
    return ($config['enabled'] ?? false) === true
        && is_string($config['recipient'] ?? null)
        && is_string($config['from_email'] ?? null)
        && !preg_match('/[\r\n]/', $config['recipient'] . $config['from_email'])
        && filter_var($config['recipient'], FILTER_VALIDATE_EMAIL) !== false
        && filter_var($config['from_email'], FILTER_VALIDATE_EMAIL) !== false;
}

function aibitspace_rate_limit(array $config, string $ip): int
{
    $key = hash('sha256', ($config['from_email'] ?? '') . '|' . $ip);
    $file = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'aibitspace-inquiry-' . $key . '.json';
    $handle = @fopen($file, 'c+');
    if ($handle === false) return 503;
    if (!flock($handle, LOCK_EX)) { fclose($handle); return 503; }
    try {
        @chmod($file, 0600);
        $window = max(60, (int) ($config['rate_limit_window'] ?? 900));
        $limit = max(1, (int) ($config['rate_limit_count'] ?? 5));
        $now = time();
        $stored = json_decode(stream_get_contents($handle, 8192) ?: '[]', true);
        $timestamps = array_values(array_filter(is_array($stored) ? $stored : [], static fn($value) => is_int($value) && $value > $now - $window));
        if (count($timestamps) >= $limit) return 429;
        $timestamps[] = $now;
        rewind($handle);
        if (!ftruncate($handle, 0) || fwrite($handle, json_encode($timestamps)) === false) return 503;
        fflush($handle);
        return 200;
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

/** The injected transport keeps automated tests from sending real emails. */
function aibitspace_deliver(array $input, array $config, callable $transport): array
{
    try { $data = aibitspace_validate($input); }
    catch (InvalidArgumentException $error) { return [422, ['ok' => false, 'message' => $error->getMessage()]]; }
    if (!aibitspace_configured($config)) return [503, ['ok' => false, 'message' => 'Email delivery is not configured yet. Please try again later.']];
    $reference = strtoupper(bin2hex(random_bytes(6)));
    $subject = '[AibitSpace] New website inquiry #' . $reference;
    $body = "AIBITSPACE — NEW WEBSITE INQUIRY\nReference: {$reference}\nReceived (UTC): " . gmdate('Y-m-d H:i:s')
        . "\n\nName: {$data['name']}\nReply email: {$data['email']}\nCompany / website: {$data['company']}\nService: {$data['service']}\nBudget: {$data['budget']}\n\nPROJECT DETAILS\n{$data['message']}\n\nUse Reply to respond directly to the visitor.\n";
    $headers = [
        'From' => 'AibitSpace Website <' . $config['from_email'] . '>',
        'Reply-To' => $data['email'],
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'X-AibitSpace-Inquiry' => $reference,
    ];
    $sent = $transport($config['recipient'], $subject, $body, $headers);
    if (!$sent) {
        error_log('AibitSpace inquiry transport failed. Reference: ' . $reference);
        return [502, ['ok' => false, 'message' => 'Your inquiry could not be sent. Please try again later.']];
    }
    return [200, ['ok' => true, 'reference' => $reference]];
}
