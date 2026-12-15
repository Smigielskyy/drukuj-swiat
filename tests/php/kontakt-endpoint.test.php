<?php
/**
 * End-to-end test of the built endpoint (dist/api/kontakt.php) on PHP's
 * built-in web server. mail() is routed to tests/php/fake-sendmail.php, so
 * this proves what would be handed to the mail server – not that home.pl
 * delivers it. Run after a build with: npm run test:php
 */

declare(strict_types=1);

require __DIR__ . '/lib.php';

$root = realpath(__DIR__ . '/../../dist');
if ($root === false || !is_file($root . '/api/kontakt.php')) {
    fwrite(STDERR, "dist/api/kontakt.php not found – run the build first.\n");
    exit(1);
}

$tmp = sys_get_temp_dir() . '/drukujswiat-endpoint-' . bin2hex(random_bytes(4));
$captures = $tmp . '/mail';
$storage = $tmp . '/storage';
mkdir($captures, 0700, true);

$port = 18000 + random_int(0, 999);
$host = "127.0.0.1:{$port}";
$sendmail = escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg(__DIR__ . '/fake-sendmail.php');
$command = [
    PHP_BINARY,
    '-d', 'sendmail_path=' . $sendmail,
    '-d', 'display_errors=1',          // worst case: the script must switch it off itself
    '-d', 'expose_php=1',              // worst case: the script must hide X-Powered-By
    '-S', $host, '-t', $root,
];
$env = ['DRUKUJSWIAT_CONTACT_ENABLED' => '1', 'FAKE_SENDMAIL_DIR' => $captures, 'DRUKUJSWIAT_CONTACT_STORAGE' => $storage, 'PATH' => getenv('PATH')];
// Windows: the server needs these to open network sockets and temp files.
foreach (['SystemRoot', 'SYSTEMROOT', 'TEMP', 'TMP', 'WINDIR'] as $name) {
    if (getenv($name) !== false) {
        $env[$name] = getenv($name);
    }
}
$server = proc_open($command, [0 => ['pipe', 'r'], 1 => ['file', $tmp . '/server.log', 'a'], 2 => ['file', $tmp . '/server.log', 'a']], $pipes, null, $env);
register_shutdown_function(static function () use ($server, $tmp): void {
    proc_terminate($server);
    // Portable recursive delete (no shell `rm`, so it also works on Windows).
    $items = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($tmp, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST);
    foreach ($items as $item) {
        $item->isDir() ? @rmdir($item->getPathname()) : @unlink($item->getPathname());
    }
    @rmdir($tmp);
});
for ($i = 0; $i < 50 && @fsockopen('127.0.0.1', $port) === false; $i++) {
    usleep(100000);
}

/** @return array{status: int, headers: array<string, string>, body: string} */
function request(string $method, string $path, array $fields = [], array $headers = []): array
{
    global $host;
    $curl = curl_init("http://{$host}{$path}");
    $received = [];
    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_HEADERFUNCTION => static function ($curl, string $line) use (&$received): int {
            if (str_contains($line, ':')) {
                [$name, $value] = explode(':', $line, 2);
                $received[strtolower(trim($name))] = trim($value);
            }
            return strlen($line);
        },
    ]);
    if ($method === 'POST') {
        curl_setopt($curl, CURLOPT_POSTFIELDS, http_build_query($fields));
    }
    $body = (string) curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    curl_close($curl);
    return ['status' => $status, 'headers' => $received, 'body' => $body];
}

$sameOrigin = ["Origin: http://{$host}", 'Accept: application/json'];
$good = ['name' => 'Anna Kowalska', 'email' => 'anna@przyklad.pl', 'message' => "Dzień dobry,\nchciałabym zapytać o mural w salonie (ok. 3 × 2,5 m).", 'strona_www' => ''];
$mails = static fn (): array => glob($captures . '/mail-*.eml') ?: [];
$responses = [];

/* Method and private files ------------------------------------------------- */

$responses[] = $r = request('GET', '/api/kontakt.php');
check_same([405, 'POST', '{"ok":false,"result":"method_not_allowed"}'], [$r['status'], $r['headers']['allow'] ?? null, $r['body']], 'GET → 405 JSON');
foreach (['/api/kontakt-lib.php', '/api/kontakt-config.php'] as $private) {
    $responses[] = $r = request('GET', $private);
    check_same([404, ''], [$r['status'], $r['body']], "{$private} cannot be opened directly");
}
$responses[] = $r = request('GET', '/api/index.php');
check_same(404, $r['status'], '/api/ index answers 404 (no file listing)');

/* A valid message ------------------------------------------------------------ */

$responses[] = $r = request('POST', '/api/kontakt.php', $good, $sameOrigin);
check_same([200, '{"ok":true,"result":"ok"}'], [$r['status'], $r['body']], 'valid message → 200 ok');
check_same('application/json; charset=utf-8', $r['headers']['content-type'] ?? null, 'JSON content type');
check_same(['no-store', 'nosniff', 'noindex, nofollow'], [$r['headers']['cache-control'] ?? null, $r['headers']['x-content-type-options'] ?? null, $r['headers']['x-robots-tag'] ?? null], 'security headers');
check(!isset($r['headers']['x-powered-by']), 'no X-Powered-By header (PHP version hidden)');
check_same(1, count($mails()), 'one message handed to sendmail');

