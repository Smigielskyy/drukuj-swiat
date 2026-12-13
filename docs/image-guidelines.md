# Image guidelines – filenames, alt text and usage

Rules for every image on the site. The homepage concept images also follow
their own specification in [`homepage-images.md`](homepage-images.md).

## 1. Two kinds of images – never mixed

| | Real project photos | Concept images (visualisations) |
|---|---|---|
| What | Photos of walls actually printed by DrukujŚwiat | Illustrations of what the service *can* look like (e.g. AI or 3D visualisations) |
| Where in the repo | `src/content/projects/<project-slug>/` (one folder per project; the collection is set up with the portfolio stage) | `src/assets/images/concepts/` |
| Where on the site | `/realizacje/` and project pages; may also illustrate other pages | Homepage and service pages only, as illustration |
| Component | `ProjectThumb.astro` / `MosaicTile.astro` (thumbnails), `Gallery.astro` (full photos) | `ConceptFigure.astro` (always shows a caption) |
| Caption | Optional: project type and town, e.g. *„Recepcja biura, Warszawa”* | **Mandatory**, default: *„Wizualizacja koncepcyjna – nie jest to realizacja DrukujŚwiat.”* |
| Social images (Open Graph) | Allowed (per-page images for project pages) | **Never** |
| Image sitemap (later) | Allowed | **Never** |

Hard rules:

- A concept image is never presented as a completed project: not in
  `/realizacje/`, not with a client name or location, not in social images.
- A real project photo is published only with the client's consent. The
  client's name and the town are shown only if the client agreed to it.
- No stock photos presented as DrukujŚwiat work.
- Photos are not retouched in ways that change the result (colours, coverage,
  wall texture). Basic exposure and perspective correction is fine.

## 2. Filenames

Source files are renamed before they are added to the repository. Astro adds
its own hash to the published file, but the descriptive part is kept, so the
name is visible in the image URL.

- **Lowercase, Polish words without diacritics, hyphens, no spaces:**
  `mural-roslinny-salon-warszawa.jpg`, not `IMG_4021.JPG` or `Mural Salon.jpg`.
- **Pattern for project photos:**
  `<what-is-on-the-wall>-<room-or-place>-<town>[-<detail>].jpg`
  - `logo-recepcja-biuro-warszawa.jpg`
  - `logo-recepcja-biuro-warszawa-detal.jpg`
  - `mural-las-pokoj-dziecka-pruszkow.jpg`
- Name the town only when the client agreed to it (§1); otherwise leave it out.
- **Concept images:** `<subject>-concept.jpg` (the existing convention, e.g.
  `hero-concept.jpg`), so they can never be mistaken for project photos.
- Describe what is in the photo; do not repeat keywords
  (`druk-scienny-warszawa-druk-na-scianie.jpg` is keyword stuffing).
- Keep the original camera file outside the repository; add only the exported
  file (sizes in `homepage-images.md`).

## 3. Alt text

Alt text is read aloud by screen readers and shown when an image fails to
load. It describes **what is on the wall**, in natural Polish.

- **Describe the content and the setting, briefly** (about 60–150 characters):
  - Good: *„Zielony motyw liści wydrukowany na ścianie salonu nad kanapą”*
  - Good: *„Logo firmy w kolorach marki na ścianie recepcji”*
  - Poor: *„druk ścienny warszawa mural na ścianę tanio”* (keywords, not a description)
  - Poor: *„zdjęcie”*, *„IMG_4021”*, *„realizacja 3”*
- Do not start with *„Zdjęcie…”* or *„Obraz…”*; screen readers already say it
  is an image.
- **Concept images:** say what the visualisation shows; the visible caption
  already says it is a visualisation. Do not describe a concept as a finished
  job (*„nasza realizacja…”*).
- Do not repeat a visible caption word for word; add what the caption does not say.
- **Decorative images** (pure texture or ornament that adds no information):
  `alt=""`. The CMYK colour bar is already hidden from screen readers.
- Name a client in the alt text only if the client agreed to be named.

## 4. Usage and quality

- Always use `Photo.astro` / `ConceptFigure.astro` (Astro's image pipeline):
  never a plain `<img>` with a file from `public/`. The components output
  AVIF/WebP at several widths, with width and height set to prevent layout
  shift.
- `sizes` must match the space the image really takes in the layout; the
  first image in the viewport gets `priority`, all others load lazily.
- **Portfolio photos** (approved crop strategy):
  - The files in `src/content/projects/` are byte-identical copies of the
    photos DrukujŚwiat supplied (`sourceFile` and `sha256` in each
    `project.json`, checked by `tests/portfolio.test.ts`). Never edit them;
    cropping, resizing and format conversion happen only on derived copies
    at build time.
  - Thumbnails sit on a white mat. Default: a 4:5 mat with a centred crop of
    the derived copy (`thumbnail: { frame: "portrait", fit: "cover" }`).
    Where a crop would cut lettering or a wide print, the photo is shown
    whole: `fit: "contain"` (inside the 4:5 mat) or `frame: "wide"` (a mat in
    the photo's own proportions).
  - The lightbox and project galleries always show the complete photograph,
    uncropped.
  - Photos taken while printing have `inProgress: true` and are labelled
    „W trakcie druku”; they are never described as finished.
  - Facts nobody has confirmed (client, town, date, dimensions, type) stay
    `null` in `facts` and are not displayed.
- Do not put text that matters (prices, contact details) inside images.
- The default social image is `public/og/drukujswiat-og-default.png`
  (source: `design/og/og-default.html`); it contains no photo at all. Pages
  can pass their own `ogImage` later, e.g. a real project photo.
