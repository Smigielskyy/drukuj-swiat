# Final launch checklist

Branch: `claude/quirky-fermi-8i69y9`. Status: **staging – not ready for production.** The launch waits for the
open points of the privacy policy draft (section 2) and the hosting tasks
and the email delivery test (section 3). The site is not deployed or indexed, and the contact
form is switched off.

Related documents:
- `docs/deployment-home-pl.md`: hosting setup and tests;
- `docs/contact-form.md`: the form and the privacy information it needs;
- `docs/visual-assets.md`: image sizes and how to replace them;
- `LOCAL-TESTING.md`: running the project on Windows.

## 1. Completed

**Pages and content**
- [x] The eleven built pages:
  - Home, Usługi (`/druk-scienny/`), Dla firm, Dla domu;
  - Realizacje (list and project pages), O nas, Obszar działania, Kontakt, 404;
  - Polityka prywatności – **draft** with its open points marked.
- [x] Portfolio with the 18 original photographs, unchanged and checked by
  checksum in the tests.
- [x] Copy review:
  - spelling and consistent terminology;
  - CTAs unified to "Poproś o wycenę" / "Kontakt";
  - the wording consistently says that customers supply their own graphic;
  - no prices, timings, durability, guarantees or certifications are claimed;
  - no duplicate sentences.

**SEO and indexing**
- [x] SEO basics on every page:
  - unique titles and descriptions; canonicals; Open Graph and Twitter metadata;
  - one H1 per page; breadcrumbs with BreadcrumbList data;
  - WebSite data only (no Organization or LocalBusiness, as agreed).
- [x] Indexing lock:
  - every page is `noindex, nofollow`;
  - `robots.txt` has `Disallow: /`;
  - no sitemap is generated;
  - a production build is refused while `LAUNCH_APPROVED` is `false`.

**Browser icons**
- [x] Favicon set made from the CMYK squares:
  - files: `favicon.ico`, `favicon.svg`, 32 px PNG, Apple 180 px, 192 and 512 px icons, web manifest;
  - `theme-color` is set;
  - regenerate them with `npm run icons`.

**Contact form**
- [x] Contact form, browser side and PHP endpoint:
  - validation, honeypot, same-origin check, rate limit;
  - works with and without JavaScript.
- [x] The form is switched off on the server.
  - Visitors get a clear "not active yet, write to kontakt@drukujswiat.pl" message.
  - The typed text stays in the form so it can be copied.
- [x] Privacy policy draft at `/polityka-prywatnosci/` from the confirmed
  facts (controller, email, form fields, 12-month retention of enquiries):
  - the controller's name appears on that page only; 14px body text;
  - linked from the footer and from a short notice under the form;
  - every open point is a visible `[do uzupełnienia: …]` marker, and a
    production build stops while any is left.
- [x] Contact endpoint reviewed (validation, header injection, CSRF, spam,
  rate limit, logs, delivery): `docs/contact-form.md` §6. Hashed IP records
  are now deleted on the next submission once 24 hours old (tested).

**Images**
- [x] Image slots:
  - all ten illustrative slots have one file and one alt text each (`src/data/concepts.ts`);
  - fixed frame ratios;
  - no labelled placeholders: two slots temporarily show other concept images
    (stand-ins), with no picture repeated on a page;
  - AI visualisations and downloaded photos have separate, accurate captions;
  - a missing file or broken image reference fails the build.

**Hosting preparation**
- [x] `.htaccess`: custom 404 page, security headers and browser caching
  (both only if the server has the module), optional HTTPS and www redirects;
  tested on Apache 2.4 with the modules on and off.
- [x] `api/index.php`: `/api/` answers 404 instead of listing the PHP files.
- [x] home.pl deployment guide.

**Checks**
- [x] Audit of all pages at 320–1920 px:
  - no horizontal overflow, no layout shift, no axe accessibility violations,
    no console errors;
  - keyboard: skip link, menu (Escape returns focus), FAQ, form errors.
- [x] Every link and asset reference in the build resolves (1,370 references
  checked), and the build fails on a missing asset.
