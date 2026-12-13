<?php

class SMSService
{
    private string $apiUrl;
    private string $apiToken;
    private string $senderId;

    public function __construct()
    {
        $config = require _DIR_ . '/../config/philsms.php';

        $this->apiUrl = $config['api_url'];
        $this->apiToken = $config['api_token'];
        $this->senderId = $config['sender_id'];
    }

    public function send(string $recipient, string $message): array
    {
        if (!function_exists('curl_init')) {
            throw new RuntimeException('PHP cURL extension is not enabled.');
        }

        $payload = [
            'recipient' => $recipient,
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
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_TIMEOUT => 30,
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);

        curl_close($ch);

        if ($response === false) {
            throw new RuntimeException('PhilSMS connection failed: ' . $error);
        }

        $result = json_decode($response, true);

        if ($httpCode < 200 || $httpCode >= 300 || !is_array($result) || ($result['status'] ?? '') !== 'success') {
            throw new RuntimeException('PhilSMS request failed: ' . $response);
        }

        return $result;
    }
}