<?php
/**
 * Unit tests for public/api/kontakt-lib.php – run with: npm run test:php
 * No mail is sent: the mail function is replaced by a recorder.
 */

declare(strict_types=1);

const DRUKUJSWIAT_CONTACT = true;
require __DIR__ . '/lib.php';
require __DIR__ . '/../../public/api/kontakt-lib.php';
$shipped = require __DIR__ . '/../../public/api/kontakt-config.php';
check_same(false, $shipped['enabled'], 'the form ships switched off');
$config = ['enabled' => true] + $shipped;

/** RFC 2047: whitespace between adjacent encoded words is not part of the text. */
function decode_header_value(string $value): string
{
    return mb_decode_mimeheader((string) preg_replace('/\?=\s+=\?/', '?==?', $value));
}

$tz = new DateTimeZone('Europe/Warsaw');
$now = new DateTimeImmutable('2026-12-13 12:00:00', $tz);

/* Validation: the same cases as the TypeScript tests ---------------------- */

$cases = json_decode((string) file_get_contents(__DIR__ . '/../fixtures/contact-validation-cases.json'), true);
foreach ($cases as $case) {
    $input = ['name' => 'Anna', 'email' => 'anna@przyklad.pl', 'message' => 'Wiadomość testowa.'];
    $input[$case['field']] = $case['value'];
    $errors = contact_validate($input)['errors'];
    check_same($case['expected'], $errors[$case['field']] ?? null, "validate {$case['field']} " . json_encode($case['value'], JSON_UNESCAPED_UNICODE));
}
$validated = contact_validate(['name' => "  Anna \n Kowalska ", 'email' => ' anna@przyklad.pl ', 'message' => "  Linia 1\r\nLinia 2  "]);
check_same(['name' => 'Anna Kowalska', 'email' => 'anna@przyklad.pl', 'message' => "Linia 1\nLinia 2"], $validated['values'], 'values are normalised');
check_same(['name' => 'required', 'email' => 'required', 'message' => 'required'], contact_validate(['name' => ['x']])['errors'], 'non-string fields count as empty');

/* Origin --------------------------------------------------------------------- */

check(contact_origin_allowed(null, 'drukujswiat.pl'), 'no Origin header is allowed');
check(contact_origin_allowed('https://drukujswiat.pl', 'drukujswiat.pl'), 'same origin');
check(contact_origin_allowed('https://DrukujSwiat.pl:443', 'drukujswiat.pl'), 'same origin, explicit default port');
check(contact_origin_allowed('http://127.0.0.1:8080', '127.0.0.1:8080'), 'same origin with port');
check(!contact_origin_allowed('https://evil.example', 'drukujswiat.pl'), 'other site is refused');
check(!contact_origin_allowed('https://drukujswiat.pl.evil.example', 'drukujswiat.pl'), 'look-alike host is refused');
check(!contact_origin_allowed('null', 'drukujswiat.pl'), 'opaque "null" origin is refused');
check(!contact_origin_allowed('https://drukujswiat.pl', null), 'missing Host is refused when Origin is sent');

/* Mail ----------------------------------------------------------------------- */

$encoded = contact_encode_header("Wiadomość – Żółć\r\nBcc: spam@example.com");
check(!preg_match('/[\r\n]/', $encoded), 'encoded header has no line breaks');
check(preg_match('/^[\x20-\x7E]+$/', $encoded) === 1, 'encoded header is ASCII');
check_same('Wiadomość – ŻółćBcc: spam@example.com', decode_header_value($encoded), 'encoded header decodes (control chars removed)');
check_same('Plain ASCII', contact_encode_header('Plain ASCII'), 'ASCII stays readable');
check(max(array_map('strlen', explode(' ', contact_encode_header(str_repeat('ą', 80))))) <= 75, 'encoded words are at most 75 characters');

