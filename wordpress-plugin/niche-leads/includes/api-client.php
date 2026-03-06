<?php

class Niche_API_Client {

    private $client_id;
    private $client_secret;
    private $base_url = 'https://app.nicheandleads.com/api/partner/v1';

    public function __construct() {
        $this->client_id = get_option('niche_client_id');
        $this->client_secret = get_option('niche_client_secret');
    }

    /**
     * Get valid access token (refresh if expired)
     */
    private function get_access_token() {

        $token = get_option('niche_access_token');
        $expires = get_option('niche_token_expires');

        // If token exists and not expired
        if (!empty($token) && time() < $expires) {
            return $token;
        }

        // Otherwise refresh
        return $this->refresh_token();
    }

    /**
     * Request new access token
     */
    private function refresh_token() {

        $response = wp_remote_post(
            $this->base_url . '/oauth/token',
            [
                'headers' => [
                    'Content-Type' => 'application/json'
                ],
                'body' => json_encode([
                    'grant_type' => 'client_credentials',
                    'client_id' => $this->client_id,
                    'client_secret' => $this->client_secret,
                    'scope' => 'leads:create businesses:read'
                ]),
                'timeout' => 15
            ]
        );

        $body_raw = wp_remote_retrieve_body($response);
        $body = json_decode($body_raw, true);

        if (!isset($body['access_token'])) {
            return false;
        }

        update_option('niche_access_token', $body['access_token']);

        $expires_at = time() + ($body['expires_in'] ?? 3600) - 60;
        update_option('niche_token_expires', $expires_at);

        return $body['access_token'];
    }

    /**
     * Generic GET request
     */
    private function get($endpoint) {

        $token = $this->get_access_token();
        if (!$token) return false;

        $response = wp_remote_get(
            $this->base_url . $endpoint,
            [
                'headers' => [
                    'Authorization' => 'Bearer ' . $token,
                    'Content-Type'  => 'application/json'
                ]
            ]
        );

        return json_decode(wp_remote_retrieve_body($response), true);
    }

    /**
     * Generic POST request
     */
    private function post($endpoint, $payload) {

        $token = $this->get_access_token();
        if (!$token) return false;

        $response = wp_remote_post(
            $this->base_url . $endpoint,
            [
                'headers' => [
                    'Authorization' => 'Bearer ' . $token,
                    'Content-Type'  => 'application/json'
                ],
                'body' => json_encode($payload)
            ]
        );

        return [
            'status' => wp_remote_retrieve_response_code($response),
            'body'   => json_decode(wp_remote_retrieve_body($response), true)
        ];
    }

    public function list_businesses() {

        $response = $this->get('/businesses');

        if (!$response) {
            return [];
        }

        // API returns paginated object
        if (isset($response['items']) && is_array($response['items'])) {
            return $response['items'];
        }

        // Fallback safety
        if (isset($response['id'])) {
            return [$response];
        }

        if (is_array($response)) {
            return $response;
        }

        return [];
    }

    public function create_lead($business_id, $payload) {
        return $this->post("/businesses/{$business_id}/leads/", $payload);
    }
}