- [x] Performance: 0.1–0.9 MB per page, about 5 KB of JavaScript in total; the
  largest image on every page loads first (eager, high priority).
- [x] No third-party requests, cookies or browser storage.

## 2. Waiting for your input

**Privacy policy – blocks the launch.** The draft is built; an approved
production build stops until these markers on `/polityka-prywatnosci/` are
replaced with final text (details in `docs/contact-form.md` §4). A policy is
needed even with the form off: the hosting logs visitors' IP addresses.
Ideally have the final text checked by a person qualified in data protection.

1. Effective date.
2. Postal address – publish one, or decide the email is enough.
3. Confirm no data protection officer (IOD) is appointed.
4. Legal bases – confirm or correct the proposal in the draft (art. 6(1)(b),
   (c), (f)).
5. Retention for orders, accounting and claims.
6. Retention of home.pl's server access logs.
7. home.pl's data processing agreement and list of subprocessors (the
   mailbox is confirmed as hosted by home.pl, used through webmail, with no
   forwarding).
8. Whether home.pl or its subprocessors transfer data outside the EEA.
9. Final list of rights (depends on 4).

Also confirm the short notice under the form (`src/data/contact.ts`) and that
there will be no cookies or analytics at launch.

**Content decisions.** The site works without these, but they would remove
open questions from visitors:

10. Whether to say on `/o-nas/` who runs the activity: a name or a photo.
   Only with your consent; nothing is invented.
11. Jobs outside Mazowsze: the site does not mention them at all.
12. Site visits and travel costs: currently not described.
13. Typical turnaround and durability, if you want to state them. Only
    confirmed facts.
14. Prices, if you ever want a "from X zł/m²" figure. See
    `docs/seo-strategy.md` §4.3.
15. A phone number, if you want one: `SITE.contact.phone` in
    `src/data/site.ts`.
16. Confirm the production domain `https://drukujswiat.pl` (without `www`).
    The canonical links, Open Graph URLs and the sitemap use it.

**Image licences.** Not verified (see `docs/visual-assets.md`, "Licences"):

17. For `sypialnia2.jpg`, `mural2.jpg` and `firma2.jpg`: the source and
    licence (commercial use on a website).
18. For the two photos: whether showing the restaurant's mural (`mural2.jpg`)
    and another company's slogans and logos (`firma2.jpg`) is acceptable. If
    not, those two slots return to stand-ins with a one-line change each.
19. Whether to delete `incoming-images/` from the repository once decided.
    It is not part of the built site.

## 3. Hosting tasks (home.pl)

Follow `docs/deployment-home-pl.md`:

- [x] PHP 8.4 set (home.pl Business, Apache). `mail()` delivery: confirmed only by the live email test below.
- [x] Mailbox `kontakt@drukujswiat.pl` exists at home.pl (server `serwer2509515.home.pl`).
- [x] SPF, DKIM and DMARC `p=none` configured (passing results: checked in the email test).
- [ ] **Required before enabling the form:** folder for rate-limit records
  created outside the public web root, and its absolute path entered as
  `storage_dir` in the server copy of `api/kontakt-config.php`.
- [ ] HTTPS certificate active for `drukujswiat.pl` and `www.drukujswiat.pl`;
  "force HTTPS" turned on in the panel.
- [ ] `www.drukujswiat.pl` redirects to `https://drukujswiat.pl/`.
- [ ] After HTTPS works for both: optionally enable HSTS in `.htaccess`.
- [ ] Staging upload done, including the hidden `.htaccess`, and checked
  (§5 of the guide):
  - pages; PHP answers; config, lib and `/api/` hidden; 404; redirects;
  - email test; rate limit from two connections.
- [ ] `'enabled'` set back to `false` after the email test.

## 4. Image replacement tasks

See `docs/visual-assets.md` §2 for the sizes and §6 for the steps. For each
image:

1. Put the file in `src/assets/images/concepts/` under the slot's file name.
2. In `src/data/concepts.ts`, point the slot at it (stand-ins: import it, set
   `src`, delete `needed`), update `alt`, and `position` if needed.
