<?php
declare(strict_types=1);

// Configure these on cPanel after uploading the production build.
// The sender should be a real mailbox on your hosted domain for deliverability.
return [
    'enabled' => false,
    'recipient' => '',
    'from_email' => '',
    'rate_limit_count' => 5,
    'rate_limit_window' => 900,
];
