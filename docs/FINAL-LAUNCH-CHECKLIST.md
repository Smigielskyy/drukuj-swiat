# Final launch checklist

Branch: `claude/quirky-fermi-8i69y9`. Status: **staging, ready except for the
items in sections 2–4.** The site is not deployed or indexed, and the contact
form is switched off.

Related documents:
- `docs/deployment-home-pl.md`: hosting setup and tests;
- `docs/contact-form.md`: the form and the privacy information it needs;
- `docs/visual-assets.md`: image sizes and how to replace them;
- `LOCAL-TESTING.md`: running the project on Windows.

## 1. Completed

**Pages and content**
- [x] The ten built pages:
  - Home, Usługi (`/druk-scienny/`), Dla firm, Dla domu;
  - Realizacje (list and project pages), O nas, Obszar działania, Kontakt, 404.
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
- [x] Missing privacy information:
  - nothing is shown under the form until it is supplied (the form is off);
  - a production build stops until it is filled in.

**Images**
- [x] Image slots:
  - all nine concept images have one file and one alt text each (`src/data/concepts.ts`);
  - fixed frame ratios;
  - no labelled placeholders: four slots temporarily show other concept images
    (stand-ins), with no picture repeated on a page;
  - a missing file or broken image reference fails the build.

**Hosting preparation**
- [x] `.htaccess`, containing only the custom 404 page.
- [x] home.pl deployment guide.

**Checks**
- [x] Audit of all pages at 320–1920 px:
  - no horizontal overflow, no layout shift, no axe accessibility violations,
    no console errors;
  - keyboard: skip link, menu (Escape returns focus), FAQ, form errors.
- [x] Every link and asset reference in the build resolves (1,382 references
  checked).

## 2. Waiting for your input

**Privacy and the contact form.** This blocks the form; the site itself can
launch without the form. See `docs/contact-form.md` §4. Each item needs your
decision, ideally checked by a person qualified in data protection:

1. Data controller: your name and the contact details to publish (email
   only, or also a postal address).
2. Purposes and legal basis of processing enquiries.
3. How long enquiries and correspondence are kept.
4. Recipients: home.pl, and any forwarding of the mailbox to another provider.
5. The wording of the rights section and the UODO complaint.
6. The short notice under the form: two or three sentences.
7. The full privacy policy text for `/polityka-prywatnosci/`. This page does
   not exist yet; it will be built from your text.

**Content decisions.** The site works without these, but they would remove
open questions from visitors:

8. Whether to say on `/o-nas/` who runs the activity: a name or a photo.
   Only with your consent; nothing is invented.
9. Jobs outside Mazowsze: the site does not mention them at all.
10. Site visits and travel costs: currently not described.
11. Typical turnaround and durability, if you want to state them. Only
    confirmed facts.
12. Prices, if you ever want a "from X zł/m²" figure. See
    `docs/seo-strategy.md` §4.3.
13. A phone number, if you want one: `SITE.contact.phone` in
    `src/data/site.ts`.
14. Confirm the production domain `https://drukujswiat.pl`. The canonical
    links and `robots.txt` use it.

**Image licences.** Not verified (see `docs/visual-assets.md`, "Licences"):

15. For `sypialnia2.jpg`, `mural2.jpg` and `firma2.jpg`: the source and
    licence (commercial use on a website).
16. For the two photos: whether showing the restaurant's mural (`mural2.jpg`)
    and another company's slogans and logos (`firma2.jpg`) is acceptable. If
    not, those two slots return to stand-ins with a one-line change each.
17. Whether to delete `incoming-images/` from the repository once decided.
    It is not part of the built site.

## 3. Hosting tasks (home.pl)

Follow `docs/deployment-home-pl.md`:

- [ ] PHP 8.2 or 8.3 set for the domain folder; `mail()` allowed.
- [ ] Mailbox `kontakt@drukujswiat.pl` exists.
- [ ] SPF checked, DKIM turned on, DMARC `p=none` added.
- [ ] Folder for rate-limit records created outside the web folder, and its
  path entered as `storage_dir`.
- [ ] HTTPS certificate active; "force HTTPS" turned on in the panel.
- [ ] Staging upload done, including the hidden `.htaccess`, and checked
  (§5 of the guide):
  - pages; PHP answers; config hidden; 404;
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

These are concept visualisations only; they are never used in the portfolio.
New portfolio projects are added as described in `docs/image-guidelines.md`.

## 5. Exact steps before launch

Do them in this order, on this branch or a copy of it, after sections 2–4.

1. **Privacy.**
   1. Add the `/polityka-prywatnosci/` page with your text.
   2. Remove it from `UNPUBLISHED` in `src/data/pages.ts`.
   3. Set `CONTACT_FORM.privacyNotice` in `src/data/contact.ts`.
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

   The build stops if the privacy notice or the privacy page is still
   missing, or if any image file or image reference is broken.
6. **Check `dist/`:**
   - pages contain `<meta name="robots" content="index, follow, …">`;
   - `robots.txt` has `Allow: /` and the sitemap line;
   - `sitemap-index.xml` exists.
7. **Upload.** Upload `dist/` to home.pl (guide §2). Keep the server's edited
   `api/kontakt-config.php`.
8. **Switch the form on.** Set `'enabled' => true` in `api/kontakt-config.php`
   on the server. Send one real test message.
9. **After launch.**
   - Add the domain to Google Search Console and submit
     `https://drukujswiat.pl/sitemap-index.xml`.
   - Check the pages in a share preview, for example by pasting a link in a
     messenger.

Later builds for a staging copy use plain `npm run build`, which always
produces a noindex site.
