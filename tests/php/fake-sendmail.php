<?php
/**
 * Stand-in for sendmail in the endpoint test: records what PHP's mail() would
 * hand to the mail server (arguments + raw message) instead of delivering it.
 * Exits with 1 when the file "fail" exists in the capture directory.
 */
$dir = (string) getenv('FAKE_SENDMAIL_DIR');
if (is_file($dir . '/fail')) {
    exit(1);
}
$raw = stream_get_contents(STDIN);
file_put_contents($dir . '/mail-' . microtime(true) . '.eml', json_encode(['argv' => array_slice($argv, 1), 'raw' => $raw]));
