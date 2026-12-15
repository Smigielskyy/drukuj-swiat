<?php
/**
 * Contact form – request handling, validation and mail building.
 *
 * Pure functions plus a small file-based rate limiter, so everything can be
 * tested without a web server (tests/php/). The entry point is kontakt.php.
 * Compatible with PHP 8.0+; no extensions beyond the PHP defaults (mbstring
 * is used when present).
 *
 * The validation limits must match src/lib/contact-validation.ts
 * (checked by tests/contact-validation.test.ts).
 */

declare(strict_types=1);

if (!defined('DRUKUJSWIAT_CONTACT')) {
    http_response_code(404);
    exit;
}

const CONTACT_NAME_MAX = 100;
const CONTACT_EMAIL_MAX = 254;
const CONTACT_MESSAGE_MIN = 10;
const CONTACT_MESSAGE_MAX = 5000;
/** Largest accepted request body, in bytes (the form itself needs ~25 KB at most). */
const CONTACT_MAX_BODY_BYTES = 65536;
/** Hidden honeypot field: people never see or fill it; many bots do. */
const CONTACT_HONEYPOT_FIELD = 'strona_www';

/** Page fragments shown after a form post without JavaScript. */
const CONTACT_RESULT_ANCHORS = [
    'ok' => 'wiadomosc-wyslana',
    'validation' => 'blad-formularza',
    'bad_request' => 'blad-formularza',
    'rate_limited' => 'zbyt-wiele-wiadomosci',
    'disabled' => 'formularz-nieaktywny',
];

/* ------------------------------------------------------------------------ */
/* Text helpers                                                              */
/* ------------------------------------------------------------------------ */

function contact_strlen(string $text): int
{
    return function_exists('mb_strlen') ? mb_strlen($text, 'UTF-8') : (int) preg_match_all('/./us', $text);
}

function contact_is_utf8(string $text): bool
{
    return preg_match('//u', $text) === 1;
}

/** Control characters other than tab and line feed (CR is normalised away first). */
function contact_has_control_chars(string $text): bool
{
    return preg_match('/[\x00-\x08\x0B-\x1F\x7F]/', $text) === 1;
}

function contact_normalize_name(string $value): string
{
    return trim((string) preg_replace('/\s+/u', ' ', $value));
}

function contact_normalize_message(string $value): string
{
    return trim(str_replace(["\r\n", "\r"], "\n", $value));
}

/* ------------------------------------------------------------------------ */
/* Validation                                                                */
/* ------------------------------------------------------------------------ */

/**
 * Validates the submitted fields.
 *
 * @param array<string, mixed> $input Raw POST data.
 * @return array{values: array{name: string, email: string, message: string}, errors: array<string, string>}
 */
function contact_validate(array $input): array
{
    $raw = [];
    foreach (['name', 'email', 'message'] as $field) {
        $value = $input[$field] ?? '';
        $raw[$field] = is_string($value) ? $value : '';
    }

    $errors = [];

    $name = contact_normalize_name($raw['name']);
    if ($name === '') {
        $errors['name'] = 'required';
    } elseif (contact_has_control_chars($raw['name'])) {
        $errors['name'] = 'invalid';
    } elseif (contact_strlen($name) > CONTACT_NAME_MAX) {
        $errors['name'] = 'too_long';
    }

    $email = trim($raw['email']);
    if ($email === '') {
        $errors['email'] = 'required';
    } elseif (strlen($email) > CONTACT_EMAIL_MAX) {
        $errors['email'] = 'too_long';
    } elseif (!contact_is_valid_email($email)) {
        $errors['email'] = 'invalid';
    }

    $message = contact_normalize_message($raw['message']);
    if ($message === '') {
        $errors['message'] = 'required';
    } elseif (contact_has_control_chars($message)) {
        $errors['message'] = 'invalid';
    } elseif (contact_strlen($message) < CONTACT_MESSAGE_MIN) {
        $errors['message'] = 'too_short';
    } elseif (contact_strlen($message) > CONTACT_MESSAGE_MAX) {
        $errors['message'] = 'too_long';
    }

    return ['values' => ['name' => $name, 'email' => $email, 'message' => $message], 'errors' => $errors];
}

