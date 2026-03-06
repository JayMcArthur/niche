<?php
/**
 * Plugin Name: Niche Lead Capture
 * Description: Capture WordPress leads and send them to Niche Partner API.
 * Version: 1.0
 */

defined('ABSPATH') || exit;

// Toggle debug automatically
if (!defined('NICHE_DEBUG')) {
    define('NICHE_DEBUG', (defined('WP_DEBUG') && WP_DEBUG));
}

require_once plugin_dir_path(__FILE__) . 'includes/api-client.php';
require_once plugin_dir_path(__FILE__) . 'includes/submit-handler.php';
require_once plugin_dir_path(__FILE__) . 'public/form-render.php';
require_once plugin_dir_path(__FILE__) . 'admin/settings-page.php';
require_once plugin_dir_path(__FILE__) . 'includes/third-party-hooks.php';

// Store settings on activation
register_activation_hook(__FILE__, function () {
    add_option('niche_client_id', '');
    add_option('niche_client_secret', '');
    add_option('niche_access_token', '');
    add_option('niche_token_expires', 0);
    add_option('niche_business_id', '');
    add_option('niche_forum_field_name', 1);
    add_option('niche_forum_field_phone', 1);
    add_option('niche_forum_field_email', 1);
    add_option('niche_forum_field_message', 1);
    add_option('niche_forum_field_service', 0);
    add_option('niche_forum_success_message', 'Thank you! We will contact you soon.');
    add_option('niche_forum_redirect_url', '');
});

/**
 * Debug log -> browser console (only when WP_DEBUG is on)
 */
add_action('wp_footer', function () {
    if (!NICHE_DEBUG) return;

    $debug = get_transient('niche_debug_log');
    if (!$debug) return;

    delete_transient('niche_debug_log');

    echo '<script>';
    echo 'console.log("=== NICHE DEBUG ===");';
    echo 'console.log("Submitted Payload:", ' . wp_json_encode($debug['payload']) . ');';
    echo 'console.log("Response Status:", ' . wp_json_encode($debug['status']) . ');';
    echo 'console.log("Response Body:", ' . wp_json_encode($debug['body']) . ');';
    echo '</script>';
});

/**
 * Gutenberg block (renders shortcode)
 */
add_action('init', function () {
    wp_register_script(
        'niche-lead-block',
        plugins_url('blocks/block.js', __FILE__),
        ['wp-blocks', 'wp-element', 'wp-editor'],
        '1.0',
        true
    );

    register_block_type('niche/lead-form', [
        'editor_script' => 'niche-lead-block',
        'render_callback' => 'niche_render_lead_block'
    ]);
});

function niche_render_lead_block() {
    return do_shortcode('[niche_lead_form]');
}

/**
 * Enqueue frontend JS for AJAX submit + basic styling
 * (safe to enqueue everywhere; minimal file size)
 */
add_action('wp_enqueue_scripts', function () {

    wp_enqueue_script(
        'niche-form-js',
        plugins_url('public/form.js', __FILE__),
        [],
        '1.0',
        true
    );

    wp_localize_script(
            'niche-form-js',
            'niche_ajax',
            [
                'ajax_url' => admin_url('admin-ajax.php'),
                'nonce'    => wp_create_nonce('niche_form')
            ]
        );

    wp_enqueue_style(
            'niche-form-css',
            plugins_url('public/form.css', __FILE__),
            [],
            '1.0'
        );
});

/**
 * AJAX handler
 */
add_action('wp_ajax_niche_submit', 'niche_handle_ajax');
add_action('wp_ajax_nopriv_niche_submit', 'niche_handle_ajax');

function niche_handle_ajax() {

    if (!isset($_POST['niche_nonce'])) {
        wp_send_json_error(['message' => 'Nonce missing.']);
    }

    check_ajax_referer('niche_form', 'niche_nonce');

    if (!function_exists('niche_process_lead')) {
        wp_send_json_error(['message' => 'Server not configured.']);
    }

    $result = niche_process_lead($_POST);

    $status = isset($result['status']) ? (int)$result['status'] : 0;

    if ($status === 201) {
        $success_message =
            get_option('niche_forum_success_message')
            ?: 'Thank you!';

        $redirect =
            get_option('niche_forum_redirect_url')
            ?: '';

        wp_send_json_success([
            'message' => $success_message,
            'redirect' => $redirect,
        ]);
    }

    // Bubble up API error message if your submit-handler returns it
    $error_message = $result['message'] ?? 'Submission failed. Please try again.';
    wp_send_json_error(['message' => $error_message]);
}