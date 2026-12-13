<?php
/** Minimal assertion helpers for the PHP tests (no PHPUnit dependency). */

declare(strict_types=1);

$GLOBALS['__tests'] = ['pass' => 0, 'fail' => 0];

function check(bool $condition, string $label): void
{
    if ($condition) {
        $GLOBALS['__tests']['pass']++;
        return;
    }
    $GLOBALS['__tests']['fail']++;
    fwrite(STDERR, "  ✗ {$label}\n");
}

function check_same(mixed $expected, mixed $actual, string $label): void
{
    check($expected === $actual, $label . ' (expected ' . var_export($expected, true) . ', got ' . var_export($actual, true) . ')');
}

function finish(string $suite): void
{
    ['pass' => $pass, 'fail' => $fail] = $GLOBALS['__tests'];
    echo "{$suite}: {$pass} passed, {$fail} failed\n";
    exit($fail > 0 ? 1 : 0);
}
