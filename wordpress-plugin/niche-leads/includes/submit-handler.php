<?php

function niche_process_lead(array $data): array {

    $name    = sanitize_text_field($data['name'] ?? '');
    $phone   = sanitize_text_field($data['phone'] ?? '');
    $info    = sanitize_textarea_field($data['info'] ?? '');
    $email   = sanitize_email($data['email'] ?? '');
    $service = sanitize_text_field($data['service'] ?? '');

    $business_id = get_option('niche_business_id');

    if (empty($business_id)) {
        return [
            'status'  => 400,
            'message' => 'Plugin not configured: Business not selected.',
        ];
    }

    $payload = [
        "name"        => $name,
        "phone"       => $phone,
        "info"        => $info,
        "maskedEmail" => $email,
        "source"      => "WORDPRESS",
    ];

    if (!empty($service)) {
        $payload['info'] = trim($payload['info'] . "\nService Type: " . $service);
    }

    $client = new Niche_API_Client();
    $result = $client->create_lead($business_id, $payload);

    // Debug info for browser console
    if (defined('NICHE_DEBUG') && NICHE_DEBUG) {
        set_transient('niche_debug_log', [
            'payload' => $payload,
            'status'  => $result['status'] ?? null,
            'body'    => $result['body'] ?? null,
        ], 30);
    }

    // Pass through status/body
    if (($result['status'] ?? 0) === 201) {
        return ['status' => 201];
    }

    $code = (int)($result['status'] ?? 500);

    switch ($code) {
      case 400:
      case 422:
        $msg = 'Please check your information (especially phone number) and try again.';
        break;
      case 401:
      case 403:
        $msg = 'This form is not connected properly yet. Please contact the site admin.';
        break;
      case 404:
        $msg = 'This form is not configured correctly yet. Please contact the site admin.';
        break;
      case 409:
        $msg = 'It looks like we already received this. If this is new, please contact us.';
        break;
      case 429:
        $msg = 'We’re getting a lot of requests right now. Please try again in a minute.';
        break;
      default:
        $msg = 'Something went wrong on our side. Please try again shortly.';
    }

    return [
        'status'  => $code,
        'message' => $msg,
        'body' => (defined('NICHE_DEBUG') && NICHE_DEBUG) ? ($result['body'] ?? null) : null,
    ];
}