/**
 * ASCII e-mail address with a dotted domain. Rejects anything that could
 * break out of a mail header (CR, LF, spaces, commas, angle brackets).
 */
function contact_is_valid_email(string $email): bool
{
    if (preg_match('/[\s,<>;"\\\\]/', $email) === 1) {
        return false;
    }
    if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        return false;
    }
    $domain = substr($email, strrpos($email, '@') + 1);
    return str_contains($domain, '.');
}

/* ------------------------------------------------------------------------ */
/* Request checks                                                            */
/* ------------------------------------------------------------------------ */

/**
 * Same-origin check: a browser always sends Origin with fetch() POSTs and
 * with form posts. When present it must match the host the form was posted
 * to; this stops other websites from using the endpoint. Requests without
 * Origin (rare, old browsers) are allowed.
 */
function contact_origin_allowed(?string $origin, ?string $host): bool
{
    if ($origin === null || $origin === '') {
        return true;
    }
    if ($host === null || $host === '') {
        return false;
    }
    $parts = parse_url($origin);
    if (!is_array($parts) || !isset($parts['host'], $parts['scheme']) || !in_array($parts['scheme'], ['http', 'https'], true)) {
        return false;
    }
    $originHost = strtolower($parts['host']) . (isset($parts['port']) ? ':' . $parts['port'] : '');
    $requestHost = strtolower($host);
    // Ignore a default port written explicitly on one side only.
    $strip = static fn (string $value): string => (string) preg_replace('/:(80|443)$/', '', $value);
    return $strip($originHost) === $strip($requestHost);
}

function contact_wants_json(?string $accept): bool
{
    return $accept !== null && str_contains(strtolower($accept), 'application/json');
}

/* ------------------------------------------------------------------------ */
/* Mail                                                                      */
/* ------------------------------------------------------------------------ */

/**
 * RFC 2047 encoded words (UTF-8, base64), split on character boundaries so no
 * word is longer than 75 characters. The output is pure ASCII without line
 * breaks, so it cannot inject headers.
 */
