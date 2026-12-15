# Deployment on home.pl – checklist

Status: **prepared, not deployed.** Nothing in this document has been done on
the server, and the hosting account has not been accessed. The items below are
what to check and set in the home.pl panel. Exact menu names may differ from
the ones used here.

The site is plain static files (HTML, CSS, JS, images) plus one PHP endpoint
for the contact form. No Node.js, database or build step runs on the server:
Node.js is needed only on the computer that builds `dist/`. (Checked: the
build output is only `.html`, `.css`, `.js`, images, icons, `robots.txt`,
`.htaccess` and the four PHP files in `api/`.)

## 1. Requirements on the server

Confirmed hosting: **home.pl Business (Apache), PHP 8.4**; mailbox
`kontakt@drukujswiat.pl` at home.pl, mail server `serwer2509515.home.pl`
(SMTP ports 587 STARTTLS and 465 SSL/TLS); SPF, DKIM and DMARC are configured
(details in `docs/contact-form.md`, "Hosting details"). The contact form sends
with PHP `mail()`; SMTP is only a fallback if the live test fails.

| Item | Requirement | Notes |
|---|---|---|
| PHP version | **8.0 minimum**; **8.4 is set** on this hosting | Only the contact endpoint uses PHP. Set the version for the folder the domain points to. |
| PHP `mail()` | must be allowed | Used to send the enquiry. Check the plan's hourly sending limit. |
| PHP settings | `mail` not in `disable_functions`; no sessions, cookies, `allow_url_fopen` or outbound connections needed | The endpoint is self-contained. |
| PHP extensions | `json`, `pcre`, `hash`, `random` (all part of standard PHP 8) | `mbstring` is used if present, with a built-in fallback. No other extensions, no Composer. |
| Writable folder | **required before enabling the form**, outside the web root | For rate-limit records (see §3). |
| Apache `.htaccess` | `ErrorDocument` allowed; `mod_headers` and `mod_expires` used if present | Custom 404 page, security headers, browser caching (see §6). The site works without it. |
| HTTPS | certificate for `drukujswiat.pl` **and** `www.drukujswiat.pl` | home.pl offers free certificates in the panel. |
| Main address | `https://drukujswiat.pl/` (without `www`) | All canonical links, Open Graph URLs and the sitemap use this address. `www.drukujswiat.pl` should redirect to it (see §6). |

## 2. Building and uploading

1. On your computer, in the project folder (see `LOCAL-TESTING.md`):

   ```bash
   npm ci
   ```

   ```bash
   npm run build
   ```

   For the public launch the build command is different; see
   `docs/FINAL-LAUNCH-CHECKLIST.md`, section 5.
2. The result is the `dist/` folder. Upload **its contents** (not the folder
   itself) to the folder the domain points to, usually `public_html` or a
   folder named after the domain.
3. Turn on **"show hidden files"** in the FTP client (FileZilla: *Server →
   Force showing hidden files*), otherwise `.htaccess` is not uploaded.
4. Upload everything, including:
   - `api/kontakt.php`, `api/kontakt-lib.php`, `api/kontakt-config.php`,
     `api/index.php` (stops the server listing the files in `/api/`);
   - `.htaccess`, `404.html`, `robots.txt`;
   - `favicon.ico`, `favicon.svg`, `favicon-32x32.png`,
     `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`,
     `site.webmanifest`;
   - the `_astro/` folder (styles, scripts and optimised images).
5. Use SFTP or FTPS if the panel offers it, rather than plain FTP.
6. Upload **only** the contents of `dist/`. Never upload the project folder
   itself, `node_modules/`, `src/` or `incoming-images/`.
7. Permissions: the FTP client's defaults are normally right (files `644`,
   folders `755`). No file needs to be writable except the rate-limit folder
   from §3.
8. **On later updates**, do not overwrite the server's `api/kontakt-config.php`
   once it has been edited there (see §3): the copy in `dist/` always has
   `'enabled' => false` and `storage_dir => null`, so uploading it would switch
   the form off. Skip that file, or make the same edits in
   `public/api/kontakt-config.php` before building. Old files in `_astro/` can
   be deleted, because the file names change with every build.

## 3. Contact form configuration on the server

The only file to edit on the server is `api/kontakt-config.php`:

| Setting | Value at upload | What to do |
|---|---|---|
| `enabled` | `false` | Leave `false` until the privacy information is published. Set it to `true` only for the test in §5, then back to `false`. |
| `recipient` | `kontakt@drukujswiat.pl` | Keep. |
| `from_email` | `kontakt@drukujswiat.pl` | Must be a mailbox on the same home.pl account. |
| `envelope_sender` | `true` | Set to `false` only if the server rejects mail with it. |
| `storage_dir` | `null` | **Required manual configuration before `enabled` is set to `true`.** Create a folder **outside the public web root**, writable by PHP (permissions `755`, or `775`/`777` only if PHP cannot write to it), and enter its **absolute** path (the panel or the FTP client shows the full path). No path is stored in the repository: it depends on the account. Never use a folder inside the web root – it holds the secret `salt.key`. |

While `enabled` is `false`, the form is visible but does not send anything.
Visitors see a message telling them to write to `kontakt@drukujswiat.pl`
directly. More details are in `docs/contact-form.md`.

## 4. Mail delivery and DNS

