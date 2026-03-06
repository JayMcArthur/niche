# Niche Lead Capture WordPress Plugin

This project is a custom WordPress plugin that captures leads from a site form (or supported third-party forms) and sends them to the Niche Partner API.

## What It Does

- Adds a lead form via shortcode: `[niche_lead_form]`
- Registers a dynamic Gutenberg block: `niche/lead-form`
- Stores OAuth credentials in WordPress options
- Gets/refreshes an access token using client credentials
- Loads available businesses from the Niche API
- Sends lead submissions to the selected business
- Supports best-effort capture from:
  - Contact Form 7
  - WPForms
  - Gravity Forms

## Project Structure

- `niche-leads/niche-leads.php`: plugin bootstrap, hooks, AJAX endpoint, enqueue
- `niche-leads/admin/settings-page.php`: wp-admin settings UI
- `niche-leads/includes/api-client.php`: OAuth + API client methods
- `niche-leads/includes/submit-handler.php`: lead payload mapping + API error messages
- `niche-leads/includes/third-party-hooks.php`: integrations for CF7/WPForms/Gravity Forms
- `niche-leads/public/form-render.php`: shortcode rendering
- `niche-leads/public/form.js`: frontend submit + validation
- `niche-leads/public/form.css`: frontend form styles

## How It Works

1. Admin enters `Client ID` and `Client Secret` in **Settings > Niche Lead Capture**.
2. Plugin requests an access token from:
   - `POST https://app.nicheandleads.com/api/partner/v1/oauth/token`
3. Plugin fetches businesses:
   - `GET /businesses`
4. Admin selects the target business and saves form/display options.
5. Form is rendered on frontend via shortcode (or block render callback).
6. On submit, browser posts to WordPress AJAX (`admin-ajax.php`, action `niche_submit`).
7. Server sanitizes input and sends lead to:
   - `POST /businesses/{businessId}/leads/`
8. Success returns status `201`, then frontend shows success message and optionally redirects.

## Lead Payload

Current payload sent to Niche:

```json
{
  "name": "Jane Doe",
  "phone": "+15551234567",
  "info": "User message",
  "maskedEmail": "jane@example.com",
  "source": "WORDPRESS"
}
```

If `service` is provided, it is appended to `info` as:

`Service Type: <value>`

## Setup

1. Copy the `niche-leads` plugin folder into your WordPress `wp-content/plugins/` directory.
2. Activate **Niche Lead Capture** in WordPress admin.
3. Go to **Settings > Niche Lead Capture**.
4. Save OAuth credentials.
5. Select a business and configure visible fields.
6. Place `[niche_lead_form]` on a page/post and publish.

## Validation and Error Handling

- Frontend requires international phone format: `+` followed by 10-15 digits.
- Server maps API status codes to user-friendly errors (`400/401/403/404/409/422/429/...`).
- Nonce validation is enforced for AJAX submissions.

## Debugging

When `WP_DEBUG` is enabled, plugin sets `NICHE_DEBUG` and logs recent submit payload/status/body to browser console in `wp_footer`.

## Things to Note

- Third-party form hooks are fire-and-forget and do not alter the original form plugin submission behavior.
- Third-party capture requires a phone value; without it, no lead is sent.
- `maskedEmail` is used in payload, not a plain `email` field.
- `DONOTCACHEPAGE` is defined when rendering the shortcode form to reduce stale nonce issues.
- Activation creates default options; there is no uninstall cleanup routine in this project.

## Compatibility Notes

- Requires WordPress with AJAX enabled (`admin-ajax.php`).
- Partner API scopes expected by implementation:
  - `leads:create`
  - `businesses:read`
