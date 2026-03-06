<?php

defined('ABSPATH') || exit;

add_shortcode('niche_lead_form', 'niche_render_form');

function niche_render_form() {

    // Use the option names you’re currently saving
    $show_name    = (int) get_option('niche_forum_field_name', 1);
    $show_phone   = (int) get_option('niche_forum_field_phone', 1);
    $show_email   = (int) get_option('niche_forum_field_email', 1);
    $show_message = (int) get_option('niche_forum_field_message', 1);
    $show_service = (int) get_option('niche_forum_field_service', 1);

    if (!defined('DONOTCACHEPAGE')) {
        define('DONOTCACHEPAGE', true);
    }

    ob_start();
    ?>
    <form id="niche-lead-form" class="niche-card">

        <div class="niche-grid">

            <?php if ($show_name): ?>
                <div class="niche-field">
                    <label>Full Name</label>
                    <input type="text" name="name" required>
                </div>
            <?php endif; ?>

            <?php if ($show_phone): ?>
                <div class="niche-field">
                    <label>Phone</label>
                    <input type="tel" name="phone" placeholder="+12223334567" required>
                </div>
            <?php endif; ?>

            <?php if ($show_email): ?>
                <div class="niche-field">
                    <label>Email</label>
                    <input type="email" name="email">
                </div>
            <?php endif; ?>

            <?php if ($show_service): ?>
                <div class="niche-field">
                    <label>Service Type</label>
                    <input type="text" name="service">
                </div>
            <?php endif; ?>

        </div>

        <?php if ($show_message): ?>
            <div class="niche-field niche-full">
                <label>How can we help?</label>
                <textarea name="info" rows="4"></textarea>
            </div>
        <?php endif; ?>

        <button type="submit" class="niche-button">Submit Request</button>

        <div id="niche-form-message"></div>

    </form>
    <?php

    return ob_get_clean();
}