<?php

add_action('admin_menu', function () {
    add_options_page(
        'Niche Settings',
        'Niche Lead Capture',
        'manage_options',
        'niche-settings',
        'niche_render_settings_page'
    );
});

function niche_render_settings_page() {

    if (!current_user_can('manage_options')) return;

    $message = '';

    /*
    |--------------------------------------------------------------------------
    | SECTION 1 — Save OAuth Credentials
    |--------------------------------------------------------------------------
    */
    if (isset($_POST['niche_save_credentials'])) {

        update_option('niche_client_id', sanitize_text_field($_POST['niche_client_id']));
        update_option('niche_client_secret', sanitize_text_field($_POST['niche_client_secret']));

        // Clear stored token so it refreshes
        update_option('niche_access_token', '');
        update_option('niche_token_expires', 0);

        $message = 'Settings saved. Token refreshed.';

    }


    /*
    |--------------------------------------------------------------------------
    | SECTION 2 — Save Plugin Configuration
    |--------------------------------------------------------------------------
    */
    if (isset($_POST['niche_save_config'])) {

        update_option('niche_business_id', sanitize_text_field($_POST['niche_business_id']));

        update_option('niche_forum_field_name', isset($_POST['niche_forum_field_name']) ? 1 : 0);
        update_option('niche_forum_field_phone', isset($_POST['niche_forum_field_phone']) ? 1 : 0);
        update_option('niche_forum_field_email', isset($_POST['niche_forum_field_email']) ? 1 : 0);
        update_option('niche_forum_field_message', isset($_POST['niche_forum_field_message']) ? 1 : 0);
        update_option('niche_forum_field_service', isset($_POST['niche_forum_field_service']) ? 1 : 0);

        update_option('niche_forum_success_message', sanitize_text_field($_POST['niche_forum_success_message']));
        update_option('niche_forum_redirect_url', esc_url_raw($_POST['niche_forum_redirect_url']));

        $message = 'Configuration saved.';
    }

    $client_id = get_option('niche_client_id');
    $client_secret = get_option('niche_client_secret');
    $access_token = get_option('niche_access_token');
    $expires = get_option('niche_token_expires');

    $selected_business = get_option('niche_business_id');
    $businesses = [];

    if (!empty($client_id) && !empty($client_secret)) {

        $client = new Niche_API_Client();

        // This triggers token refresh if needed
        $businesses = $client->list_businesses();

        $access_token = get_option('niche_access_token');
        $expires = get_option('niche_token_expires');
    }

    ?>

    <div class="wrap">
            <h1>Niche Lead Capture Settings</h1>

            <?php if ($message): ?>
                <div class="updated"><p><?php echo esc_html($message); ?></p></div>
            <?php endif; ?>

            <!-- ========================================================= -->
            <!-- SECTION 1: OAuth Credentials -->
            <!-- ========================================================= -->

            <h2>OAuth Credentials</h2>

            <form method="POST">
                <table class="form-table">

                    <tr>
                        <th>Client ID</th>
                        <td>
                            <input type="text"
                                   name="niche_client_id"
                                   value="<?php echo esc_attr($client_id); ?>"
                                   style="width:400px;" />
                        </td>
                    </tr>

                    <tr>
                        <th>Client Secret</th>
                        <td>
                            <input type="password"
                                   name="niche_client_secret"
                                   value="<?php echo esc_attr($client_secret); ?>"
                                   style="width:400px;" />
                        </td>
                    </tr>

                    <tr>
                        <th>Access Token</th>
                        <td>
                            <input type="text"
                                   value="<?php echo esc_attr($access_token); ?>"
                                   readonly
                                   style="width:400px;background:#f3f3f3;" />
                            <p class="description">
                                Expires:
                                <?php echo $expires ? date('Y-m-d H:i:s', $expires) : 'Not generated'; ?>
                            </p>
                        </td>
                    </tr>

                </table>

                <p>
                    <input type="submit"
                           name="niche_save_credentials"
                           class="button button-primary"
                           value="Save Credentials">
                </p>
            </form>

            <?php if (!empty($access_token)): ?>

            <hr>

            <!-- ========================================================= -->
            <!-- SECTION 2: Plugin Configuration (only if token exists) -->
            <!-- ========================================================= -->

            <h2>Lead Configuration</h2>

            <form method="POST">
                <table class="form-table">

                    <tr>
                        <th>Select Business</th>
                        <td>
                            <select name="niche_business_id">
                                <option value="">-- Select Business --</option>

                                <?php foreach ($businesses as $biz): ?>
                                    <option value="<?php echo esc_attr($biz['id']); ?>"
                                        <?php selected($selected_business, $biz['id']); ?>>
                                        <?php echo esc_html($biz['name']); ?>
                                    </option>
                                <?php endforeach; ?>
                            </select>
                        </td>
                    </tr>

                <tr>
                    <th>Field Mapping</th>
                    <td>
                        <label>
                            <input type="checkbox" name="niche_forum_field_name" value="1"
                                <?php checked(get_option('niche_forum_field_name'), 1); ?>> Name</label><br>

                        <label>
                            <input type="checkbox" name="niche_forum_field_phone" value="1"
                                <?php checked(get_option('niche_forum_field_phone'), 1); ?>> Phone</label><br>

                        <label>
                            <input type="checkbox" name="niche_forum_field_email" value="1"
                                <?php checked(get_option('niche_forum_field_email'), 1); ?>> Email</label><br>

                        <label>
                            <input type="checkbox" name="niche_forum_field_message" value="1"
                                <?php checked(get_option('niche_forum_field_message'), 1); ?>> Message</label><br>

                        <label>
                            <input type="checkbox" name="niche_forum_field_service" value="1"
                                <?php checked(get_option('niche_forum_field_service'), 1); ?>> Service Type</label>
                    </td>
                </tr>

                <tr>
                    <th>Success Message</th>
                    <td>
                        <input type="text"
                               name="niche_forum_success_message"
                                value="<?php echo esc_attr(get_option('niche_forum_success_message')); ?>"
                               style="width:400px;" />
                        <p class="description">
                            Used if no redirect URL is provided.
                        </p>
                    </td>
                </tr>

                <tr>
                    <th>Redirect URL</th>
                    <td>
                        <input type="text"
                               name="niche_forum_redirect_url"
                               value="<?php echo esc_attr(get_option('niche_forum_redirect_url')); ?>"
                               style="width:400px;" />
                        <p class="description">
                            If set, user will be redirected here after successful submission.
                        </p>
                    </td>
                </tr>

            </table>

            <p>
                <input type="submit"
                        name="niche_save_config"
                       class="button button-primary"
                       value="Save Configuration">
            </p>

        </form>

    <?php endif; ?>

    </div>

<?php
}