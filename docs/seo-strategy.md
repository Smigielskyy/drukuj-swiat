# DrukujŚwiat – SEO audit and organic growth strategy

Stage 3.5 · prepared December 2026 · status: **proposal, nothing implemented**

Scope: direct-to-wall printing for business and private customers in the
Mazowieckie Voivodeship, with Warsaw and its metropolitan area as the core
market. The site is in staging and **must stay `noindex` and blocked in
robots.txt** until launch.

---

## How to read this document

- **Verified** = checked in the repository, in the production build, or in an
  official source (Google documentation), with the source named.
- **Observed** = seen in public search results / competitor pages via web
  search snippets. Competitor sites could **not** be opened directly from this
  environment (network policy), so competitor findings are based on search
  result titles, URLs and snippets, not on full page reviews. They should be
  spot-checked in a browser before decisions are made on them.
- **Estimate** = qualitative judgement. **No search-volume, keyword-difficulty
  or ranking numbers appear in this document**, because no keyword tool with
  Polish data (Google Keyword Planner, Senuto, Ahrefs, Semrush) was available.
  Section 2.5 explains how to obtain real numbers.
- **[INFO NEEDED]** marks business information that only you can supply.
  Nothing has been invented to fill these gaps.

### Priority labels

- 🔴 **Critical** – blocks launch or would actively harm SEO/trust.
- 🟠 **Important** – needed in the first months for the site to compete.
- 🟢 **Long-term** – compounding growth once the basics work.

---

## 1. Current SEO audit (repository at commit `fa458f1`)

### 1.1 What is already in good shape (verified)

| Area | Finding |
|---|---|
| Rendering | Fully static Astro output (`output: 'static'`), clean HTML, no client-side rendering dependency – ideal for crawling. |
| URLs | Lowercase, short Polish slugs without diacritics (e.g. `/dla-firm/`), consistent trailing slash (`trailingSlash: 'always'`, `build.format: 'directory'`). |
| Language | `<html lang="pl">`, `og:locale` `pl_PL`; i18n prepared for a future `/en/` without changing Polish URLs. |
| Title/description | Central `SEO.astro`: unique `title` + `description` per page, template `"{title} \| DrukujŚwiat"`, homepage `"DrukujŚwiat – Druk bezpośrednio na ścianach"`. |
| Canonical | Absolute canonical from `site: 'https://drukujswiat.pl'`; omitted on `noindex` pages (404). |
| Staging protection | `INDEXABLE = false` (at audit time in `src/data/site.ts`, now in `src/config/indexing.ts`, see §6.2) → every page outputs `noindex, nofollow`; robots.txt = `Disallow: /`. Verified in `dist/index.html`. |
| Sitemap | `@astrojs/sitemap` produced `sitemap-index.xml` + `sitemap-0.xml` at audit time; style guide excluded; 404 not listed. Since §6.2 it is generated only in an approved production build. |
| Structured data | `WebSite` JSON-LD on the homepage; `BreadcrumbList` builder + `Breadcrumbs` component ready for inner pages. Deliberately **no** Organization/LocalBusiness with invented data. |
| Headings | Exactly one H1, no skipped levels (verified at 11 viewport widths in the Stage 3 review). |
| Images | `astro:assets` → AVIF/WebP/JPG, explicit width/height, lazy loading below the fold, `fetchpriority=high` on the hero. Every image has descriptive Polish alt text, and concept images are labelled as visualisations. |
| Performance | Local LCP about 40 ms, CLS 0 at all widths (after the font fixes), self-hosted fonts that are preloaded, very small JS. Field data (CrUX) will only exist after launch. |
| Accessibility | axe: 0 violations (WCAG 2.2 AA). This is good for users and indirectly supports SEO. |

### 1.2 Issues found

#### 🔴 Critical (before launch)

1. **The market's main term is missing from the site.** The homepage text
   contains *"druk ścienny"* **0 times** and *"Warszawa"* / *"Mazowsze"*
   **0 times** (counted in the built HTML). Every competitor observed uses
   *"Druk ścienny"* in page titles (see §3). The current copy says
   *"druk bezpośrednio na ścianach"* / *"na ścianie"*, which is good secondary
   wording but not the dominant phrase.
2. **The H1 text runs words together.** The eyebrow `<span>` and the headline are in
   the same `<h1>` with no whitespace between them, so the H1 text is
   `"Druk bezpośrednio na ścianachZamieniamy ściany w obrazy."`
   (verified in `dist/index.html`). Search engines and screen readers may read
   *"ścianachZamieniamy"* as one word. Fix it by adding a space or restructuring
   the H1 (see §4).
3. **No Open Graph image.** `og:image` is absent, so `twitter:card` falls back to
   `summary`. Shared links (Messenger, WhatsApp, LinkedIn, Facebook) will show
   no preview image.
4. **No favicon.** `Favicons.astro` correctly emits nothing until real files
   exist. Google shows the favicon next to every mobile result, so without one
   the result looks generic. It needs the real logo icon **[INFO NEEDED]**.
5. **Staging `Disallow: /` hides the `noindex`.** When robots.txt blocks
   crawling, Google can't read the `noindex` meta. A blocked URL that is linked
   from elsewhere can still appear in results as "Indexed, though blocked by
   robots.txt". This is acceptable while nothing links to the site, but:
   - if staging is ever uploaded to the **production domain**, protect it with
     **HTTP Basic Auth** (home.pl supports `.htaccess`/`.htpasswd`); that is the
     only reliable way to keep a staging site out of the index;
   - at launch, `robots.txt` and `INDEXABLE` must change **together**. Today they
     are two independent switches that can drift apart (see §6.2).
6. **No business identity yet.** Contact details are `null` placeholders and there
   is no `/kontakt/`, `/o-nas/` or privacy page. An enquiry site with no way to
   enquire cannot convert, and Google's quality guidelines reward clear
   "who is behind this" information **[INFO NEEDED]**.
7. **Broken internal links (expected in staging).** The homepage links to
   `/uslugi/`, `/dla-firm/`, `/dla-domu/`, `/realizacje/`, `/o-nas/`,
   `/kontakt/` and `/polityka-prywatnosci/`, and none of these exist yet. They must
   all exist, or be removed from the navigation, before launch.

#### 🟠 Important

8. **The homepage title has no location and no "druk ścienny".**
   Current: `DrukujŚwiat – Druk bezpośrednio na ścianach`.
9. **There is no hosting configuration (`.htaccess`) for home.pl.** It needs:
   - 301 redirects to one canonical host (`https://drukujswiat.pl/`), from
     `http://` and from `www.`;
   - `ErrorDocument 404 /404.html`, so missing pages return a real 404 status;
   - long cache headers for `/_astro/*` (hashed files) and compression.