$mail = contact_build_mail(['name' => 'Anna Kowalska', 'email' => 'anna@przyklad.pl', 'message' => "Linia 1\nLinia 2"], $config, $now);
check_same('kontakt@drukujswiat.pl', $mail['to'], 'mail goes to the configured recipient');
check_same('anna@przyklad.pl', $mail['headers']['Reply-To'], 'visitor address is Reply-To');
check(str_ends_with($mail['headers']['From'], '<kontakt@drukujswiat.pl>'), 'From is the site mailbox, never the visitor');
check_same('DrukujŚwiat – formularz kontaktowy', decode_header_value(explode(' <', $mail['headers']['From'])[0]), 'From name decodes');
check_same('-fkontakt@drukujswiat.pl', $mail['params'], 'envelope sender');
check_same('Wiadomość ze strony drukujswiat.pl – Anna Kowalska', decode_header_value($mail['subject']), 'subject');
$body = base64_decode(str_replace("\r\n", '', $mail['body']));
check(str_contains($body, "Imię: Anna Kowalska\r\nE-mail: anna@przyklad.pl"), 'body lists name and e-mail');
check(str_contains($body, "Linia 1\r\nLinia 2"), 'body keeps the message lines');
check(str_contains($body, '2026-12-13 12:00 (Europe/Warsaw)'), 'body has the send time');
check(!str_contains($body, '127.0.0.1') && !preg_match('/IP/', $body), 'body contains no IP address');
check(max(array_map('strlen', explode("\r\n", $mail['body']))) <= 76, 'body lines are at most 76 characters');
foreach ($mail['headers'] as $name => $value) {
    check(!preg_match('/[\r\n]/', $value), "header {$name} has no line breaks");
}
$long = contact_build_mail(['name' => str_repeat('Ż', 100), 'email' => 'a@b.pl', 'message' => 'x'], $config, $now);
check(str_ends_with(decode_header_value($long['subject']), '…'), 'long names are shortened in the subject');
$noEnvelope = contact_build_mail(['name' => 'A', 'email' => 'a@b.pl', 'message' => 'x'], ['envelope_sender' => false] + $config, $now);
check_same('', $noEnvelope['params'], 'envelope sender can be switched off');
try {
    contact_build_mail(['name' => 'A', 'email' => 'a@b.pl', 'message' => 'x'], ['recipient' => "x@y.pl\r\nBcc: z@q.pl"] + $config, $now);
    check(false, 'invalid configured recipient throws');
} catch (RuntimeException) {
    check(true, 'invalid configured recipient throws');
}

/* Request handling ----------------------------------------------------------- */

$storage = sys_get_temp_dir() . '/drukujswiat-kontakt-test-' . bin2hex(random_bytes(4));
$limiter = ContactRateLimiter::open($storage, $config['rate_limits']);
check($limiter !== null, 'rate limiter opens a fresh directory');

$sent = [];
$send = function (array $mail) use (&$sent): bool {
    $sent[] = $mail;
    return true;
};
$request = static fn (array $post, array $overrides = []): array => $overrides + [
    'method' => 'POST',
    'content_length' => 200,
    'origin' => 'https://drukujswiat.pl',
    'host' => 'drukujswiat.pl',
    'accept' => 'application/json',
    'ip' => '203.0.113.7',
    'post' => $post,
];
$good = ['name' => 'Anna', 'email' => 'anna@przyklad.pl', 'message' => 'Chciałabym zapytać o mural.', 'strona_www' => ''];
$json = static fn (array $response): array => json_decode($response['body'], true) ?? [];

$r = contact_handle($request([], ['method' => 'GET']), $config, $send, $limiter, $now);
check_same([405, 'POST', 'method_not_allowed'], [$r['status'], $r['headers']['Allow'] ?? null, $json($r)['result'] ?? null], 'GET → 405');
$r = contact_handle($request($good), $shipped, $send, $limiter, $now);
check_same([503, 'disabled'], [$r['status'], $json($r)['result'] ?? null], 'switched off → 503 disabled, nothing sent');
$r = contact_handle($request($good, ['accept' => null]), $shipped, $send, $limiter, $now);
check_same('/kontakt/#formularz-nieaktywny', $r['headers']['Location'] ?? null, 'switched off, no JavaScript → redirect to the "form not active, write directly" message');
check_same(0, count($sent), 'switched off → nothing sent');
$r = contact_handle($request($good, ['content_length' => 70000]), $config, $send, $limiter, $now);
check_same(413, $r['status'], 'oversized body → 413');
$r = contact_handle($request($good, ['origin' => 'https://evil.example']), $config, $send, $limiter, $now);
check_same([403, 'forbidden'], [$r['status'], $json($r)['result']], 'cross-site post → 403');
$r = contact_handle($request(['name' => ['a'], 'email' => 'a@b.pl', 'message' => 'x']), $config, $send, $limiter, $now);
check_same(400, $r['status'], 'array field → 400');
$r = contact_handle($request(['name' => "Anna\xC3\x28", 'email' => 'a@b.pl', 'message' => 'Wiadomość testowa.']), $config, $send, $limiter, $now);
check_same(400, $r['status'], 'invalid UTF-8 → 400');

