# Contact page and form – setup and open items

Status: built and tested locally; switched **off** (`'enabled' => false`).
**Not yet tested on home.pl: email delivery has not been verified.** The
privacy policy draft is published on staging with its open points marked;
a production build stops until they are filled in (§4).

## Hosting details (confirmed by the owner)

| Item | Value |
|---|---|
| Hosting | home.pl, Business plan, Apache |
| PHP | 8.4 |
| Mailbox | `kontakt@drukujswiat.pl`, hosted at home.pl (recipient and sender of the notifications) |
| Mail server | `serwer2509515.home.pl` |
| SMTP ports | 587 (STARTTLS), 465 (SSL/TLS) |
| DNS | SPF `v=spf1 a mx ~all`; DKIM `dkim._domainkey.drukujswiat.pl`; DMARC `_dmarc.drukujswiat.pl` `v=DMARC1; p=none; rua=mailto:kontakt@drukujswiat.pl` |

**Transport:** PHP `mail()` with the envelope sender `-f kontakt@drukujswiat.pl`
is the intended way of sending (home.pl documents this setup for its
servers). SMTP through `serwer2509515.home.pl` is only a **fallback** if the
live test (§3) fails; it is not configured, and would need a mail library and
the mailbox password on the server, so it needs approval first.

Still to be confirmed by the live test: that `mail()` delivers on this
server, and that SPF, DKIM and DMARC show `pass` in the received headers.

## 1. How it works

| Part | File |
|---|---|
| Page `/kontakt/` | `src/pages/kontakt.astro` (registered in `src/data/pages.ts`) |
| Form markup and script | `src/components/forms/ContactForm.astro` |
| Validation rules (browser) | `src/lib/contact-validation.ts` |
| Texts, endpoint, privacy notice slot | `src/data/contact.ts` |
| Endpoint (PHP) | `public/api/kontakt.php` → published as `/api/kontakt.php` |
| Endpoint logic | `public/api/kontakt-lib.php` |
| **Settings to check on the server** | `public/api/kontakt-config.php` |

- The static site posts the form to `/api/kontakt.php`. With JavaScript the
  form is sent in the background and shows errors and the success message in
  place. Without JavaScript it is a normal form post; the endpoint redirects
  back to `/kontakt/#<result>`, which shows the matching message.
- The server validates everything again; the browser checks are only for
  convenience. The same validation cases are run against both
  (`tests/fixtures/contact-validation-cases.json`).
- Mail is sent with PHP's built-in `mail()` from `kontakt@drukujswiat.pl` to
  `kontakt@drukujswiat.pl`. The visitor's address is only used as `Reply-To`,
  so "Reply" in the mailbox answers the visitor. No SMTP password, database
  or external service is involved, so no secrets are stored anywhere.
- Spam protection:
  - a hidden honeypot field; bots that fill it get a fake "sent" response
    and nothing is sent;
  - a same-origin check, which refuses posts from other websites;
  - a rate limit: 3 messages per 10 minutes and 10 per 24 hours per
    connection, plus 100 per 24 hours for the whole site;
  - strict validation: a line feed in the name becomes a space, any other
    control character (including a carriage return) is rejected, and an email
    with any whitespace is rejected, which prevents header injection.
- Rate-limit records hold only a **keyed hash** (HMAC-SHA256 with a random
  secret in `salt.key`) of the IP address and the times of successful sends.
  Every submission first deletes records older than 24 hours, so a record
  outlives 24 hours only until the next submission. IP addresses are never
  written to the email, the records or the logs.
- Errors are never shown to visitors. PHP warnings are switched off in the
  script itself, and the `X-Powered-By` header (PHP version) is removed. The
  server error log gets a short technical line without personal data.
- Adding a phone number later: set `SITE.contact.phone` in
  `src/data/site.ts`. It then appears on the contact page and in the footer.
  An optional phone *field* in the form needs a small change described at
  the top of `ContactForm.astro`.

## 2. Manual configuration on home.pl

Do these in the home.pl panel before the form is used for real:

1. **Mailbox.** Make sure `kontakt@drukujswiat.pl` exists. It is both the
   recipient and the sender of the notifications. home.pl may refuse or
   downgrade mail sent from an address that is not a mailbox on the account.
2. **PHP version.** PHP 8.4 is set (see "Hosting details"). The code needs
   PHP 8.0 at minimum.
3. **Sending mail from PHP.** Check that `mail()` is not disabled on the
   server and whether the plan has an hourly sending limit; the live test
   (§3) confirms it.
4. **Email authentication (DNS).** SPF, DKIM and DMARC are configured (see
   "Hosting details"). The live test checks that they pass.
5. **Rate-limit storage – REQUIRED before enabling the form (manual hosting
   configuration).**
   - Create a folder **outside** the public web root (the folder the domain
     points to), writable by PHP.
   - Enter its **absolute** path as `storage_dir` in the **server copy** of
     `api/kontakt-config.php`. The panel or the FTP client shows the full
     path; no path is set in the repository, because it depends on the
     account.
   - Never use a folder inside the web root: it holds `salt.key` (the secret
     used to hash IP addresses) and the hashed records, which must not be
     downloadable.
   - The shipped value `null` (system temporary folder) is only a fallback:
     on shared hosting it may be cleared or shared, and if no folder is
     writable the form runs without any rate limit (with a warning in the
     log).