10. **The concept images are AI visualisations.** That's fine on marketing pages
    (they're captioned), but they must **never** be used in `/realizacje/`,
    an image sitemap, OG images that imply a real project, or structured data.
11. **Generated image filenames** keep the source name (`hero-concept.*.avif`).
    For real project photos, use descriptive source filenames, e.g.
    `druk-scienny-logo-recepcja-warszawa.jpg`.
12. **There are no measurement or conversion signals yet.** Search Console isn't
    prepared, and there's no form-submission or phone-click measurement. Analytics
    is an external dependency, so its choice needs your approval.

#### 🟢 Long-term

13. The `sitemap` has no `lastmod` values. They are optional and only worth
    adding once content is updated regularly.
14. `hreflang` isn't needed until an English version exists. The i18n setup is
    ready for it.

---

## 2. Keyword research

### 2.1 Method and honesty note

- **Sources used:** Google search results and snippets viewed through web search,
  covering competitor page titles, URLs and service wording, and how
  equipment vendors and directories occupy the results.
- **Not available:** search volumes, keyword difficulty, CPC and rankings.
  **All volume/competition columns below are qualitative estimates** based on
  how many established sites visibly target each phrase. They are *not*
  measurements.
- **Before final page copy is written, verify the list in §2.5** with
  Google Keyword Planner (free with a Google Ads account, location
  "Mazowieckie" or "Poland", language Polish) or Senuto (Polish tool).

### 2.2 How the market talks (observed)

| Term family | What it signals | Observation |
|---|---|---|
| **druk ścienny** | The dominant service name | Used in page titles by Kolorowa Ściana, drukujemyscianyuv.pl, RafArtWall, Wall Art Design, D-POS, wydrukowani.pl, Kreator Ścian and the directory drukscienny.com. This is the head term to own. |
| **druk na ścianie / drukowanie na ścianie** | Natural customer phrasing | Kreator Ścian uses *"Drukowanie na ścianie w Warszawie"*; guide articles use *"Ile kosztuje druk na ścianie?"*. |
| **druk UV na ścianie / druk ścienny UV** | Technology-aware searchers | Very common in competitor titles (*"Druk ścienny UV"*). **Only use it if DrukujŚwiat actually prints with UV-curable inks** **[INFO NEEDED: equipment and ink technology]**. |
| **drukarka ścienna** | **Mixed or wrong intent** | Mostly people *buying a printer* or starting a business. The results are dominated by equipment sellers and business-opportunity articles (wallprinters.com, wall-flow.com, spidersweb.pl, comparic.pl). Not a priority. |
| **mural / murale cyfrowe / mural na ścianie** | Decorative intent, broad | Mixes hand-painted murals, photo murals (fototapety) and wallpaper shops. Worth targeting only with qualifiers (*"mural drukowany na ścianie"*, *"mural w biurze"*). |
| **fototapeta** | The main substitute product | Large and established; not our service, but a **comparison topic** (*"druk na ścianie czy fototapeta"*) can capture people deciding between the two. |
| **logo na ścianie** | B2B branding intent | Competes with 3D letters and signage makers (litery przestrzenne). Comparison content is a good opportunity. |
| **cena / cennik / ile kosztuje** | Commercial research | Competitors publish *"od 250–300 zł/m²"* figures and dedicated price articles (observed). A key decision point for DrukujŚwiat (§4.3). |

### 2.3 Keyword map (qualitative)

Legend for the estimates: **Demand** = how much search interest the topic
likely has (inferred from competitor investment); **Competition** = how many
established pages already target it in the results. Both are **estimates to
verify**.

#### A. Core service (commercial intent)

| Keyword | Variants | Intent | Demand (est.) | Competition (est.) | Target page |
|---|---|---|---|---|---|
| druk ścienny | druk ścienny UV*, usługa druku ściennego | Commercial / informational | High within the niche | High (national players) | `/` + `/druk-scienny/` |
| druk na ścianie | drukowanie na ścianie, nadruk na ścianie | Commercial | High within the niche | Medium–high | `/druk-scienny/` |
| druk bezpośrednio na ścianie | grafika drukowana na ścianie | Commercial / informational | Medium | Medium | `/druk-scienny/` |
| druk ścienny cena | ile kosztuje druk na ścianie, druk ścienny cena za m2, cennik druku ściennego | Commercial research | Medium–high | Medium | `/cennik/` (see §4.3) |
| druk UV na ścianie* | druk ścienny UV | Commercial | Medium | High | `/druk-scienny/` (*only if UV) |

#### B. Local (commercial and local intent)

| Keyword | Intent | Demand (est.) | Competition (est.) | Target |
|---|---|---|---|---|
| druk ścienny Warszawa | Local commercial | **Highest local value** | High: at least 6 competitors have Warsaw pages | `/` (Warsaw and Mazowsze in title/H1) → later a dedicated page if earned (§5.5) |
| druk na ścianie Warszawa / drukowanie na ścianie Warszawa | Local commercial | Medium | Medium–high | `/` |
| druk ścienny Mazowsze / mazowieckie | Regional | Low–medium | Low–medium (mainly the directory drukscienny.com) | `/` + `/obszar-dzialania/` |
| druk ścienny Piaseczno, Pruszków, Legionowo, Otwock, Marki, Ząbki, Wołomin, Grodzisk Mazowiecki, Mińsk Mazowiecki, Żyrardów, Sochaczew | Local commercial | Low each (estimate) | **Low**: mostly directory or listing mentions | `/obszar-dzialania/`, project case studies |
| druk ścienny Radom, Płock, Siedlce, Ostrołęka, Ciechanów | Local commercial | Low–medium each | Low–medium (drukujemyscianyuv.pl has a templated Radom page) | Same as above; dedicated pages only once earned |

#### C. Business customers (B2B)

| Keyword | Intent | Demand (est.) | Competition (est.) | Target |
|---|---|---|---|---|
| grafika na ścianę do biura / grafika ścienna biuro | Commercial | Medium | Medium | `/dla-firm/` |
| druk logo na ścianie / logo na ścianie w biurze | Commercial | Medium | Medium (also 3D letters) | `/dla-firm/` + guide |
| branding biura / aranżacja biura grafika | Commercial (agency level) | Medium | High (fit-out and design firms) | `/dla-firm/` (secondary) |
| druk na ścianie restauracja / kawiarnia / hotel | Commercial | Low–medium | Low | `/dla-firm/` sections + case studies |
| grafika na ścianę w sklepie / lokalu usługowym | Commercial | Low–medium | Low | `/dla-firm/` |
| oznakowanie biura / wayfinding na ścianie | Commercial | Low | Medium (signage firms) | Long-term guide |
| mural firmowy / mural w biurze | Commercial | Low–medium | Low–medium | `/dla-firm/` |

#### D. Private customers (residential)

| Keyword | Intent | Demand (est.) | Competition (est.) | Target |
|---|---|---|---|---|
| druk na ścianie w domu / w mieszkaniu | Commercial | Medium | Medium | `/dla-domu/` |
| grafika na ścianę w salonie / sypialni | Commercial / inspiration | Medium | High (wallpaper and decor shops) | `/dla-domu/` |
| mural w pokoju dziecka / grafika na ścianę w pokoju dziecięcym | Commercial / inspiration | Medium | High (fototapety, stickers) | `/dla-domu/` + guide |
| zdjęcie na ścianie / własne zdjęcie wydrukowane na ścianie | Commercial | Low–medium | Low–medium | `/dla-domu/` |
| dekoracja ściany zamiast tapety | Informational | Low–medium | Medium | Guide |

#### E. Long tail (informational, lower competition, good for content)

| Keyword / question | Intent | Competition (est.) | Content piece (§7) |
|---|---|---|---|
| jak działa druk ścienny | Informational | Medium (vendors and guides) | G1 |
| na jakich powierzchniach można drukować na ścianie (beton, cegła, szkło, drewno) | Informational | Low–medium | G2 |
| jak przygotować ścianę do druku | Informational, close to buying | **Low** | G3 |
| druk na ścianie czy fototapeta | Comparison | Low | G4 |
| druk na ścianie czy mural malowany ręcznie | Comparison | Low | G5 |
| logo w recepcji: druk czy litery 3D | B2B comparison | Low | G6 |
| od czego zależy cena druku ściennego | Commercial research | Medium | G7 / `/cennik/` |
| czy można przemalować ścianę po druku / trwałość druku na ścianie | Informational | Low | G8 (needs verified technical data) |
| jak przygotować plik do druku na ścianie (rozdzielczość) | Informational (B2B, designers) | Low | G9 |

### 2.4 Keywords to deprioritise

- **drukarka ścienna, drukarka do ścian, drukarka UV ścienna** (with or without
  "cena"): equipment buyers, not customers. Mention the phrase naturally once
  on `/druk-scienny/` (*"drukujemy specjalistyczną drukarką ścienną"*), but
  don't build pages around it. The phrase *"drukarka do ścian – usługa"* from the brief is covered by the core service terms.
- **fototapeta / tapeta** as primary targets: a different product with entrenched
  e-commerce competitors. Use them only in comparison content.
- **Nationwide "cała Polska" phrasing:** DrukujŚwiat's credible strength is
  the region (Mazowieckie), not national coverage.

### 2.5 How to get real numbers (action for you)

1. Create a free Google Ads account (no campaign needs to run) and open
   **Keyword Planner → Get search volume and forecasts**. Set location to
   *Województwo mazowieckie* (and separately *Polska*), language *Polish*.
2. Paste the keywords from tables A–E. Export to CSV and commit it as
   `docs/keyword-data-YYYY-MM.csv`.
3. Optional: a Senuto trial gives more precise Polish volumes and lets you see
   which competitor URLs rank.
4. Then rank the targets by value: *volume × intent fit × winnability*.
   Planner shows ranges, not exact volumes, unless an ad campaign is running,
   so treat its numbers as ranges too.

---

## 3. Competitor analysis

Basis: search results and snippets (the sites themselves were not reachable from
this environment). Spot-check in a browser.

### 3.1 Players observed

| Competitor | Positioning (observed) | Structure and SEO approach (observed) | Pricing (observed, as advertised) |
|---|---|---|---|
| **Kolorowa Ściana** (kolorowasciana.com) | National, B2B-heavy, says it has completed over 1300 projects; named client case studies (e.g. Moxy Hotel Warszawa) | City pages for Warszawa, Kraków, Poznań, Wrocław and Katowice; a large gallery with **individual project pages per city** (`/realizacja/<name>-warszawa/`); an **offer page for architects**; price/how-it-works guide; office branding and wayfinding page | 300 zł net/m², with travel and design said to be included (snippets vary: "from") |
| **drukujemyscianyuv.pl** | National, many cities | **Many near-identical city pages** (Warszawa, Radom, Bytom, Olsztyn, Toruń, Kielce…). The Warsaw page snippet showed prices **marked as placeholders ("DO POTWIERDZENIA")** – a sign of templated, low-quality scaled pages | 250–400 zł/m² by surface type (placeholder-marked) |
| **Kreator Ścian** (kreatorscian.pl) | Lublin and Warsaw, B2B and B2C | **Service × city matrix** URLs (`/oferta/<service>/warszawa`, `/oferta/<service>` for Lublin) – the same services repeated per city. FAQ content (surfaces, minimum height, time, wall preparation). Snippets showed inconsistent city wording | From 300 zł/m², individual quote |
| **RafArtWall** (rafartwall.pl) | Warsaw plus about 100 km; murals, logos, lettering | Service pages (`/druk-scienny/druk-scienny-uv`), contact/quote page; offers evening and weekend work | n/a in snippets |
| **Wall Art Design** (wallartdesign.pl) | National, mobile service, says it has done 314+ projects | Homepage title leads with price ("od 270 zł/m²"); city page `/warszawa/`; **case-study pages** (e.g. ASP Warszawa); blog articles on branding | From 270 zł/m² incl. design |
| **D-POS** (d-pos.pl) | Warsaw wide-format print house; wall printing is one service of many | Service category page | n/a in snippets |
| **wydrukowani.pl** | Warsaw print house | A "Druk Ścienny Warszawa" page mentioning nearby towns (Piaseczno, Pruszków) | From 250 zł/m² (observed snippet) |
| **MS Print** (Fixly profile) | Individual contractor | No own site seen; marketplace profile listing many Mazowsze towns | n/a |
| **drukscienny.com** | **Directory** of wall-printing contractors per voivodeship (incl. Mazowieckie) | Regional listing pages, blog on starting a wall-print business | – (a possible listing opportunity, §5) |
| **Equipment vendors** (wallprinters.com, wall-flow.com) and sponsored articles (kb.pl, comparic.pl, spidersweb.pl) | Sell printers or business guides | Occupy "drukarka ścienna" and many informational results | – |

### 3.2 Patterns

1. **Price-led titles and copy.** Several competitors put *"od X zł/m²"* in
   titles or headlines. For searchers, a missing price is a friction point.
2. **Scaled city pages.** At least two competitors use templated city
   pages, one with visible placeholder content. This exposes them to Google's
   doorway/scaled-content policies and is **not** a model to copy (§5.5).
3. **Proof through case studies.** The strongest players (Kolorowa Ściana,
   Wall Art Design) have **individual project pages named by client and
   city**. These double as genuine local relevance.
4. **Partner channel.** At least one competitor has a dedicated architects/designers page.
5. **Mostly nationwide positioning**: *"cała Polska"*. Few are regional
   specialists.
6. **Design quality:** not assessed (sites not viewable). It should be judged in a browser.

### 3.3 Differentiation opportunities for DrukujŚwiat

| Opportunity | Why it is credible for a small specialist |
|---|---|
| **The Mazowsze specialist** rather than "all of Poland" | True to the business; supports local relevance without fake addresses. |
| **Premium, design-led presentation** | The site is already built to that standard; most of the niche sells on price. |
| **Honest, specific guidance** (wall preparation, surfaces, file preparation, print vs photo mural vs 3D letters) | Long-tail queries with low competition; builds trust; shows the expertise competitors don't explain. Facts must be verified against the real equipment. |
| **Transparent process** (photo of the wall → visual proposal → quote → print day) | Reduces perceived risk for a new brand with few reviews. |
| **Personal, direct contact** (you talk to the person who prints) | An honest strength of a small venture, if you want to present it that way **[INFO NEEDED]**. |
| **Real case studies with context** | Even 3–5 well-documented projects beat a large unlabelled gallery. |
| **Partner page for interior designers and office fit-out firms** | Repeat B2B work and natural local links. |

Do not copy competitors' wording, claims or structure verbatim.

---

## 4. Recommended page architecture

### 4.1 Decisions

| Proposed URL | Recommendation | Reason |
|---|---|---|
| `/` | **Keep. Primary: "druk ścienny Warszawa / Mazowsze".** | The strongest page; it should carry the main commercial and local term. |
| `/druk-scienny/` | **Create. It replaces `/uslugi/`.** | One authoritative service hub for "druk ścienny / druk na ścianie". A generic `/uslugi/` URL wastes the head term. Nothing is indexed yet, so changing the URL is free. Nav label can stay "Usługi" or become "Druk ścienny". |
| `/jak-to-dziala/` | **Merge into `/druk-scienny/`** (a "Jak to działa" section with anchor `#jak-to-dziala`). | A separate page would target almost the same intent, which is thin and cannibalising. Re-evaluate if the process content grows a lot. |
| `/dla-firm/` | **Keep. Priority 1.** | Distinct B2B intent and the highest order value. |
| `/dla-domu/` | **Keep. Priority 1.** | Distinct residential intent. |
| `/realizacje/` | **Keep, but launch with real projects only**. Each project becomes its own page `/realizacje/<slug>/` once there are photos. | Trust, and legitimate local relevance. **Never use the concept images.** |
| `/cennik/` | **Create when there's at least one confirmed price element** (e.g. "od X zł/m²" or example ranges). Until then, keep the pricing section on `/` and price FAQs on `/druk-scienny/`. | A pricing page with no prices disappoints "cena" searchers and competes poorly with "od 270/300 zł/m²" competitors. **Decision needed** (§4.3). |
| `/kontakt/` | **Keep. Required before launch.** | Conversion page; quote form (PHP backend, planned). |
| `/o-nas/` | **Keep, as a short, honest page** about who is behind DrukujŚwiat. | Trust and "who's responsible". Content depends on what you want to share **[INFO NEEDED]**. |
| `/obszar-dzialania/` | **Create (one page, not many).** | Lists the served area honestly: Warsaw, the metropolitan towns and larger Mazowsze cities, the travel policy, and projects by location once they exist. Replaces any city-page spam (§5.5). |
| `/poradnik/` + articles | **Create gradually (§7).** | Captures long-tail informational demand and supports internal linking. |
| `/dla-architektow/` (partners) | **Later (🟢).** | Only once you can offer something concrete to designers (lead times, file specs, trade terms). |
| `/polityka-prywatnosci/` | **Required** with the contact form (GDPR/RODO). | Legal; links from the footer and form. |

**Launch set (minimum):** `/`, `/druk-scienny/`, `/dla-firm/`, `/dla-domu/`,
`/realizacje/` (only if at least 1 real project; otherwise hide from navigation
until it has one), `/kontakt/`, `/o-nas/`, `/obszar-dzialania/`,
`/polityka-prywatnosci/`.

### 4.2 Page specifications

Character counts are approximate. Titles should stay under about 60 characters,
descriptions about 150–160. All copy is a **proposal for review**, and every
factual statement must be confirmed by you.

#### `/` – homepage

- **Primary:** druk ścienny Warszawa
- **Secondary:** druk na ścianie, druk ścienny Mazowsze, druk bezpośrednio na ścianie, grafika na ścianie
- **Intent:** commercial + local navigational
- **Title:** `Druk ścienny Warszawa i Mazowsze | DrukujŚwiat`
- **Meta description:** `Druk ścienny bezpośrednio na ścianie – murale, grafiki i logo dla firm i domów. Warszawa i całe Mazowsze. Poproś o indywidualną wycenę.`
- **H1 proposal** (the visual headline can stay as it is):
  - Option A (recommended): keep the eyebrow as a `<p>` *above* the H1, and make the H1
    `Druk ścienny – zamieniamy ściany w obrazy`, styled so the first part is
    small and the second part big, with a proper space between them.
  - Option B: H1 `Zamieniamy ściany w obrazy` plus a visually prominent intro
    that contains "druk ścienny w Warszawie i na Mazowszu".
- **Sections (existing structure):** hero → intro (add "druk ścienny",
  "Warszawa i całe Mazowsze") → Dla firm → Dla domu → services (link to
  `/druk-scienny/`) → realizacje → pricing note → CTA.
  Add a short **"Gdzie działamy"** line linking to `/obszar-dzialania/`.
- **Internal links to:** `/druk-scienny/`, `/dla-firm/`, `/dla-domu/`,
  `/realizacje/`, `/cennik/` (when it exists), `/obszar-dzialania/`, `/kontakt/`.

#### `/druk-scienny/` – service hub (replaces `/uslugi/` and `/jak-to-dziala/`)

- **Primary:** druk ścienny
- **Secondary:** druk na ścianie, drukowanie na ścianie, druk bezpośrednio na ścianie, druk UV na ścianie (only if true), jak działa druk ścienny
- **Intent:** commercial + informational
- **Title:** `Druk ścienny – jak działa druk na ścianie | DrukujŚwiat`
- **Meta description:** `Na czym polega druk ścienny, na jakich ścianach drukujemy i jak wygląda realizacja krok po kroku. Grafiki, murale i logo – Warszawa i Mazowsze.`
- **H1:** `Druk ścienny – grafika drukowana bezpośrednio na ścianie`
- **Sections:**
  1. What it is, and how it differs from wallpaper, stickers and painted murals.
  2. What can be printed: murals, illustrations, photos, logos, lettering.
  3. Surfaces **[INFO NEEDED: verified list for your equipment]**.
  4. *Jak to działa* (anchor): enquiry → wall photo and dimensions → design /
     file check → quote → print day → after the print.
  5. Wall preparation, a summary linking to guide G3.
  6. Limits: dimensions, minimum and maximum height, dark walls, textures **[INFO NEEDED]**.
  7. FAQ (plain HTML, no FAQ rich-result expectation, §6.4).
  8. CTA.
- **Links to:** `/dla-firm/`, `/dla-domu/`, `/realizacje/`, `/cennik/`, guides G1–G4, `/kontakt/`.

#### `/dla-firm/`

- **Primary:** druk ścienny dla firm
- **Secondary:** grafika na ścianę do biura, logo na ścianie, branding biura, mural w biurze, grafika ścienna restauracja / hotel / sklep
- **Intent:** commercial (B2B)
- **Title:** `Druk ścienny dla firm – logo i grafika w biurze | DrukujŚwiat`
- **Meta description:** `Logo w recepcji, grafika w sali konferencyjnej, mural w restauracji. Druk bezpośrednio na ścianie dla firm w Warszawie i na Mazowszu.`
- **H1:** `Druk ścienny dla firm`
- **Sections:**
  1. Uses by space: reception and logo, meeting rooms, corridors and wayfinding,
     restaurants and cafés, hotels, shops and showrooms.
  2. Brand-colour fidelity **[INFO NEEDED: whether you match brand colours, CMYK/Pantone workflow]**.
  3. Working around business hours (only if true) **[INFO NEEDED]**.
  4. Process for companies: brief → visual proposal → quote → print.
  5. Invoicing **[INFO NEEDED: can you invoice businesses?]**.
  6. B2B case studies, when they exist.
  7. Link to guide G6 (logo: print vs 3D letters).
  8. CTA.
- **Links to:** `/druk-scienny/`, `/realizacje/` (filtered to business projects), G6, G9, `/kontakt/`.

#### `/dla-domu/`

- **Primary:** druk na ścianie w domu
- **Secondary:** grafika na ścianę do salonu, mural w pokoju dziecka, własne zdjęcie na ścianie, dekoracja ściany zamiast tapety
- **Intent:** commercial (B2C) + inspiration
- **Title:** `Druk na ścianie w domu i mieszkaniu | DrukujŚwiat`
- **Meta description:** `Mural w salonie, ilustracja w pokoju dziecka, własne zdjęcie na całą ścianę. Druk bezpośrednio na ścianie – Warszawa i Mazowsze.`
- **H1:** `Druk na ścianie w domu`
- **Sections:**
  1. Room ideas (salon, sypialnia, pokój dziecka, przedpokój).
  2. Your own photo or design vs. a design from us **[INFO NEEDED: do you offer design?]**.
  3. What happens on print day at home (duration, mess, smell, furniture
     clearance) **[INFO NEEDED: verified facts only]**.
  4. Link to guides G3, G4, G5.
  5. Residential case studies.
  6. CTA.
- **Links to:** `/druk-scienny/`, `/realizacje/`, G3–G5, `/kontakt/`.

#### `/realizacje/` and `/realizacje/<slug>/`

- **Primary (hub):** realizacje druku ściennego
- **Secondary:** druk ścienny {miasto} (per project), {type} na ścianie
- **Intent:** trust / inspiration / local
- **Hub title:** `Realizacje – druk ścienny w Warszawie i na Mazowszu | DrukujŚwiat`
- **Project page title pattern:** `{Typ grafiki} – {rodzaj wnętrza}, {miasto} | DrukujŚwiat`, for example `Logo w recepcji biura, Piaseczno`.
- **H1:** the project name in plain words.
- **Project page sections:** the brief → the wall and challenge → design → the
  print → result photos (real, uncropped, Option A gallery) → dimensions, date
  and location (town level only, with client consent) → client quote **only if
  real and with permission**.
- **Links to:** the relevant audience page (firm/dom), `/druk-scienny/`, related projects, `/kontakt/`.
- **Rule:** no concept or AI images on these pages, ever.

#### `/cennik/` (conditional, §4.3)

- **Primary:** druk ścienny cena
- **Secondary:** ile kosztuje druk na ścianie, cena za m², cennik druku ściennego
- **Intent:** commercial research
- **Title:** `Druk ścienny – cena i od czego zależy | DrukujŚwiat`
- **Meta description:** `Ile kosztuje druk na ścianie? Od czego zależy cena: powierzchnia, projekt, rodzaj ściany i dojazd. Sprawdź i poproś o wycenę.`
- **H1:** `Ile kosztuje druk ścienny?`
- **Sections:**
  1. Pricing model (per m² base + extras) **[INFO NEEDED]**.
  2. The factors (the existing 4 factors).
  3. Example scenarios: only with real numbers you approve.
  4. What the quote needs (photo, dimensions, file).
  5. CTA.
- **Links to:** `/druk-scienny/`, `/kontakt/`, G7.

#### `/obszar-dzialania/`

- **Primary:** druk ścienny Mazowsze
- **Secondary:** druk ścienny Warszawa i okolice, plus town names as plain content
- **Intent:** local
- **Title:** `Obszar działania – druk ścienny na Mazowszu | DrukujŚwiat`
- **Meta description:** `Drukujemy na ścianach w Warszawie, okolicznych miejscowościach i w całym województwie mazowieckim. Sprawdź, jak liczymy dojazd.`
- **H1:** `Gdzie drukujemy: Warszawa i całe Mazowsze`
- **Sections:**
  1. Warsaw and the metropolitan area (towns listed).
  2. Larger Mazowsze cities.
  3. How travel is priced **[INFO NEEDED]**.
  4. Projects by town (auto-listed from `/realizacje/` once they exist).
  5. A simple map image or text-only area description. No embedded map with a fake pin.
- **Links to:** `/kontakt/`, `/realizacje/`, `/`.

#### `/kontakt/`

- **Primary:** druk ścienny wycena (secondary: kontakt DrukujŚwiat)
- **Title:** `Kontakt i wycena druku ściennego | DrukujŚwiat`
- **Meta description:** `Wyślij zdjęcie i wymiary ściany – przygotujemy indywidualną wycenę druku. Warszawa i całe Mazowsze.`
- **H1:** `Poproś o wycenę`
- **Sections:** quote form (wall photo upload, dimensions, location town,
  business/private), phone and email **[INFO NEEDED]**, response-time promise
  only if you can keep it, service area summary, privacy note.

#### `/o-nas/`

- **Primary:** brand query (DrukujŚwiat)
- **Title:** `O DrukujŚwiat | Druk ścienny Warszawa i Mazowsze`
- **H1:** `O DrukujŚwiat`
- **Content:** who runs it, why wall printing, how you work, the region served.
  **No invented years, team size or credentials** **[INFO NEEDED]**.

### 4.3 Pricing-page decision (needed from you)

Competitors observed publish "from" prices (250–300 zł/m² ranges, as
advertised). Options:

1. **Publish a "from X zł/m²" base plus the factors**. This is the best for "cena" searches
   and for conversion, but needs a confirmed figure.
2. **Publish the factors and example ranges only.**
3. **No pricing page**, just the pricing section on the homepage (current state).
   This is the weakest for "cena" queries.

Recommendation: option 1 or 2, once the pricing model is settled.

---

## 5. Local SEO strategy (Mazowieckie)

### 5.1 Realistic positioning

- The legitimate local signals for a service-area business are: a **Google
  Business Profile (GBP) as a service-area business**, **real projects
  documented by town**, **real reviews**, consistent name, phone and website across a
  small number of quality listings, and **genuinely useful content mentioning
  the area**.
- The plan is **Warsaw first** (highest value), then the metropolitan ring
  (Piaseczno, Pruszków, Legionowo, Marki, Ząbki, Wołomin, Otwock, Grodzisk
  Mazowiecki, Mińsk Mazowiecki, Żyrardów, Sochaczew), then the regional cities
  (Radom, Płock, Siedlce, Ostrołęka, Ciechanów) as projects happen there.
- Without a public office, ranking in the map pack in central Warsaw will be
  hard. Proximity to the searcher is a strong local ranking factor that can't be
  faked. The website's organic results and project case studies carry more of
  the load. Set expectations accordingly.

### 5.2 Google Business Profile – eligibility and setup

Per Google's official help pages ([eligibility](https://support.google.com/business/answer/13763036),
[service areas](https://support.google.com/business/answer/9157481),
[guidelines](https://support.google.com/business/answer/3038177)):

- **Eligible** when the business makes **in-person contact with customers during its stated hours**.
  On-site wall printing at customers' premises fits the **service-area business** model.
  Online-only businesses are not eligible.
- **Hide the address** if you don't serve customers at your address (for
  example, a home address). It must still be a real address for verification.
  **Never use a virtual office, a coworking desk without staff, or a P.O. box.**
- **Service area:** specify cities or postcodes, **not a radius**; **up to 20
  areas**; the area should stay within **about 2 hours' driving** of the base.
  Don't add countries or states. For the voivodeship, list cities and towns
  rather than "mazowieckie". Depending on where you're based, distant towns
  (e.g. Ostrołęka) may be beyond 2 hours. Choose the 20 most valuable areas.
- **Business name** = the real brand used consistently: `DrukujŚwiat`.
  Adding keywords (e.g. "DrukujŚwiat – druk ścienny Warszawa") breaks the guidelines.
- **Category:** choose the closest real category available in Polish GBP
  (check the options at setup; something in the printing / decorating area).
  Don't pick categories for services you don't offer.
- **Verification** may require a video showing real business evidence (e.g.
  equipment, branded materials). Only a genuinely operating business can do this.
- **Legal status:** Google's pages don't specify Polish legal forms. Whether
  DrukujŚwiat runs as a registered sole proprietorship (JDG) or
  as unregistered activity (*działalność nierejestrowana*) affects invoicing,
  disclosures on the site and how GBP verification goes. **Confirm the legal
  basis with an accountant before creating the profile** **[INFO NEEDED]**.
- **Timing:** create GBP **after** the business is operating with real contact
  details, and ideally just before or at website launch. The website link
  must not point to a `noindex` staging site.

### 5.3 Name, phone and website consistency without an address

- Use exactly the same **name, phone, website and service-area description**
  everywhere.
- Quality over quantity. Relevant places:
  - **GBP** (primary)
  - **Bing Places** (can import from GBP)
  - **Apple Business Connect** (optional)
  - **Facebook / Instagram profile** (portfolio channel)
  - **Oferteo / Fixly** (marketplaces where competitors are active; they also
    generate leads)
  - the **drukscienny.com** contractor directory for Mazowieckie
  - possibly one Polish business directory that allows service-area listings
    without a street address
- Avoid paid "300 directories" packages.

### 5.4 Getting legitimate reviews

- Ask **every real customer** after completion, with a direct review link
  (from GBP), a short personal message and a photo of their finished wall.
- **Never** buy reviews, swap reviews, write them yourself or for friends, or
  offer discounts or gifts in exchange. Incentivised reviews violate Google's
  policies. **Don't filter** (asking only happy customers via a pre-survey).
- Reply to every review, briefly and factually.
- On the website, quote a review **only** with the customer's permission, attributed
  as they agree. Don't add `Review`/`AggregateRating` schema for your own business:
  Google doesn't show self-serving review stars for it, and there are no reviews yet.
- Businesses (B2B) may prefer a **written reference** or permission to show their
  logo. Ask explicitly and keep the consent on record.

### 5.5 Location pages – when they make sense

Google's spam policy treats **doorway pages** (many similar pages built to rank for
location variations) as spam ([Google Search spam policies](https://developers.google.com/search/docs/essentials/spam-policies)).
Competitor patterns observed (templated city pages, a service × city URL matrix)
are exactly this risk.

**Rules for DrukujŚwiat:**

1. **At launch: no city pages.** Use one honest `/obszar-dzialania/` page,
   plus Warsaw and Mazowsze in the homepage title and copy.
2. **A dedicated city page is allowed only when it has unique, real substance:**
   at least about 2–3 **documented projects in that town**, town-specific
   information (travel terms, typical clients there), and content
   that would genuinely help someone from that town. Warsaw will likely
   qualify first (e.g. `/druk-scienny-warszawa/`, or make the homepage the Warsaw page
   and skip a duplicate).
3. **Never** generate pages by swapping the town name into the same template. No
   "druk ścienny {miasto}" pages for all 16 towns.
4. Project case studies (`/realizacje/logo-w-recepcji-piaseczno/`) are the
   natural, low-risk way to be relevant for smaller towns.

---

## 6. Technical SEO implementation plan (Astro)

Nothing in this section has been implemented. Each item needs approval. **Staging
stays `noindex` and robots-blocked throughout; launch is a separate, explicit
step.**

### 6.1 Metadata and title templates

- Keep `SEO.astro` as the single source. Add per-page `title`/`description`
  from §4.2.
- **Homepage title:** pass a full custom title (no brand-first template):
  `Druk ścienny Warszawa i Mazowsze | DrukujŚwiat`.
- Optional: a helper that warns at build time (or in a unit test) when a title
  exceeds about 60 characters, a description is outside 70–160, or two pages share a
  title or description. This is cheap and prevents duplicates as the site grows.
- Fix the **H1 run-together text** (§1.2 #2).

### 6.2 Staging and launch switch

> **Implemented.** `src/config/indexing.ts` is the single switch. A staging
> build (the default) outputs `noindex, nofollow` on every page, a generated
> robots.txt with `Disallow: /`, no sitemap files and no sitemap `<link>`.
> A production build needs **both** `LAUNCH_APPROVED = true` (a committed
> change) **and** `SITE_INDEXING=production npm run build`; the env var alone
> stops the build with an error. Launch step 1 below is therefore: set
> `LAUNCH_APPROVED = true` and build with `SITE_INDEXING=production`.

- Generate `robots.txt` **from the same `INDEXABLE` flag** (an Astro endpoint
  `src/pages/robots.txt.ts`) instead of a static file, so the meta robots tag and
  robots.txt can never disagree. Staging output stays identical:
  `Disallow: /` while `INDEXABLE=false`; at launch: `Allow: /` plus the `Sitemap:` line.
- If staging is published on the production domain before launch: add
  **HTTP Basic Auth** via `.htaccess` on that deployment only.
- **Launch checklist** (separate stage, needs explicit approval):
  1. `INDEXABLE = true`
  2. Rebuild and check that robots.txt allows crawling and contains the sitemap URL
  3. Remove basic auth
  4. Submit the sitemap in Search Console
  5. Request indexing of the homepage

### 6.3 Canonicals, redirects, hosting (home.pl)

- Canonicals: already absolute and self-referencing. Keep canonicals off
  noindex pages.
- Add `public/.htaccess` (as a plain static file, no Node needed):
  - HTTP→HTTPS and `www`→apex **301** redirects (confirm the canonical host:
    `https://drukujswiat.pl/`).
  - `ErrorDocument 404 /404.html`.
  - `Cache-Control: public, max-age=31536000, immutable` for `/_astro/*`;
    short cache for HTML.
  - Compression (if home.pl doesn't already apply it).
  - Later: 301 redirects for any URL that changes (e.g. if `/uslugi/` was
    ever shared, `/uslugi/` → `/druk-scienny/`).
- Verify home.pl's Apache modules (`mod_rewrite`, `mod_headers`) **[INFO NEEDED / check at deployment stage]**.

### 6.4 Structured data (matching the real business status)

| Page | Schema | Notes |
|---|---|---|
| All | `WebSite` (existing) | Keep. |
| All (in the site-wide graph) | **`Organization`** with `name`, `url`, `logo` (when it exists), `email` / `telephone` (when supplied), `areaServed` = `AdministrativeArea` "województwo mazowieckie" (+ City "Warszawa"), `sameAs` (GBP/social once real) | **No address, no legal name, no registration numbers.** Organization doesn't require company registration. Fields are emitted only when the data exists (the current pattern in `site.ts`). |
| `/druk-scienny/`, `/dla-firm/`, `/dla-domu/` | `Service` (`serviceType`, `provider` → Organization, `areaServed`) | Helps entity understanding. It doesn't produce a rich result. |
| Inner pages | `BreadcrumbList` (existing builder) | Add the visible breadcrumbs component to all inner pages. |
| `/realizacje/<slug>/` | `CreativeWork` or `Article` (optional) | Only real projects. |
| Guides | `Article` / `BlogPosting` with author/publisher | Author = a real person or the Organization **[INFO NEEDED]**. |
| Avoid | `LocalBusiness` with a fake or hidden address, `Review` / `AggregateRating` for own business, `FAQPage` / `HowTo` as a ranking tactic | Google [restricted FAQ rich results to authoritative government/health sites and removed HowTo results in 2023](https://developers.google.com/search/blog/2023/08/howto-faq-changes). Reports indicate FAQ rich results were removed entirely in 2026. FAQ content is still useful as plain HTML. |

`LocalBusiness`: Google's local rich results expect a physical address. For a
service-area business without a public address, `Organization` plus GBP is the
honest combination. Re-evaluate only if a real premises ever exists.

### 6.5 Breadcrumbs and internal linking

- Visible breadcrumbs on all inner pages: `Strona główna › Dla firm`, plus
  `BreadcrumbList`.
- Hub-and-spoke:
  - `/` links to all hubs;
  - each hub links to the guides and projects related to it;
  - every guide links to the hub *and* to `/kontakt/`;
  - every project links to its audience page.
- Use **descriptive anchor text** (e.g. *"jak przygotować ścianę do druku"*), not
  "kliknij tutaj"; keep it varied and natural.
- Footer: keep it short (main pages + `/obszar-dzialania/` + privacy). No
  keyword-stuffed town lists.
- Add an automated **internal link checker** to the test suite when test tools
  are introduced (it fails the build on links to pages that don't exist).

### 6.6 Images, alt text, filenames

- **Real project photos:**
  - use descriptive source filenames (`mural-roslinny-salon-legionowo.jpg`);
  - write alt text describing *what is actually on the wall*;
  - add a short visible caption with the project and town;
  - keep originals uncropped, per the approved Option A presentation.
- **Concept images:** keep the "Wizualizacja koncepcyjna" caption. Exclude them
  from `/realizacje/`, OG images and any image sitemap.
- An image sitemap is optional later, for real projects only.

### 6.7 Performance and Core Web Vitals

- Current lab results are excellent. Maintain them by:
  - hero ≤ about 250 KB AVIF at 1440 px;
  - no third-party scripts without approval (each analytics or chat widget
    costs INP/LCP);
  - fonts stay self-hosted;
  - re-run the 11-width review after each stage.
- After launch: PageSpeed Insights / Search Console Core Web Vitals report.
  Field data appears only once real traffic exists.

### 6.8 Search Console and measurement (preparation only)

- **Now (safe while noindex):** verify a **Domain property** in Google Search
  Console via a **DNS TXT record** at home.pl. Verification doesn't trigger
  indexing. Optionally also Bing Webmaster Tools. **Do not submit the sitemap or
  request indexing until launch.**
- **Conversion measurement:** count form submissions (server-side in the PHP
  handler, e.g. an email copy and a simple log) and `tel:` / `mailto:` clicks.
  Any analytics tool is an external dependency with cookie-consent
  implications. Options to decide later:
  - a privacy-friendly cookieless analytics tool (paid or self-hosted);
  - GA4 with a consent banner;
  - no analytics, relying on Search Console data and enquiry logs.

  **Needs your decision; not proposed for installation now.**

### 6.9 Social sharing / Open Graph

- Create **one default OG image** (1200×630, under about 300 KB, JPG/PNG): the
  text wordmark "DrukujŚwiat", the line "Druk ścienny · Warszawa i Mazowsze" and
  the CMYK print-mark motif. **No AI image presented as a project, and no
  recreated logo.**
- Per-page OG images later: real project photos for project pages.
- Set `twitter:card` to `summary_large_image` automatically when an image is present (already handled in code).

---

## 7. Content roadmap

Rules for every article:
- Written for customers, not for search engines.
- Polish.
- **Factual claims about durability, washability, surfaces, inks, safety or
  drying times must come from your real equipment and ink documentation**
  **[INFO NEEDED]**.
- Each ends with a relevant link to `/kontakt/`.
- Concept images may illustrate, captioned, but are never presented as projects.

Suggested location: `/poradnik/<slug>/`.

| # | Working title (PL) | Target keyword | Intent | Links to | Priority |
|---|---|---|---|---|---|
| G1 | Jak działa druk ścienny? Technologia krok po kroku | jak działa druk ścienny | Informational → commercial | `/druk-scienny/` | 🟠 |
| G2 | Na jakich ścianach można drukować? Tynk, beton, cegła, drewno, szkło | druk na betonie / cegle / szkle | Informational | `/druk-scienny/` | 🟠 |
| G3 | Jak przygotować ścianę do druku – praktyczna lista | jak przygotować ścianę do druku | Informational, close to buying | `/kontakt/`, `/dla-domu/` | 🟠 (lowest competition, high intent) |
| G4 | Druk na ścianie czy fototapeta? Porównanie | druk na ścianie czy fototapeta | Comparison | `/dla-domu/`, `/druk-scienny/` | 🟠 |
| G5 | Druk ścienny czy mural malowany ręcznie? | mural malowany czy drukowany | Comparison | `/druk-scienny/` | 🟢 |
| G6 | Logo w recepcji: druk na ścianie czy litery 3D? | logo na ścianie w biurze | B2B comparison | `/dla-firm/` | 🟠 |
| G7 | Od czego zależy cena druku ściennego? | ile kosztuje druk na ścianie | Commercial research | `/cennik/`, `/kontakt/` | 🟠 (or merge into `/cennik/`) |
| G8 | Trwałość druku na ścianie: czyszczenie, przemalowanie, pielęgnacja | czy można przemalować ścianę po druku | Informational | `/druk-scienny/` | 🟢 (verified data needed) |
| G9 | Jak przygotować plik graficzny do druku na ścianie | plik do druku na ścianie rozdzielczość | Informational (designers, B2B) | `/dla-firm/`, partners | 🟢 |
| G10 | Grafika ścienna w biurze: 7 miejsc, gdzie działa najlepiej | grafika na ścianę do biura | Inspiration → commercial | `/dla-firm/` | 🟢 |
| G11 | Ściana w pokoju dziecka: pomysły i praktyczne wskazówki | mural w pokoju dziecka | Inspiration | `/dla-domu/` | 🟢 |
| G12 | Druk ścienny w restauracji i kawiarni – co warto wiedzieć | grafika na ścianę restauracja | B2B | `/dla-firm/` | 🟢 |
| G13 | Wall graphics for offices (EN) | wall printing Warsaw | International companies in Warsaw | `/en/` | 🟢 (only with an English version) |

**Cadence:** realistic for a small venture: G3, G4, G1 and G6 in the first
1–2 months after launch, then about 1 article per month, plus **every real project
documented as a case study** (the most valuable content type here).

**Avoid:** AI-generated filler articles, near-duplicate "druk ścienny {miasto}"
posts, and claims you can't support.

---

## 8. Prioritised action list

> **Implementation status (Phase A, done):**
> - C5: homepage title, description and H1 fixed.
> - §6.2: indexing switch in `src/config/indexing.ts`.
> - `/uslugi/` → `/druk-scienny/`, via the page registry `src/data/pages.ts`.
> - I8: automated checks – `npm test` (unit tests) and the post-build
>   `scripts/check-seo.ts`, which runs as part of `npm run build`.
> - Service area set in `src/data/site.ts`.
> - Image rules in `docs/image-guidelines.md`.
> - Default OG image: approved and set site-wide (`SITE.ogImage`,
>   `public/og/drukujswiat-og-default.png`); the SEO check verifies it.
>
> **Phase B, C7 (built, not live):** `/kontakt/` with a PHP form –
> see `docs/contact-form.md` for the home.pl setup and the privacy
> information still needed.
>
> **Phase B (built, not live):** `/druk-scienny/` service page – title
> "Druk ścienny – jak działa druk na ścianie | DrukujŚwiat", plain-HTML FAQ
> (no FAQ schema), BreadcrumbList only. Technical claims (UV/ink, surfaces,
> sizes, white ink, durability, preparation, lead times) are left out until
> confirmed; images are labelled placeholders (`docs/homepage-images.md` §4–5).
>
> **Phase B (built, not live):** `/dla-firm/` – title "Druk ścienny dla firm –
> logo i branding wnętrz | DrukujŚwiat" (the proposed "…w biurze" title was
> 61 characters with the brand). Possible uses only; colour matching,
> after-hours work and invoicing are left open until confirmed. Images are
> labelled placeholders (`docs/homepage-images.md` §6–7).
>
> **Phase B (built, not live):** `/dla-domu/` – title "Druk na ścianie w domu i
> mieszkaniu | DrukujŚwiat". Possible uses only; no safety, odour, cleaning
> or durability claims (also for children's rooms); preparation and timing
> are discussed individually. Images are labelled placeholders
> (`docs/homepage-images.md` §8–9).
>
> **Phase B (built, not live):** `/realizacje/` – title "Realizacje – zdjęcia
> wydruków na ścianach | DrukujŚwiat". All 18 supplied photos in an editorial
> mosaic with a lightbox (17 entries). One confirmed multi-photo project has
> its own page, `/realizacje/szkic-nadrzecznej-starowki/`. Titles describe
> only what is visible; client, town, date and dimensions are unknown (`null`)
> and not shown, so the planned hub title with "Warszawie i na Mazowszu" is
> **not** used until projects with confirmed locations exist. No
> `CreativeWork` schema yet (nothing confirmed to put in it).

### 🔴 Critical – before launch

| # | Action | Owner | Depends on |
|---|---|---|---|
| C1 | Provide business info: legal status, contact phone and email, base location (private, for GBP and travel), service area and travel policy | **You** | – |
| C2 | Confirm equipment and technology facts: UV yes/no, surfaces, max dimensions, dark walls, durability and cleaning data | **You** | – |
| C3 | Decide the pricing approach (§4.3) | **You** | – |
| C4 | Supply the logo icon → favicons; approve the default OG image design | You → Claude | – |
| C5 | Fix the H1 run-together text and add "druk ścienny" plus Warszawa/Mazowsze to the homepage title, description and copy | Claude | Approval |
| C6 | Build the launch page set (§4.1), with `/uslugi/` → `/druk-scienny/` and no broken internal links | Claude | C1–C3 |
| C7 | Contact page with PHP form, privacy policy (RODO), conversion logging | Claude + you (legal text) | C1 |
| C8 | `Organization` + `Service` + `BreadcrumbList` structured data (no address) | Claude | C1 |
| C9 | robots.txt generated from `INDEXABLE`; `.htaccess` (HTTPS/host redirects, 404, caching); a basic-auth plan for staging | Claude | Hosting check |
| C10 | At least 1–3 **real** project photo sets for `/realizacje/`, or hide `/realizacje/` from navigation until it has any | **You** | – |
| C11 | Search Console domain verification (DNS TXT). No indexing yet | You (DNS) + Claude (steps) | DNS access |

### 🟠 Important – first 1–3 months after launch

| # | Action |
|---|---|
| I1 | Get real search volumes (§2.5) and adjust titles and priorities |
| I2 | Google Business Profile as a service-area business (§5.2), after confirming legal status |
| I3 | Review request routine (§5.4) |
| I4 | `/obszar-dzialania/` page; `/cennik/` once there's a price element |
| I5 | Guides G3, G4, G1, G6 |
| I6 | Case study page for every completed project |
| I7 | A few quality listings: Bing Places, Facebook/Instagram, Oferteo/Fixly, the drukscienny.com directory |
| I8 | Title/description lint test and internal-link test when test tooling is introduced |
| I9 | Monitor Search Console: queries, CTR and indexing; iterate titles |

### 🟢 Long-term opportunities

| # | Action |
|---|---|
| L1 | Earned city pages (Warsaw first) **only** when backed by real projects (§5.5) |
| L2 | Partner programme page for interior designers and office fit-out firms; relationships with them for natural links |
| L3 | Local PR: a notable project (public space, known venue) → local news and portals |
| L4 | Remaining guides G5, G7–G12 |
| L5 | English version for international companies in Warsaw (hreflang) |
| L6 | Image sitemap for real project photos |

---

## 9. Assumptions and missing information

### Assumptions made

- The domain `https://drukujswiat.pl` (from `astro.config.ts`) will be the
  production domain, without `www`.
- DrukujŚwiat prints **on-site at the customer's premises** and has no
  customer-facing premises.
- The service area is the whole Mazowieckie Voivodeship, with Warsaw as the priority.
- Prices are not yet fixed; the likely model is a per-m² base plus extras.
- No "DrukujŚwiat" brand appeared in search results, so there's no conflict
  with an existing brand. A similarly named trade magazine, *"Świat Druku"*,
  exists; it's a different name and market.

### Information needed from you **[INFO NEEDED]**

1. Legal form of the activity (JDG / unregistered / other) and invoicing capability.
2. Public contact: phone, email; optionally a contact person's name.
3. Base location (private, not shown publicly) to define the GBP service area
   and travel policy.
4. Equipment and ink technology (UV or other) and verified specs: surfaces,
   maximum height and width, white ink for dark walls, durability, cleaning,
   repainting, odour or emissions.
5. Services actually offered: graphic design yes/no, brand-colour matching,
   wall preparation by you or by the customer, out-of-hours work.
6. Pricing model and whether to publish a "from" price.
7. Real project photos with client consent (and whether you can name the client and town).
8. Logo / icon files; social profiles (if any).
9. What you want to say on `/o-nas/` (who you are; no invented history).
10. Decision on analytics (none / cookieless / GA4 with consent).

---

### Sources (official guidance and observed market pages)

- Google Business Profile – [Business eligibility and ownership guidelines](https://support.google.com/business/answer/13763036),
  [Manage your service areas](https://support.google.com/business/answer/9157481),
  [Guidelines for representing your business on Google](https://support.google.com/business/answer/3038177)
- Google Search Central – [Spam policies (doorway abuse, scaled content)](https://developers.google.com/search/docs/essentials/spam-policies),
  [Changes to HowTo and FAQ rich results (2023)](https://developers.google.com/search/blog/2023/08/howto-faq-changes)
- Competitor and market pages observed in search results (not opened directly):
  [kolorowasciana.com](https://kolorowasciana.com/druk-scienny-warszawa/),
  [kolorowasciana.com – price guide](https://kolorowasciana.com/jak-dziala-druk-na-scianie-cena-druku-sciennego/),
  [drukujemyscianyuv.pl – Warszawa](https://drukujemyscianyuv.pl/druk-scienny-warszawa/),
  [drukujemyscianyuv.pl – Radom](https://drukujemyscianyuv.pl/druk-scienny-radom/),
  [kreatorscian.pl](https://kreatorscian.pl/oferta/drukowanie-na-scianie/warszawa),
  [rafartwall.pl](https://rafartwall.pl/),
  [wallartdesign.pl](https://wallartdesign.pl/),
  [d-pos.pl](https://www.d-pos.pl/uslugi/k/druk-scienny/),
  [wydrukowani.pl](https://wydrukowani.pl/druk-scienny-warszawa.html),
  [drukscienny.com – Mazowieckie](https://drukscienny.com/wojewodztwo/mazowieckie/),
  [Fixly – MS Print](https://fixly.pl/profil/kfdotjbj),
  [wallprinters.com](https://wallprinters.com/pl/drukarka-scienna-koszty-popyt-i-potencjal-zarobkowy/),
  [kb.pl – druk ścienny UV](https://kb.pl/wnetrza/wystroj-scian/pionowy-druk-scienny-uv-jako-nowe-zrodlo-zlecen-_wp26/)
