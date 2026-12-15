<?php
/**
 * Stops the server from listing the files in /api/ (only kontakt.php is meant
 * to be called). Answers 404 like any missing page.
 */

declare(strict_types=1);

header_remove('X-Powered-By');
http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo 'Not found';