6. **Upload.** Upload the whole contents of `dist/`, including the `api/`
   folder. The `.php` files must be executed by the server, not downloaded:
   opening `https://<domain>/api/kontakt.php` in a browser should show
   `{"ok":false,"result":"method_not_allowed"}`.
7. **Proxy check.** If the hosting puts a proxy or CDN in front of the site,
   every visitor could appear to come from the same IP address. The rate
   limit would then block everyone together. A short test after upload shows
   this (see §3).

## 3. Test on the server (required before relying on the form)

The form ships **switched off**: `'enabled' => false` in
`api/kontakt-config.php`. In that state the endpoint answers `503 disabled`
and the page tells visitors that the form is not active yet and that the
message was not sent, with a link to the e-mail address; the typed text stays
in the form so it can be copied (without JavaScript: redirect to
`/kontakt/#formularz-nieaktywny`, same message). For the
test below, set it to `true` on the server, and set it back to `false` afterwards
until the privacy information (§4) is published.

Local tests replace `mail()` with a recorder. They prove what would be
handed to the mail server, **not that home.pl delivers it**.

### Deployment and test checklist

Before the test (home.pl panel and FTP):

- [ ] Mailbox `kontakt@drukujswiat.pl` exists and receives mail (send it a
      message from another account first).
- [ ] PHP 8.1+ (8.2/8.3 recommended) is set for the domain's folder.
- [ ] SPF covers home.pl's servers; DKIM is on; a DMARC record exists.
- [ ] **Required:** `storage_dir` in the server copy of
      `api/kontakt-config.php` is the absolute path of a writable folder
      outside the web root (§2.5). Do not enable the form without it.
- [ ] The server copy of `api/kontakt-config.php` is the one you edited –
      a later upload of `dist/` overwrites it with `'enabled' => false`.
- [ ] `https://drukujswiat.pl/api/kontakt.php` in a browser shows
      `{"ok":false,"result":"method_not_allowed"}`;
      `/api/kontakt-config.php`, `/api/kontakt-lib.php` and `/api/` show an
      empty 404 page.

Test with `'enabled' => true` (then set it back until launch):

1. Send a message through `/kontakt/`. Check the inbox **and the spam folder**
   of `kontakt@drukujswiat.pl`.
2. Check that the Polish characters, the line breaks and the sender's name
   are correct, and that the time in the message is Polish time.
3. Press "Reply" and confirm it addresses the visitor's email.
4. Send four messages in a row. The fourth should show the "too many
   messages" notice. Test from a second connection (e.g. a phone on mobile
   data) that it is not blocked too (see §2.7).
5. Try once with JavaScript turned off: the page should come back with the
   "sent" message.
6. Fill in nothing and send: the fields are marked, nothing arrives.
7. Check the PHP error log in the panel for `[kontakt]` lines.
8. Look into `storage_dir`: it holds `salt.key` and `rl-*.json` files with
   hashes and times only, no IP addresses.
9. Send a message, then look for a bounce or "undeliverable" mail in the
   mailbox (see §6, "Delivery").
10. If `mail()` turns out unreliable, the alternative is sending through the
    mailbox over SMTP. That needs a mail library (a new dependency) and the
    mailbox password stored on the server, so it needs your approval first.
11. Set `'enabled' => false` again, unless this is the launch.

## 4. Privacy information (GDPR / RODO)

The form collects a name, an email address and the message content; the
email also carries the sending time; the server keeps a keyed hash of the IP
address for 24 hours for spam protection (§1). Under GDPR art. 13 visitors
must be informed **when the data is collected**.

**Done:**

- Full policy **draft** at `/polityka-prywatnosci/`
  (`src/pages/polityka-prywatnosci.astro`), built from the confirmed facts:
  controller Daniel Śmigielski, a natural person running unregistered
  activity under the DrukujŚwiat brand; contact `kontakt@drukujswiat.pl`;
  the form fields; up to 12 months' retention of ordinary enquiries; site
  and mailbox hosted by home.pl, the mailbox used through home.pl webmail
  with no forwarding to another provider; no cookies, analytics or
  third-party content. No other email provider is named as a processor. The controller's
  name is shown on that page only.
- It is published on staging, so the links in the footer and under the form
  are live.
- A short notice under the form (`CONTACT_FORM.privacyNotice` in
  `src/data/contact.ts`) states only the purpose and links to the policy.

**Still open** – each is a visible `[do uzupełnienia: …]` marker on the page,
and a production build stops while any is left:

1. Effective date of the policy.
2. Postal address for correspondence – give one, or decide the email is
   enough (GDPR asks for contact details; an address is not mandatory).
3. Confirm that no data protection officer (IOD) is appointed.
4. Legal bases – the draft proposes art. 6(1)(b) for enquiries, quotes and
   orders, 6(1)(c) for legal obligations such as tax, and 6(1)(f) for other
   correspondence, spam protection and claims. **Proposal only**, to be
   confirmed by you or an advisor.
