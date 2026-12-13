# Contact page and form – setup and open items

Status: built and tested locally. **Not yet tested on home.pl: email delivery
has not been verified.** The form must not go live before the privacy
information in §4 is supplied; a production build enforces this.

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
  - strict validation, including rejecting line breaks in the name and
    email, which prevents header injection.
- Rate-limit records hold only a **salted hash** of the IP address and the
  times of successful sends, and are deleted after 24 hours. IP addresses are
  never written to the email, the records or the logs.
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
2. **PHP version.** Set PHP 8.1 or newer (8.2 or 8.3 recommended) for the
   folder the domain points to. The code needs PHP 8.0 at minimum.
3. **Sending mail from PHP.** Check that the hosting plan allows `mail()`, and
   whether it has an hourly sending limit.
4. **Email authentication (DNS).** Check that SPF includes home.pl's mail
   servers and turn on DKIM for `drukujswiat.pl` if the panel offers it. A
   DMARC record is recommended. Without these, notifications are more likely
   to land in spam.
5. **Rate-limit storage (recommended).** Create a folder **outside** the
   public web folder, for example `drukujswiat-data/kontakt` next to it.
   Enter its absolute path as `storage_dir` in `api/kontakt-config.php` on the
   server.
   - If left as `null`, the system temporary folder is used. That works, but
     on shared hosting it may be cleared at any time.
   - If no folder is writable, the form still works without the rate limit
     and logs a warning.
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
handed to the mail server, **not that home.pl delivers it**. After uploading:

1. Send a message through `/kontakt/`. Check the inbox **and the spam folder**
   of `kontakt@drukujswiat.pl`.
2. Check that the Polish characters, the line breaks and the sender's name
   are correct.
3. Press "Reply" and confirm it addresses the visitor's email.
4. Send four messages in a row. The fourth should show the "too many
   messages" notice. Test from a second connection (e.g. a phone on mobile
   data) that it is not blocked too (see §2.7).
5. Try once with JavaScript turned off.
6. Check the PHP error log in the panel for `[kontakt]` lines.
7. If `mail()` turns out unreliable, the alternative is sending through the
   mailbox over SMTP. That needs a mail library (a new dependency) and the
   mailbox password stored on the server, so it needs your approval first.

## 4. Information needed before publishing the form (GDPR / RODO)

The form collects a name, an email address and the message content; the
server also processes the IP address briefly (hashed, 24 h) for spam
protection. Under GDPR art. 13 visitors must be informed **when the data is
collected**. This needs facts only you can provide. Nothing below has been
assumed or filled in.

Needed from you, ideally checked by a person qualified in data protection:

1. **Data controller.** With unregistered activity the controller is you as
   a private person. The notice needs your **name** and **contact details**.
   Decide whether the email is enough or a postal address is also given.
2. **Purposes and legal basis.** Answering enquiries and preparing a quote
   (usually art. 6(1)(b), steps before a contract), and answering general
   questions and protecting the form from abuse (usually art. 6(1)(f),
   legitimate interest). To be confirmed by you or your advisor.
3. **Retention.** How long enquiries and email correspondence are kept,
   with and without an order following.
4. **Recipients.**
   - Hosting and email: home.pl.
   - Anyone else who receives the messages, e.g. if the mailbox forwards to
     another provider such as Gmail. That may also mean a transfer outside
     the EEA.
5. **Rights.** Access, rectification, erasure, restriction, objection,
   portability, and the complaint to the President of UODO. This is standard
   content, but the final wording is yours.
6. **Voluntary.** That providing the data is voluntary, but needed to reply.
7. **Other processing on the site.** No cookies or analytics are used today.
   The policy should say so, and must be updated if that changes.

What happens with it:

- A **short notice** goes under the form:
  - `CONTACT_FORM.privacyNotice` in `src/data/contact.ts`;
  - typically two or three sentences naming the controller and the purpose,
    linking to the full policy.
- The **full privacy policy** is published at `/polityka-prywatnosci/`
  (already in the page registry; the page file itself does not exist yet).
  The links under the form and in the footer appear automatically once the
  page is removed from `UNPUBLISHED` in `src/data/pages.ts`.
- Until both exist, the page shows a visible "[do uzupełnienia …]"
  placeholder, and an approved production build **stops with an error**.
- Then switch the endpoint on: `'enabled' => true` in `api/kontakt-config.php`.
- No consent checkbox is used: consent is not the legal basis here, and a
  checkbox would not replace the information obligation.

## 5. Running the tests

```bash
npm test            # validation rules, SEO checks (Node)
npm run build       # type check, build, SEO check
npm run test:php    # PHP unit tests + endpoint test on dist/ (needs PHP 8 CLI)
```
