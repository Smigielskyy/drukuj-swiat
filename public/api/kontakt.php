<?php
/**
 * Contact form endpoint – POST /api/kontakt.php
 *
 * fetch() with "Accept: application/json" gets JSON:
 *   200 {"ok":true,"result":"ok"}
 *   422 {"ok":false,"result":"validation","fields":{"email":"invalid"}}
 *   429 {"ok":false,"result":"rate_limited"}   (+ Retry-After)
 *   400 bad_request · 403 forbidden · 405 method_not_allowed · 413 too_large
 *   500 send_failed · server_error
 *   503 disabled   (the form is switched off in kontakt-config.php)
 * A plain form post (no JavaScript) gets a 303 redirect to /kontakt/#<result>.
 *
 * Errors are never shown to the visitor (display_errors off); details go to
 * the server's error log only, without personal data.
 */

declare(strict_types=1);

const DRUKUJSWIAT_CONTACT = true;

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

$wantsJson = isset($_SERVER['HTTP_ACCEPT']) && is_string($_SERVER['HTTP_ACCEPT'])
    && str_contains(strtolower($_SERVER['HTTP_ACCEPT']), 'application/json');

try {
    require __DIR__ . '/kontakt-lib.php';
    /** @var array<string, mixed> $config */
    $config = require __DIR__ . '/kontakt-config.php';

    $limiter = ContactRateLimiter::open(contact_storage_dir($config), $config['rate_limits']);
    if ($limiter === null) {
        error_log('[kontakt] Rate-limit storage is not writable; continuing without rate limiting.');
    }

    $response = contact_handle(
        contact_request_from_globals(),
        $config,
        'contact_send_mail',
        $limiter,
        new DateTimeImmutable('now', new DateTimeZone('Europe/Warsaw')),
    );
} catch (Throwable $error) {
    error_log('[kontakt] Unexpected ' . get_class($error) . ' in ' . basename($error->getFile()) . ':' . $error->getLine());
    $response = function_exists('contact_response')
        ? contact_response(500, 'server_error', $wantsJson, '/kontakt/')
        : ['status' => 500, 'headers' => ['Content-Type' => 'application/json; charset=utf-8'], 'body' => '{"ok":false,"result":"server_error"}'];
}

if (function_exists('contact_emit')) {
    contact_emit($response);
} else {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"ok":false,"result":"server_error"}';
}
