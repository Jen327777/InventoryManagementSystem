<?php

$localConfigPath = __DIR__ . '/philsms.local.php';
$localConfig = is_file($localConfigPath) ? require $localConfigPath : [];

return [
    'api_url' => 'https://app.philsms.com/api/v3/sms/send',
    'api_token' => getenv('PHILSMS_API_TOKEN') ?: ($localConfig['api_token'] ?? ''),
    'sender_id' => getenv('PHILSMS_SENDER_ID') ?: ($localConfig['sender_id'] ?? ''),
];