$r = contact_handle($request(['strona_www' => 'http://spam.example'] + $good), $config, $send, $limiter, $now);
check_same([200, true], [$r['status'], $json($r)['ok']], 'honeypot → looks like success');
check_same(0, count($sent), 'honeypot → nothing sent');

$r = contact_handle($request(['name' => '', 'email' => 'zly-adres', 'message' => 'krótko']), $config, $send, $limiter, $now);
check_same([422, 'validation', ['name' => 'required', 'email' => 'invalid', 'message' => 'too_short']], [$r['status'], $json($r)['result'], $json($r)['fields']], 'invalid fields → 422 with codes');
check_same(0, count($sent), 'invalid fields → nothing sent');

for ($i = 1; $i <= 3; $i++) {
    $r = contact_handle($request($good), $config, $send, $limiter, $now->modify("+{$i} seconds"));
    check_same([200, true], [$r['status'], $json($r)['ok']], "valid submission {$i} → 200");
}
check_same(3, count($sent), 'three messages sent');
$r = contact_handle($request($good), $config, $send, $limiter, $now->modify('+4 seconds'));
check_same([429, 'rate_limited'], [$r['status'], $json($r)['result']], 'fourth within 10 minutes → 429');
check((int) ($r['headers']['Retry-After'] ?? 0) > 590, 'Retry-After about 10 minutes');
check_same(3, count($sent), 'rate-limited submission is not sent');
$r = contact_handle($request($good, ['ip' => '198.51.100.20']), $config, $send, $limiter, $now->modify('+5 seconds'));
check_same(200, $r['status'], 'another visitor is not affected');
$r = contact_handle($request($good), $config, $send, $limiter, $now->modify('+11 minutes'));
check_same(200, $r['status'], 'allowed again after the 10-minute window');

$files = implode('', array_map('file_get_contents', glob($storage . '/rl-*.json') ?: []));
check(!str_contains($files, '203.0.113.7') && !str_contains(implode('', glob($storage . '/*') ?: []), '203.0.113.7'), 'stored records contain no raw IP address');
check(strlen((string) file_get_contents($storage . '/salt.key')) === 64, 'a random salt is stored');
check(substr(sprintf('%o', fileperms($storage)), -3) === '700', 'storage directory is private (0700)');

$failing = static fn (array $mail): bool => false;
$before = count(glob($storage . '/rl-*.json') ?: []);
$r = contact_handle($request($good, ['ip' => '192.0.2.99']), $config, $failing, $limiter, $now);
check_same([500, 'send_failed'], [$r['status'], $json($r)['result']], 'mail() failure → 500 send_failed');

/* Plain form posts (no JavaScript) get redirects ----------------------------- */

$noJs = ['accept' => 'text/html,application/xhtml+xml'];
$redirects = [
    'ok' => [$request($good, $noJs + ['ip' => '192.0.2.1']), $send],
    'invalid' => [$request(['name' => ''] + $good, $noJs), $send],
    'limited' => [$request($good, $noJs + ['ip' => '192.0.2.50']), $send],
    'failed' => [$request($good, $noJs + ['ip' => '192.0.2.2']), $failing],
    'cross-site' => [$request($good, $noJs + ['origin' => 'https://evil.example']), $send],
];
$expected = [
    'ok' => '/kontakt/#wiadomosc-wyslana',
    'invalid' => '/kontakt/#blad-formularza',
    'limited' => '/kontakt/#zbyt-wiele-wiadomosci',
    'failed' => '/kontakt/#blad-wysylki',
    'cross-site' => '/kontakt/#blad-wysylki',
];
for ($i = 0; $i < 3; $i++) {
    contact_handle($request($good, ['ip' => '192.0.2.50']), $config, $send, $limiter, $now->modify('+20 minutes'));
}
foreach ($redirects as $name => [$req, $sender]) {
    $r = contact_handle($req, $config, $sender, $limiter, $now->modify('+20 minutes'));
    check_same([303, $expected[$name], ''], [$r['status'], $r['headers']['Location'] ?? null, $r['body']], "no-JS {$name} → 303 redirect");
}

