# Deployment on home.pl – checklist

Status: **prepared, not deployed.** Nothing in this document has been done on
the server, and the hosting account has not been accessed. The items below are
what to check and set in the home.pl panel. Exact menu names may differ from
the ones used here.

The site is plain static files (HTML, CSS, JS, images) plus one PHP endpoint
for the contact form. No Node.js, database or build step runs on the server.

## 1. Requirements on the server

| Item | Requirement | Notes |
|---|---|---|
| PHP version | **8.0 minimum**, 8.2 or 8.3 recommended | Only the contact endpoint uses PHP. Set the version for the folder the domain points to. |
| PHP `mail()` | must be allowed | Used to send the enquiry. Check the plan's hourly sending limit. |
| PHP extensions | `json`, `pcre`, `hash`, `random` (all part of standard PHP 8) | `mbstring` is used if present, with a built-in fallback. No other extensions, no Composer. |
| Writable folder | recommended, outside the web folder | For rate-limit records (see §3). |
| Apache `.htaccess` | `ErrorDocument` allowed | Only for the custom 404 page (see §6). The site works without it. |
| HTTPS | certificate for the domain | home.pl offers free certificates in the panel. |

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
   - `api/kontakt.php`, `api/kontakt-lib.php`, `api/kontakt-config.php`;
   - `.htaccess`, `404.html`, `robots.txt`;
   - `favicon.ico`, `favicon.svg`, `favicon-32x32.png`,
     `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`,
     `site.webmanifest`;
   - the `_astro/` folder (styles, scripts and optimised images).
5. Use SFTP or FTPS if the panel offers it, rather than plain FTP.
6. **On later updates**, do not overwrite the server's `api/kontakt-config.php`
   once it has been edited there (see §3), or edit it locally first. Old files
   in `_astro/` can be deleted, because the file names change with every build.

## 3. Contact form configuration on the server

The only file to edit on the server is `api/kontakt-config.php`:

| Setting | Value at upload | What to do |
|---|---|---|
| `enabled` | `false` | Leave `false` until the privacy information is published. Set it to `true` only for the test in §5, then back to `false`. |
| `recipient` | `kontakt@drukujswiat.pl` | Keep. |
| `from_email` | `kontakt@drukujswiat.pl` | Must be a mailbox on the same home.pl account. |
| `envelope_sender` | `true` | Set to `false` only if the server rejects mail with it. |
| `storage_dir` | `null` | Create a folder outside the web folder, e.g. `drukujswiat-data/kontakt`, and enter its **absolute** path (the panel or the FTP client shows the full path). |

While `enabled` is `false`, the form is visible but does not send anything.
Visitors see a message telling them to write to `kontakt@drukujswiat.pl`
directly. More details are in `docs/contact-form.md`.

## 4. Mail delivery and DNS

1. **Mailbox.** Create `kontakt@drukujswiat.pl` in the panel if it does not
   exist yet. Check that you can receive mail in it.
2. **SPF.** In the domain's DNS there should be one TXT record starting with
   `v=spf1` that includes home.pl's servers. When the domain uses home.pl's
   DNS, the panel usually sets this automatically; check it, don't assume it.
   There must be only one SPF record.
3. **DKIM.** Turn on DKIM signing for `drukujswiat.pl` if the panel offers it.
4. **DMARC (recommended).** Start with a monitoring record, for example
   `_dmarc` TXT `v=DMARC1; p=none; rua=mailto:kontakt@drukujswiat.pl`. Tighten
   it later.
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
3. **Config is hidden.** Open `https://<domain>/api/kontakt-config.php`. It
   must show an empty "not found" page, never the settings.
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

## 6. The 404 page and `.htaccess`

- The build produces `404.html`. Apache does not use it on its own.
- `.htaccess` contains one active line, `ErrorDocument 404 /404.html`, which
  makes the server show that page for missing addresses with the correct
  `404` status.
- **Is `.htaccess` required?** No. Without it the site works and the server
  shows its default error page instead. If the site answers *500 Internal
  Server Error* right after the upload, delete `.htaccess` on the server and
  report it.
- **HTTPS redirect.** Prefer the panel's "force HTTPS / SSL" switch. Only if
  there is none, uncomment the three `Rewrite` lines in `.htaccess`, after
  checking that `https://` works.
- Addresses end with a slash (`/kontakt/`). Apache serves `kontakt/index.html`
  for them by default, so no rewrite rules are needed.

## 7. Not included (on purpose)

- No caching or compression rules: home.pl's defaults apply. They can be added
  later after checking which modules the server has.
- No redirects from an old site: none were provided. If an old site existed on
  this domain, list its addresses so redirects can be prepared.
