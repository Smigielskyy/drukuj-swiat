<?php
/**
 * Contact form settings. The only file that may need editing on the server.
 * See docs/contact-form.md for the home.pl setup.
 *
 * No secrets live here: mail is sent with PHP mail() on the hosting account.
 */

declare(strict_types=1);

if (!defined('DRUKUJSWIAT_CONTACT')) {
    http_response_code(404);
    exit;
}

return [
    // Master switch. false = the endpoint accepts nothing (503 "disabled") and
    // the page shows the "write to us directly" message with the e-mail address.
    // Set to true only once the privacy notice under the form and
    // /polityka-prywatnosci/ are published (docs/contact-form.md, section 4),
    // or temporarily for the server test (section 3).
    'enabled' => false,

    // Where enquiries are delivered.
    'recipient' => 'kontakt@drukujswiat.pl',

    // Sender of the notification. Must be a mailbox in a domain hosted on the
    // same home.pl account, otherwise the server may refuse or mark the mail as spam.
    'from_email' => 'kontakt@drukujswiat.pl',
    'from_name' => 'DrukujŚwiat – formularz kontaktowy',

    // Pass the sender as the envelope sender (sendmail "-f"). Recommended for
    // SPF alignment. Set to false only if the server rejects mail() with it.
    'envelope_sender' => true,

    // The contact page, for redirects after a form post without JavaScript.
    'contact_page' => '/kontakt/',

    // Directory for rate-limit records (hashed IP addresses and timestamps,
    // kept for at most 24 hours). Best placed OUTSIDE the public web folder,
    // e.g. '/home/<account>/drukujswiat-data/kontakt'. null = the system
    // temporary directory (or the DRUKUJSWIAT_CONTACT_STORAGE environment variable).
    'storage_dir' => null,

    // Successful submissions allowed per IP address, and for the whole site.
    'rate_limits' => [
        'per_ip_short' => ['max' => 3, 'window' => 600],      // 3 per 10 minutes
        'per_ip_day' => ['max' => 10, 'window' => 86400],     // 10 per 24 hours
        'global_day' => ['max' => 100, 'window' => 86400],    // 100 per 24 hours, all visitors
    ],
];