3. Set `status: 'final'`, or `'preview'` if it is below the recommended size.
4. Run `npm run check:image -- <slot> <file>` (see §6 there) and `npm run build`.

| Slot | File | Status now |
|---|---|---|
| Home hero | `hero-concept.jpg` (final 3840 × 2400) | preview (1586 × 992) |
| Home hero, phones (optional) | `hero-concept-mobile.jpg` (1600 × 2000) | not supplied |
| Home / service / business | `business-concept.jpg` | preview (1344 × 768) |
| `/dla-firm/` identity section | `business-identity-photo.jpg` | preview, photo (1280 × 1600); licence to confirm |
| Home / service / residential | `home-concept.jpg` | final (2000 × 2500); licence to confirm |
| `/druk-scienny/` hero | `service-hero-concept.jpg` | stand-in (wall being printed or just printed, 3:2) |
| `/druk-scienny/` detail | `service-detail-concept.jpg` | stand-in (print around a door, window or switch, 4:5) |
| `/dla-firm/` hero | `business-hero-concept.jpg` | preview (1344 × 768) |
| `/dla-firm/` venues | `business-venue-photo.jpg` | final, photo (2100 × 2625); licence to confirm |
| `/dla-domu/` hero | `home-hero-concept.jpg` | preview (1376 × 768) |
| `/dla-domu/` children's rooms | `home-kids-concept.jpg` | preview (896 × 1152) |

These are illustrative images only (AI visualisations and two downloaded
photos); they are never used in the portfolio.
New portfolio projects are added as described in `docs/image-guidelines.md`.

## 5. Exact steps before launch

Do them in this order, on this branch or a copy of it, after sections 2–4.

1. **Privacy.**
   1. Replace every `<Placeholder …>` in
      `src/pages/polityka-prywatnosci.astro` with the final text, and review
      the proposed legal bases.
   2. Confirm or edit `CONTACT_FORM.privacyNotice` in `src/data/contact.ts`.
2. **Images (recommended, not enforced).** Ideally every slot in
   `src/data/concepts.ts` is `'final'`. The build accepts `'preview'` and
   `'stand-in'` (and lists them), but previews are below the recommended size
   and stand-ins repeat images across pages.
3. **Local checks:**

   ```bash
   npm test
   ```

   ```bash
   npm run test:php
   ```

   ```bash
   npm run build
   ```

4. **Launch approval.** Change `LAUNCH_APPROVED` to `true` in
   `src/config/indexing.ts`. Commit it as a separate, reviewed change.
5. **Production build:**

   ```bash
   SITE_INDEXING=production npm run build
   ```

   On Windows PowerShell:

   ```powershell
   $env:SITE_INDEXING="production"; npm run build; Remove-Item Env:SITE_INDEXING
   ```

   The build stops if the privacy notice is missing, a
   `[do uzupełnienia]` marker is left on any page, or if any image file or image reference is broken.
6. **Check `dist/`:**
   - pages contain `<meta name="robots" content="index, follow, …">`;
   - `robots.txt` has `Allow: /` and the sitemap line;
   - `sitemap-index.xml` exists.
7. **Upload.** Upload the contents of `dist/` to home.pl (guide §2), hidden
   `.htaccess` included. Do not overwrite the server's edited
   `api/kontakt-config.php`.
8. **Check live** (guide §5): every page, HTTPS and www redirects, 404,
   `view-source:` shows `index, follow`, `https://drukujswiat.pl/robots.txt`
   shows `Allow: /` and the sitemap.
9. **Switch the form on.** Set `'enabled' => true` in `api/kontakt-config.php`
   on the server. Send one real test message.
10. **After launch.**
   - Add the domain to Google Search Console and submit
     `https://drukujswiat.pl/sitemap-index.xml`.
   - Check the pages in a share preview, for example by pasting a link in a
     messenger.

Later builds for a staging copy use plain `npm run build`, which always
produces a noindex site.
