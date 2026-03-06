<?php
defined('ABSPATH') || exit;

/**
 * Minimal third-party form hooks:
 * - Contact Form 7
 * - WPForms
 * - Gravity Forms
 *
 * Behavior: best-effort field extraction and "fire-and-forget" send to Niche.
 * Does NOT block or modify the original form submission flow.
 */

// -------------------------
// Helpers
// -------------------------
function niche_safe_get($arr, $key, $default = '') {
    return isset($arr[$key]) ? $arr[$key] : $default;
}

function niche_guess_value(array $source, array $candidates): string {
    foreach ($candidates as $key) {
        if (isset($source[$key]) && $source[$key] !== '') {
            // CF7 sometimes gives arrays for checkboxes etc.
            $val = $source[$key];
            if (is_array($val)) $val = implode(', ', $val);
            return (string)$val;
        }
    }
    return '';
}

function niche_send_to_niche_from_third_party(array $fields, string $sourceTag): void {
    if (!function_exists('niche_process_lead')) {
        return;
    }

    // We'll require phone because Niche lead payload expects it.
    $phone = sanitize_text_field($fields['phone'] ?? '');
    if ($phone === '') return;

    $data = [
        'name'    => sanitize_text_field($fields['name'] ?? ''),
        'phone'   => $phone,
        'email'   => sanitize_email($fields['email'] ?? ''),
        'service' => sanitize_text_field($fields['service'] ?? ''),
        'info'    => sanitize_textarea_field($fields['info'] ?? ''),
    ];

    // Tag the source inside info (since API source is fixed to WORDPRESS in your payload)
    $data['info'] = trim($data['info'] . "\n\nCaptured via: " . $sourceTag);

    // Fire and forget
    niche_process_lead($data);
}

// -------------------------
// Contact Form 7
// Hook: after mail is sent
// -------------------------
add_action('wpcf7_mail_sent', function ($contact_form) {

    if (!class_exists('WPCF7_Submission')) return;
    $submission = WPCF7_Submission::get_instance();
    if (!$submission) return;

    $posted = $submission->get_posted_data();
    if (!is_array($posted)) return;

    // Try common CF7 field names
    $name = niche_guess_value($posted, ['your-name', 'name', 'full-name']);
    $phone = niche_guess_value($posted, ['your-phone', 'phone', 'tel', 'telephone']);
    $email = niche_guess_value($posted, ['your-email', 'email']);
    $info = niche_guess_value($posted, ['your-message', 'message', 'comments', 'textarea']);
    $service = niche_guess_value($posted, ['service', 'service-type', 'type-of-work']);

    niche_send_to_niche_from_third_party([
        'name' => $name,
        'phone' => $phone,
        'email' => $email,
        'info' => $info,
        'service' => $service,
    ], 'WORDPRESS - Contact Form 7');

}, 10, 1);

// -------------------------
// WPForms
// Hook: after processing is complete
// -------------------------
add_action('wpforms_process_complete', function ($fields, $entry, $form_data, $entry_id) {

    // $fields is an array keyed by field ID with ['name'], ['value']
    if (!is_array($fields)) return;

    $flat = [];
    foreach ($fields as $f) {
        $label = strtolower(trim($f['name'] ?? ''));
        $value = $f['value'] ?? '';
        if (is_array($value)) $value = implode(', ', $value);
        $flat[$label] = (string)$value;
    }

    // Best-effort label matching
    $name = niche_guess_value($flat, ['name', 'full name']);
    $phone = niche_guess_value($flat, ['phone', 'phone number', 'mobile', 'tel', 'telephone']);
    $email = niche_guess_value($flat, ['email', 'email address']);
    $info = niche_guess_value($flat, ['message', 'comments', 'how can we help', 'description']);
    $service = niche_guess_value($flat, ['service', 'service type', 'type of service']);

    niche_send_to_niche_from_third_party([
        'name' => $name,
        'phone' => $phone,
        'email' => $email,
        'info' => $info,
        'service' => $service,
    ], 'WORDPRESS - WPForms');

}, 10, 4);

// -------------------------
// Gravity Forms
// Hook: after submission
// -------------------------
add_action('gform_after_submission', function ($entry, $form) {

    if (!is_array($form) || !isset($form['fields'])) return;

    $flat = [];

    foreach ($form['fields'] as $field) {
        $label = strtolower(trim($field->label ?? ''));

        // Get value by field ID
        $field_id = (string)($field->id ?? '');
        if ($field_id === '') continue;

        $val = rgar($entry, $field_id);

        // Some fields have inputs (name field parts etc.)
        if ($val === '' && !empty($field->inputs) && is_array($field->inputs)) {
            $parts = [];
            foreach ($field->inputs as $input) {
                $pid = (string)$input['id'];
                $pval = rgar($entry, $pid);
                if ($pval !== '') $parts[] = $pval;
            }
            $val = implode(' ', $parts);
        }

        if ($label !== '') {
            $flat[$label] = (string)$val;
        }
    }

    $name = niche_guess_value($flat, ['name', 'full name']);
    $phone = niche_guess_value($flat, ['phone', 'phone number', 'mobile', 'tel', 'telephone']);
    $email = niche_guess_value($flat, ['email', 'email address']);
    $info = niche_guess_value($flat, ['message', 'comments', 'how can we help', 'description']);
    $service = niche_guess_value($flat, ['service', 'service type', 'type of service']);

    niche_send_to_niche_from_third_party([
        'name' => $name,
        'phone' => $phone,
        'email' => $email,
        'info' => $info,
        'service' => $service,
    ], 'WORDPRESS - Gravity Forms');

}, 10, 2);