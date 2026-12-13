<?php

class PhilSmsService
{
    private string $apiUrl;
    private string $apiToken;
    private string $senderId;

    public function __construct()
    {
        $config = require __DIR__ . '/../../config/philsms.php';
        $this->apiUrl = (string)($config['api_url'] ?? '');
        $this->apiToken = trim((string)($config['api_token'] ?? ''));
        $this->senderId = trim((string)($config['sender_id'] ?? ''));

        if ($this->apiUrl === '' || !str_starts_with($this->apiUrl, 'https://')) {
            throw new RuntimeException('PhilSMS API URL must be configured with HTTPS.');
        }
        if ($this->apiToken === '' || $this->senderId === '') {
            throw new RuntimeException('PhilSMS API token and sender ID must be configured.');
        }
    }

    private function normalizePhilippineNumber(string $number): string
    {
        $number = preg_replace('/[\\s().-]+/', '', trim($number));
        if (str_starts_with($number, '+63')) {
            $number = substr($number, 1);
        } elseif (str_starts_with($number, '09') && strlen($number) === 11) {
            $number = '63' . substr($number, 1);
        } elseif (str_starts_with($number, '9') && strlen($number) === 10) {
            $number = '63' . $number;
        }

        if (!preg_match('/^639[0-9]{9}$/', $number)) {
            throw new InvalidArgumentException('Invalid Philippine mobile number format.');
        }
        return $number;
    }

    public function sendToMany(array $recipients, string $message): array
    {
        if (!function_exists('curl_init')) {
            throw new RuntimeException('PHP cURL extension is not enabled.');
        }

        $numbers = [];
        foreach ($recipients as $recipient) {
            try {
                $numbers[] = $this->normalizePhilippineNumber((string)$recipient);
            } catch (InvalidArgumentException $e) {
                error_log('PhilSMS recipient skipped: ' . $e->getMessage());
            }
        }
        $numbers = array_values(array_unique($numbers));
        if (!$numbers) {
            throw new RuntimeException('No valid Administrator or Manager mobile numbers are available.');
        }

        $payload = [
            'recipient' => implode(',', $numbers),
            'sender_id' => $this->senderId,
            'type' => 'plain',
            'message' => $message,
        ];

        $ch = curl_init($this->apiUrl);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->apiToken,
                'Accept: application/json',
                'Content-Type: application/json',
            ],
            CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => 30,
        ]);

        $response = curl_exec($ch);
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($response === false) {
            throw new RuntimeException('PhilSMS connection failed: ' . $error);
        }

        $result = json_decode($response, true);
        if ($httpCode < 200 || $httpCode >= 300 || !is_array($result) || ($result['status'] ?? '') !== 'success') {
            $message = is_array($result) ? (string)($result['message'] ?? 'Unknown PhilSMS API error.') : 'Invalid response from PhilSMS.';
            throw new RuntimeException('PhilSMS request failed (HTTP ' . $httpCode . '): ' . $message);
        }

        return $result;
    }
}