5. Retention for orders, accounting and claims (the periods that the
   applicable rules set, e.g. tax records and the limitation period of
   claims).
6. Retention of home.pl's server access logs (ask home.pl or check the
   hosting contract and its data processing agreement).
7. home.pl's data processing agreement (umowa powierzenia) and its list of
   subprocessors – to be checked.
8. Whether home.pl or its subprocessors transfer data outside the EEA, and on
   what basis. The policy deliberately does not say "no transfers" until 7 is
   checked.
9. Final list of rights, once the legal bases are fixed (portability and
   objection depend on them).

Remove each marker by writing the final text in its place. A data protection
specialist's review is recommended before launch; nothing in the draft is
legal advice.

No consent checkbox is used: consent is not the proposed legal basis, and a
checkbox would not replace the information obligation.

## 5. Running the tests

The endpoint test starts PHP's built-in server with
`DRUKUJSWIAT_CONTACT_ENABLED=1`. That environment variable switches the form
on **only** under the built-in development server (`php -S`); on Apache and
every other SAPI it is ignored, so only `'enabled' => true` in
`kontakt-config.php` can switch the form on (tested in
`tests/php/kontakt-lib.test.php`).

```bash
npm test            # validation rules, SEO checks (Node)
npm run build       # type check, build, SEO check
npm run test:php    # PHP unit tests + endpoint test on dist/ (needs PHP 8 CLI)
```

## 6. Security and reliability review

Reviewed in `public/api/kontakt.php` and `kontakt-lib.php`; covered by
`tests/php/` unless noted.

| Area | Implementation | Assessment |
|---|---|---|
| Validation | Server-side again: required fields, max lengths (name 100, email 254, message 5000), valid UTF-8, no control characters; line breaks in the name become spaces, the email may contain none | Good. Same cases as the browser (`tests/fixtures/contact-validation-cases.json`). |
| Output / sanitising | Plain-text email only; nothing is echoed into HTML; subject and From are RFC 2047 encoded (ASCII, no line breaks) | Good. |
| Header injection | The visitor's email is the only raw header value (`Reply-To`); it must pass strict validation that rejects whitespace, line breaks, `,;<>"\` | Good. Tested with injection attempts. |
| CSRF | No cookies or sessions, so there is no logged-in state to abuse. Posts whose `Origin` names another site are refused (403). Posts without `Origin` (very old browsers, scripts) are allowed | Adequate. A token would need a cookie or session and would add no protection here; scripts can post anyway, which the rate limit covers. |
| Bots / spam | Honeypot field (bots get a fake "sent"); rate limits per IP and site-wide | Adequate for a small site. No CAPTCHA – it would add a third-party service and cookies. If spam gets through, add a CAPTCHA only with your approval. |
| Rate limiting | 3 per 10 min and 10 per 24 h per IP, 100 per 24 h site-wide; only successful sends count | Good. Trade-off: a flood from many addresses can use up the site-wide 100 and block the form for the day – visitors then see the message with the email address. |
| Data stored | Keyed hash of `REMOTE_ADDR` + send times; deleted once older than 24 h on the next submission | Good. Behind a proxy/CDN all visitors share one IP (§2.7). |
| Errors and logs | `display_errors` off; `X-Powered-By` removed; `error_log` gets `[kontakt]` lines without personal data: `mail()` false, unwritable storage, unexpected exception class and line | Good. Where the log lives depends on the home.pl PHP settings. |
| Delivery | PHP `mail()` with the envelope sender `-f kontakt@drukujswiat.pl` | See below. |
| Direct access | `kontakt-config.php` and `kontakt-lib.php` answer an empty 404 when opened directly; `api/index.php` answers 404 so `/api/` lists nothing | Good. |
| Compatibility | PHP 8.0+, no extensions beyond the standard build (`mbstring` used when present), no Composer, no database | Fits home.pl shared hosting. Syntax-checked on PHP 8.3; no PHP 8.4 deprecations found; PHP 8.4 itself is confirmed by the live test. |
| Enable switch | Only `'enabled' => true` in `kontakt-config.php` turns the form on. The test-only `DRUKUJSWIAT_CONTACT_ENABLED=1` variable works only under `php -S`, never on Apache | Good – e.g. a `SetEnv` line in `.htaccess` cannot bypass `'enabled' => false`. |

**Delivery.** `mail()` returning `true` means the message was handed to the
server's mail system, **not that it reached the mailbox**. The visitor then
sees "sent". A later failure (rejected by the recipient server, spam filter)
is not visible to the website. What helps:

- the mailbox is the sender and the recipient, so a bounce comes back to
  `kontakt@drukujswiat.pl` thanks to the envelope sender – check for one
  during the test;
- `mail()` returning `false` is shown to the visitor as an error with the
  email address, and logged;
- SPF/DKIM/DMARC (§2.4) reduce the spam-folder risk;
- SMTP with the mailbox login would report more failures at send time, but
  needs a library and a stored password (your approval needed).

So success is reliably distinguished from a failed hand-over, but **not**
from a later delivery failure. The server test (§3) is the only proof.