/* Global limit ---------------------------------------------------------------- */

$tight = ContactRateLimiter::open($storage . '-global', ['global_day' => ['max' => 2, 'window' => 86400]]);
$codes = [];
foreach (['192.0.2.10', '192.0.2.11', '192.0.2.12'] as $index => $ip) {
    $codes[] = contact_handle($request($good, ['ip' => $ip]), $config, $send, $tight, $now->modify("+{$index} seconds"))['status'];
}
check_same([200, 200, 429], $codes, 'site-wide daily limit applies across visitors');

/* Enable switch: the environment variable works only under php -S ---------- */

$previousEnv = getenv('DRUKUJSWIAT_CONTACT_ENABLED');
putenv('DRUKUJSWIAT_CONTACT_ENABLED=1');
check_same(true, contact_enabled($shipped, 'cli-server'), 'env variable enables the form under the PHP built-in server');
foreach (['apache2handler', 'fpm-fcgi', 'cgi-fcgi', 'litespeed', 'cli'] as $sapi) {
    check_same(false, contact_enabled($shipped, $sapi), "env variable is ignored under {$sapi}: 'enabled' => false wins");
}
$r = contact_handle($request($good), $shipped, $send, null, $now);
check_same([503, 'disabled'], [$r['status'], $json($r)['result'] ?? null], 'env variable set, CLI SAPI → still 503 disabled');
putenv('DRUKUJSWIAT_CONTACT_ENABLED=0');
check_same(false, contact_enabled($shipped, 'cli-server'), 'any value other than "1" does not enable the form');
putenv('DRUKUJSWIAT_CONTACT_ENABLED');
check_same(false, contact_enabled($shipped, 'cli-server'), 'without the env variable the shipped config stays off');
check_same(true, contact_enabled(['enabled' => true] + $shipped, 'apache2handler'), "'enabled' => true in the config switches it on under Apache");
check_same(false, contact_enabled(['enabled' => 'true'] + $shipped, 'apache2handler'), "only boolean true enables it (not the string 'true')");
if ($previousEnv !== false) {
    putenv('DRUKUJSWIAT_CONTACT_ENABLED=' . $previousEnv);
}

/* Retention: hashed IPs are deleted once the 24-hour window has passed -------- */

$purgeDir = $storage . '-purge';
$keeper = ContactRateLimiter::open($purgeDir, $config['rate_limits']);
$keeper->record('192.0.2.77', $now->getTimestamp());
$stored = glob($purgeDir . '/rl-*.json') ?: [];
check(count($stored) > 0, 'a successful send is recorded');
check(!str_contains(implode('', array_map('file_get_contents', $stored)) . implode('', $stored), '192.0.2.77'), 'the IP address itself is never stored');
$keeper->purge($now->getTimestamp() + 86399);
check_same(count($stored), count(glob($purgeDir . '/rl-*.json') ?: []), 'records younger than 24 hours are kept');
$keeper->purge($now->getTimestamp() + 86400);
check_same(0, count(glob($purgeDir . '/rl-*.json') ?: []), 'records 24 hours old are deleted');
$keeper->record('192.0.2.77', $now->getTimestamp());
contact_handle($request($good, ['ip' => '192.0.2.78']), $config, $send, $keeper, $now->modify('+1 day'));
check(!in_array(true, array_map(static fn (string $f): bool => str_contains($f, $keeper->key('192.0.2.77')), glob($purgeDir . '/rl-*.json') ?: []), true), 'the next submission deletes expired records');

/* Unusable storage: the form still works (fails open, logged on the server) --- */

check(ContactRateLimiter::open('/proc/drukujswiat-not-writable', $config['rate_limits']) === null, 'unwritable storage → no limiter');
$r = contact_handle($request($good), $config, $send, null, $now);
check_same(200, $r['status'], 'works without a limiter');

/* Clean-up ----------------------------------------------------------------------- */

foreach ([$storage, $storage . '-global', $storage . '-purge'] as $dir) {
    array_map('unlink', glob($dir . '/*') ?: []);
    @rmdir($dir);
}

finish('kontakt-lib');