$captured = json_decode((string) file_get_contents($mails()[0]), true);
check_same(['-fkontakt@drukujswiat.pl'], array_values(array_filter($captured['argv'], static fn ($a) => str_starts_with($a, '-f'))), 'envelope sender passed as -f');
[$rawHeaders, $rawBody] = explode("\r\n\r\n", str_replace(["\r\n", "\n"], ["\n", "\r\n"], $captured['raw']), 2) + [1 => ''];
$headerLines = [];
foreach (explode("\r\n", $rawHeaders) as $line) {
    [$name, $value] = explode(':', $line, 2);
    $headerLines[strtolower($name)] = trim($value);
}
check_same('kontakt@drukujswiat.pl', $headerLines['to'] ?? null, 'To: kontakt@drukujswiat.pl');
check_same('anna@przyklad.pl', $headerLines['reply-to'] ?? null, 'Reply-To: the visitor');
check(str_ends_with($headerLines['from'] ?? '', '<kontakt@drukujswiat.pl>'), 'From: the site mailbox');
check_same('text/plain; charset=UTF-8', $headerLines['content-type'] ?? null, 'plain-text UTF-8 body');
check(!isset($headerLines['bcc']) && !isset($headerLines['cc']), 'no Cc/Bcc headers');
$decodedSubject = mb_decode_mimeheader((string) preg_replace('/\?=\s+=\?/', '?==?', $headerLines['subject'] ?? ''));
check_same('Wiadomość ze strony drukujswiat.pl – Anna Kowalska', $decodedSubject, 'subject');
$text = base64_decode(str_replace("\r\n", '', $rawBody));
check(str_contains($text, "Dzień dobry,\r\nchciałabym zapytać o mural w salonie (ok. 3 × 2,5 m)."), 'message text arrives intact (UTF-8, line breaks)');

/* Rejected requests send nothing ------------------------------------------------ */

$cases = [
    'header injection in e-mail' => [['email' => "anna@przyklad.pl\r\nBcc: ofiara@example.com"] + $good, $sameOrigin, 422],
    'header injection in name' => [['name' => "Anna\r\nBcc: ofiara@example.com"] + $good, $sameOrigin, 422],
    'empty fields' => [['name' => '', 'email' => '', 'message' => ''], $sameOrigin, 422],
    'honeypot filled' => [['strona_www' => 'https://spam.example'] + $good, $sameOrigin, 200],
    'other website' => [$good, ['Origin: https://evil.example', 'Accept: application/json'], 403],
];
foreach ($cases as $label => [$fields, $headers, $status]) {
    $responses[] = $r = request('POST', '/api/kontakt.php', $fields, $headers);
    check_same($status, $r['status'], "{$label} → {$status}");
}
check_same(1, count($mails()), 'none of the rejected requests reached sendmail');

/* Without JavaScript: redirect back to the page ------------------------------------ */

$responses[] = $r = request('POST', '/api/kontakt.php', ['name' => ''] + $good, ["Origin: http://{$host}", 'Accept: text/html']);
check_same([303, '/kontakt/#blad-formularza'], [$r['status'], $r['headers']['location'] ?? null], 'no-JS invalid post → redirect with error anchor');

/* Rate limit --------------------------------------------------------------------- */

foreach ([2, 3] as $n) {
    $responses[] = $r = request('POST', '/api/kontakt.php', $good, $sameOrigin);
    check_same(200, $r['status'], "valid message {$n} → 200");
}
$responses[] = $r = request('POST', '/api/kontakt.php', $good, $sameOrigin);
check_same([429, '{"ok":false,"result":"rate_limited"}'], [$r['status'], $r['body']], 'fourth message within 10 minutes → 429');
check((int) ($r['headers']['retry-after'] ?? 0) > 0, 'Retry-After header');
check_same(3, count($mails()), 'rate-limited message was not sent');
$stored = implode('', array_map('file_get_contents', glob($storage . '/rl-*.json') ?: []));
check($stored !== '' && !str_contains($stored, '127.0.0.1'), 'rate-limit records hold no raw IP address');

/* Mail server refuses ------------------------------------------------------------------ */

touch($captures . '/fail');
array_map('unlink', glob($storage . '/rl-*.json') ?: []);
$responses[] = $r = request('POST', '/api/kontakt.php', $good, $sameOrigin);
check_same([500, '{"ok":false,"result":"send_failed"}'], [$r['status'], $r['body']], 'sendmail failure → 500 send_failed');

/* Nothing sensitive in any response ------------------------------------------------------- */

$everything = implode("\n", array_map(static fn ($r) => json_encode($r['headers']) . $r['body'], $responses));
foreach ([$root, dirname($root), 'Warning', 'Notice', 'Fatal', 'Stack trace', 'kontakt-lib.php', 'PHP/'] as $needle) {
    check(!str_contains($everything, $needle), "responses never contain \"{$needle}\"");
}
$log = (string) @file_get_contents($tmp . '/server.log');
check(!str_contains($log, 'anna@przyklad.pl') && !str_contains($log, 'Kowalska'), 'server log holds no personal data');

finish('kontakt-endpoint');