function contact_encode_header(string $text): string
{
    $text = (string) preg_replace('/[\x00-\x1F\x7F]/', '', $text);
    if (preg_match('/^[\x20-\x7E]*$/', $text) === 1 && !str_contains($text, '=?')) {
        return $text;
    }
    $words = [];
    $chunk = '';
    foreach (preg_split('//u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $char) {
        if (strlen($chunk . $char) > 45) {
            $words[] = '=?UTF-8?B?' . base64_encode($chunk) . '?=';
            $chunk = '';
        }
        $chunk .= $char;
    }
    if ($chunk !== '') {
        $words[] = '=?UTF-8?B?' . base64_encode($chunk) . '?=';
    }
    return implode(' ', $words);
}

/** Shortens text to $max characters, adding an ellipsis. */
function contact_truncate(string $text, int $max): string
{
    if (contact_strlen($text) <= $max) {
        return $text;
    }
    $chars = preg_split('//u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    return rtrim(implode('', array_slice($chars, 0, $max - 1))) . '…';
}

/**
 * Builds the notification e-mail. The visitor's address is used only as
 * Reply-To (validated, see contact_is_valid_email); From is always the
 * site's own mailbox, so replies go to the visitor and SPF stays aligned.
 *
 * @param array{name: string, email: string, message: string} $values Validated values.
 * @param array<string, mixed> $config
 * @return array{to: string, subject: string, body: string, headers: array<string, string>, params: string}
 */
function contact_build_mail(array $values, array $config, DateTimeImmutable $now): array
{
    $fromEmail = (string) $config['from_email'];
    $recipient = (string) $config['recipient'];
    foreach ([$fromEmail, $recipient] as $address) {
        if (!contact_is_valid_email($address)) {
            throw new RuntimeException('Invalid mail address in kontakt-config.php.');
        }
    }

    $body = implode("\n", [
        'Nowa wiadomość z formularza kontaktowego na stronie drukujswiat.pl.',
        '',
        'Imię: ' . $values['name'],
        'E-mail: ' . $values['email'],
        '',
        'Wiadomość:',
        $values['message'],
        '',
        '—',
        'Wysłano: ' . $now->format('Y-m-d H:i') . ' (' . $now->getTimezone()->getName() . ')',
        'Aby odpowiedzieć, użyj opcji „Odpowiedz” – wiadomość trafi na adres nadawcy.',
    ]);

    return [
        'to' => $recipient,
        'subject' => contact_encode_header('Wiadomość ze strony drukujswiat.pl – ' . contact_truncate($values['name'], 60)),
        'body' => rtrim(chunk_split(base64_encode(str_replace("\n", "\r\n", $body)), 76, "\r\n")),
        'headers' => [
            'From' => contact_encode_header((string) $config['from_name']) . ' <' . $fromEmail . '>',
            'Reply-To' => $values['email'],
            'MIME-Version' => '1.0',
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Content-Transfer-Encoding' => 'base64',
        ],
        'params' => !empty($config['envelope_sender']) ? '-f' . $fromEmail : '',
    ];
}

/** Sends a mail built by contact_build_mail() with PHP mail(). */
function contact_send_mail(array $mail): bool
{
    return $mail['params'] !== ''
        ? mail($mail['to'], $mail['subject'], $mail['body'], $mail['headers'], $mail['params'])
        : mail($mail['to'], $mail['subject'], $mail['body'], $mail['headers']);
}

/* ------------------------------------------------------------------------ */
/* Rate limiting                                                             */
/* ------------------------------------------------------------------------ */

/**
 * File-based rate limiter. Stores only salted hashes of IP addresses with the
 * times of successful submissions; records older than the longest window
 * (24 hours) are removed. No database needed.
 */
final class ContactRateLimiter
{
    /** @param array<string, array{max: int, window: int}> $limits */
    private function __construct(private string $dir, private array $limits, private string $salt)
    {
    }

    /**
     * Opens (and creates if needed) the storage directory. Returns null when
     * it is not usable; the form then works without rate limiting.
     *
     * @param array<string, array{max: int, window: int}> $limits
     */
    public static function open(string $dir, array $limits): ?self
    {
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            return null;
        }
        if (!is_writable($dir)) {
            return null;
        }
        $saltFile = $dir . '/salt.key';
        $salt = is_file($saltFile) ? trim((string) @file_get_contents($saltFile)) : '';
        if (strlen($salt) < 32) {
            $salt = bin2hex(random_bytes(32));
            if (@file_put_contents($saltFile, $salt, LOCK_EX) === false) {
                return null;
            }
            @chmod($saltFile, 0600);
        }
        return new self($dir, $limits, $salt);
    }

    public function key(string $ip): string
    {
        return hash_hmac('sha256', $ip, $this->salt);
    }

    /** Seconds until the next submission is allowed, or 0 if allowed now. */
    public function retryAfter(string $ip, int $now): int
    {
        $wait = 0;
        foreach ($this->limits as $name => $limit) {
            $times = $this->read($this->file($name, $ip), $now, $limit['window']);
            if (count($times) >= $limit['max']) {
                $wait = max($wait, $times[count($times) - $limit['max']] + $limit['window'] - $now);
            }
        }
        return max(0, $wait);
    }

    public function record(string $ip, int $now): void
    {
        $longest = $this->longestWindow();
        foreach (array_keys($this->limits) as $name) {
            $file = $this->file($name, $ip);
            $handle = @fopen($file, 'c+');
            if ($handle === false) {
                continue;
            }
            if (flock($handle, LOCK_EX)) {
                $times = $this->decode((string) stream_get_contents($handle), $now, $longest);
                $times[] = $now;
                ftruncate($handle, 0);
                rewind($handle);
                fwrite($handle, json_encode($times));
                fflush($handle);
                flock($handle, LOCK_UN);
            }
            fclose($handle);
            // The file's age is the time of its latest submission (purge()).
            @touch($file, $now);
        }
    }

    /**
     * Deletes records untouched for longer than the longest window (24 hours).
     * Runs on every submission that reaches the limiter, so no hashed IP is
     * kept past that window for longer than until the next submission. The
     * directory holds at most a few files per sender, so the scan is cheap.
     */
    public function purge(int $now): void
    {
        $maxAge = $this->longestWindow();
        foreach (glob($this->dir . '/rl-*.json') ?: [] as $file) {
            $modified = @filemtime($file);
            if ($modified !== false && $modified <= $now - $maxAge) {
                @unlink($file);
            }
        }
    }

    private function longestWindow(): int
    {
        return max(array_map(static fn (array $limit): int => $limit['window'], $this->limits) ?: [0]);
    }

    private function file(string $limitName, string $ip): string
    {
        $scope = str_starts_with($limitName, 'global') ? 'global' : $this->key($ip);
        return $this->dir . '/rl-' . preg_replace('/[^a-z0-9_]/', '', $limitName) . '-' . $scope . '.json';
    }

    /** @return list<int> */
    private function read(string $file, int $now, int $window): array
    {
        if (!is_file($file)) {
            return [];
        }
        return $this->decode((string) @file_get_contents($file), $now, $window);
    }

    /** @return list<int> */
    private function decode(string $json, int $now, int $window): array
    {
        $data = json_decode($json, true);
        $times = is_array($data) ? array_filter($data, static fn ($time): bool => is_int($time) && $time > $now - $window) : [];
        sort($times);
        return array_values($times);
    }
}

/**
 * The form accepts messages only when switched on in the config.
 *
 * The DRUKUJSWIAT_CONTACT_ENABLED=1 environment variable exists for the local
 * end-to-end test only. It is honoured solely under PHP's built-in development
 * server (SAPI "cli-server"); on Apache (or any other SAPI) it is ignored, so
 * nothing outside kontakt-config.php – e.g. a SetEnv line in .htaccess – can
 * override 'enabled' => false.
 *
 * @param string $sapi The PHP SAPI; a parameter only so that tests can check both cases.
 */
function contact_enabled(array $config, string $sapi = PHP_SAPI): bool
{
    if (($config['enabled'] ?? false) === true) {
        return true;
    }
    return $sapi === 'cli-server' && getenv('DRUKUJSWIAT_CONTACT_ENABLED') === '1';
}

function contact_storage_dir(array $config): string
{
    $configured = $config['storage_dir'] ?? null;
    if (is_string($configured) && $configured !== '') {
        return rtrim($configured, '/');
    }
    $env = getenv('DRUKUJSWIAT_CONTACT_STORAGE');
    if (is_string($env) && $env !== '') {
        return rtrim($env, '/');
    }
    return rtrim(sys_get_temp_dir(), '/') . '/drukujswiat-kontakt';
}

/* ------------------------------------------------------------------------ */
/* Request handling                                                          */
/* ------------------------------------------------------------------------ */

/**
 * @param array{method: string, content_length: int, origin: ?string, host: ?string, accept: ?string, ip: string, post: array<string, mixed>} $request
 * @param array<string, mixed> $config
 * @param callable(array): bool $send
 * @return array{status: int, headers: array<string, string>, body: string}
 */
function contact_handle(array $request, array $config, callable $send, ?ContactRateLimiter $limiter, DateTimeImmutable $now): array
{
    $json = contact_wants_json($request['accept']);
    $respond = static fn (int $status, string $result, array $extra = [], array $headers = []): array =>
        contact_response($status, $result, $json, (string) $config['contact_page'], $extra, $headers);

    if ($request['method'] !== 'POST') {
        return $respond(405, 'method_not_allowed', [], ['Allow' => 'POST']);
    }
    if (!contact_enabled($config)) {
        return $respond(503, 'disabled');
    }
    if ($request['content_length'] > CONTACT_MAX_BODY_BYTES) {
        return $respond(413, 'too_large');
    }
    if (!contact_origin_allowed($request['origin'], $request['host'])) {
        return $respond(403, 'forbidden');
    }

    $post = $request['post'];
    foreach (['name', 'email', 'message', CONTACT_HONEYPOT_FIELD] as $field) {
        if (isset($post[$field]) && (!is_string($post[$field]) || !contact_is_utf8($post[$field]))) {
            return $respond(400, 'bad_request');
        }
    }

    // Honeypot filled in: answer as if it worked, send nothing.
    if (trim((string) ($post[CONTACT_HONEYPOT_FIELD] ?? '')) !== '') {
        return $respond(200, 'ok');
    }

    $validated = contact_validate($post);
    if ($validated['errors'] !== []) {
        return $respond(422, 'validation', ['fields' => $validated['errors']]);
    }

    $timestamp = $now->getTimestamp();
    if ($limiter !== null) {
        $limiter->purge($timestamp);
        $wait = $limiter->retryAfter($request['ip'], $timestamp);
        if ($wait > 0) {
            return $respond(429, 'rate_limited', [], ['Retry-After' => (string) $wait]);
        }
    }

    if (!$send(contact_build_mail($validated['values'], $config, $now))) {
        error_log('[kontakt] mail() returned false; the message was not handed to the mail server.');
        return $respond(500, 'send_failed');
    }

    $limiter?->record($request['ip'], $timestamp);
    return $respond(200, 'ok');
}

/**
 * JSON for fetch() requests; for plain form posts, a 303 redirect back to the
 * contact page with a fragment that shows the matching message.
 *
 * @return array{status: int, headers: array<string, string>, body: string}
 */
function contact_response(int $status, string $result, bool $json, string $contactPage, array $extra = [], array $headers = []): array
{
    if ($json || $status === 405) {
        $payload = ['ok' => $result === 'ok', 'result' => $result] + $extra;
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'application/json; charset=utf-8'] + $headers,
            'body' => (string) json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ];
    }
    $anchor = CONTACT_RESULT_ANCHORS[$result] ?? 'blad-wysylki';
    return [
        'status' => 303,
        'headers' => ['Location' => $contactPage . '#' . $anchor] + $headers,
        'body' => '',
    ];
}

/** Collects the request from PHP's superglobals. */
function contact_request_from_globals(): array
{
    $header = static fn (string $key): ?string => isset($_SERVER[$key]) && is_string($_SERVER[$key]) ? $_SERVER[$key] : null;
    return [
        'method' => strtoupper($header('REQUEST_METHOD') ?? 'GET'),
        'content_length' => (int) ($header('CONTENT_LENGTH') ?? 0),
        'origin' => $header('HTTP_ORIGIN'),
        'host' => $header('HTTP_HOST'),
        'accept' => $header('HTTP_ACCEPT'),
        'ip' => $header('REMOTE_ADDR') ?? '',
        'post' => $_POST,
    ];
}

/** Sends the response with security headers; no server details are exposed. */
function contact_emit(array $response): void
{
    if (!headers_sent()) {
        header_remove('X-Powered-By');
        http_response_code($response['status']);
        $headers = $response['headers'] + [
            'Cache-Control' => 'no-store',
            'X-Content-Type-Options' => 'nosniff',
            'X-Robots-Tag' => 'noindex, nofollow',
            'Referrer-Policy' => 'same-origin',
        ];
        foreach ($headers as $name => $value) {
            header($name . ': ' . $value);
        }
    }
    echo $response['body'];
}