1. **Mailbox.** Create `kontakt@drukujswiat.pl` in the panel if it does not
   exist yet. Check that you can receive mail in it.
2. **SPF – configured:** `v=spf1 a mx ~all`. There must be only one SPF
   record. The live test shows whether it passes for mail sent by `mail()`
   and for replies from webmail.
3. **DKIM – configured:** `dkim._domainkey.drukujswiat.pl`.
4. **DMARC – configured:** `_dmarc.drukujswiat.pl`
   `v=DMARC1; p=none; rua=mailto:kontakt@drukujswiat.pl`. Tighten it later,
   once the reports show SPF and DKIM passing.
5. You can check the records with any public DNS lookup tool, or by sending a
   test email to an external mailbox and reading its headers
   (`spf=pass`, `dkim=pass`).

## 5. Tests after uploading

Do these yourself, in this order:

1. **Pages.** Open every page: `/`, `/druk-scienny/`, `/dla-firm/`,
   `/dla-domu/`, `/realizacje/` and each project, `/o-nas/`,
   `/obszar-dzialania/`, `/kontakt/`. Check the images and the menu on a phone.
2. **PHP runs.** Open `https://<domain>/api/kontakt.php` in a browser. It
   should show `{"ok":false,"result":"method_not_allowed"}`. If the browser
   downloads the file or shows PHP code, PHP is not enabled for the folder.
3. **Config is hidden.** Open `https://<domain>/api/kontakt-config.php` and
   `https://<domain>/api/kontakt-lib.php`: both must show an empty "not found"
   page, never the settings or code. `https://<domain>/api/` must answer
   "Not found", not a list of files.
4. **Form switched off.** Send the form. The "not active yet" message with
   the email address should appear.
5. **Email test.** Temporarily set `'enabled' => true` and:
   1. send one message; check the inbox **and the spam folder**;
   2. check that Polish characters, line breaks and the sender's name are
      correct;
   3. press "Reply"; it should address the visitor's email;
   4. try once with JavaScript turned off in the browser.
6. **Rate limit.** Send four messages in a row from the same connection. The
   fourth must show the "too many messages" notice. Then send one from a second
   connection (a phone on mobile data, not Wi-Fi). It must still go through.
   If it is blocked too, all visitors look like one address to the server;
   report this before relying on the form.
7. **Error log.** Check the PHP error log in the panel for `[kontakt]` lines.
8. Set `'enabled' => false` again until the launch steps say otherwise.
9. **404.** Open `https://<domain>/nie-ma-takiej-strony/`. The DrukujŚwiat
   404 page should appear (see §6).
10. **Indexing.** View the page source of any page. Before the launch it must
    contain `<meta name="robots" content="noindex, nofollow">`, and
    `/robots.txt` must contain `Disallow: /`.
11. **HTTPS and address.** `http://drukujswiat.pl/` must redirect to
    `https://drukujswiat.pl/`, and `https://www.drukujswiat.pl/` (and
    `http://www…`) to `https://drukujswiat.pl/`. The browser shows a padlock
    with no warning on every page.
12. **Headers (optional).** In the browser's developer tools (Network → a page
    → Response headers) you should see `X-Content-Type-Options: nosniff` and
    `Referrer-Policy`. If they are missing, the server lacks `mod_headers`; the
    site still works.

## 6. The 404 page and `.htaccess`

- The build produces `404.html`. Apache does not use it on its own.
- `.htaccess` (tested on Apache 2.4 with the modules switched on and off):
  - `ErrorDocument 404 /404.html` shows that page for missing addresses with
    the correct `404` status;
  - security headers (`nosniff`, `Referrer-Policy`, `X-Frame-Options`,
    `Permissions-Policy`), only if the server has `mod_headers`;
  - browser caching, only if the server has `mod_expires`: CSS and JavaScript
    for a year (their file names change with every build), images for a month
    or a week, HTML always revalidated so updates show at once.
- **HSTS** (`Strict-Transport-Security`) is prepared but commented out. Turn
  it on only after HTTPS works for both `drukujswiat.pl` and
  `www.drukujswiat.pl`: browsers then refuse plain HTTP for a year.
- **Is `.htaccess` required?** No. Without it the site works and the server
  shows its default error page instead. If the site answers *500 Internal
  Server Error* right after the upload, delete `.htaccess` on the server and
  report it.
- **HTTPS redirect.** Prefer the panel's "force HTTPS / SSL" switch. Only if
  there is none, uncomment the `Rewrite` lines for HTTPS in `.htaccess`, after
  checking that `https://` works.
- **www redirect.** Prefer the panel: point `www.drukujswiat.pl` at the same
  site with a redirect to `drukujswiat.pl`. Only if the panel cannot do it,
  uncomment the `www` lines in `.htaccess`.
- Addresses end with a slash (`/kontakt/`). Apache serves `kontakt/index.html`
  for them by default, so no rewrite rules are needed.

## 7. Not included (on purpose)

- No compression rules: home.pl normally compresses text files itself. Check
  for `content-encoding: gzip` or `br` in the response headers.
- No Content-Security-Policy: the pages use small inline scripts and styles,
  so a policy needs testing on the live server first.
- No redirects from an old site: none were provided. If an old site existed on
  this domain, list its addresses so redirects can be prepared.
