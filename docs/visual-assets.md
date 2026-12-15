# Final visual assets – production plan

Source of truth for the final concept images (AI-generated visualisations).
It replaces the "Prompt idea" sections of [`homepage-images.md`](homepage-images.md);
the slot sizes and crops listed there remain valid. General rules:
[`image-guidelines.md`](image-guidelines.md).

## Status

| Slot | File | Current file | Status |
|---|---|---|---|
| Home hero | `hero-concept.jpg` | 1586 × 992 | **Temporary preview** of the approved composition. It does **not** meet the final 3840 × 2400 size (soft on large high-density screens). Replace at the same path. |
| Home hero, phones | `hero-concept-mobile.jpg` | – | Optional, not supplied (phones show the centre crop of the hero). |
| Home "Dla firm", `/druk-scienny/` "Dla kogo" (`business`) | `business-concept.jpg` | 1344 × 768 | **Preview**: reception wall with a sample logo ("NOVA", a made-up brand). Below the minimum size. |
| `/dla-firm/` identity section (`businessIdentity`) | `business-identity-photo.jpg` | 1280 × 1600 | **Preview, photo**: office lounge with a slogan wall (section of `incoming-images/firma2.jpg`). Below the minimum size, sharp at the size shown. |
| `/dla-firm/` hero | `business-hero-concept.jpg` | 1344 × 768 | **Preview**: full-wall abstract mural in a bright, empty commercial space. Below the minimum size. |
| `/dla-domu/` hero | `home-hero-concept.jpg` | 1376 × 768 | **Preview**: full-wall abstract mural (converted from the supplied PNG to JPEG, no resizing). Below the minimum size. |
| `/dla-domu/` children's rooms | `home-kids-concept.jpg` | 896 × 1152 | **Preview**: forest-animal mural in a child's room. Below the minimum size. |
| Home / service / residential (`home`) | `home-concept.jpg` | 2000 × 2500 | **Final**: living room with an abstract splash mural (section of `incoming-images/sypialnia2.jpg`; the source appears upscaled, slightly soft at 100 %). |
| `/druk-scienny/` hero (`serviceHero`) | – (needs `service-hero-concept.jpg`) | shows `home-hero-concept.jpg` | **Stand-in.** Needed: a wall being printed or just printed, the print clearly on the wall surface (3:2). |
| `/druk-scienny/` detail (`serviceDetail`) | – (needs `service-detail-concept.jpg`) | shows `forest-mural-concept.jpg` | **Stand-in.** Needed: a print fitted around a door frame, window or light switch (4:5, safe for 4:3 and 3:2). |
| `/dla-firm/` venues (`businessVenue`) | `business-venue-photo.jpg` | 2100 × 2625 | **Final, photo**: restaurant wall with a cartoon illustration (section of `incoming-images/mural2.jpg`, cropped to leave out the restaurant's name). |

The previews are AI visualisations supplied in December 2026; none of them was upscaled by us. `incoming-images/pokoj_dzieciecy_2.jpg` is byte-identical to `home-kids-concept.jpg`, so no copy was added. The second forest-animal image (`forest-mural-concept.jpg`) stands in for the `/druk-scienny/` detail, a page that does not show the children's-room image.

**Two kinds of image** (`kind` in the registry):
- *visualisation* – AI-generated, captioned „Wizualizacja koncepcyjna – nie jest to realizacja DrukujŚwiat.”;
- *photo* – a downloaded photograph of someone else's interior (`-photo.jpg`), captioned „Zdjęcie poglądowe – nie jest to realizacja DrukujŚwiat.”, so it is never presented as a visualisation or as our work. A test checks that every use passes this caption.

Neither kind is ever used in the portfolio; a test compares file contents to make sure.

**Licences – not verified.** The images in `incoming-images/` were downloaded; their source and licence are not recorded. Before launch, confirm for each image in use where it came from and that its licence allows commercial use on a website. For the two photos (`mural2.jpg`, `firma2.jpg`), also consider the rights in what they show: the mural artwork in the restaurant and the other company's slogans and logos (`firma2.jpg`). A stock licence for the photo usually does not cover those.

**Stand-ins** show another concept image until a slot gets its own picture. They are chosen so that no page shows the same picture twice. The labelled "PLACEHOLDER" drawings used before were removed (they remain in git history).

Each slot's `status` in `src/data/concepts.ts` (`final` / `preview` / `stand-in`) is internal bookkeeping and is never shown on the site. None of them blocks a production build: an approved production build only lists the slots that are not final. What does fail the build is a missing file (an unresolved import) or any broken image reference in the built pages (`missing-asset` in the SEO check).

## 1. Inventory

**Real portfolio photographs – keep, never edit, never mixed with concepts**
`src/content/projects/*/` (18 photos, SHA-256 checked by tests). Used on
`/realizacje/`, the project page, the photo strips on the home and service pages, and `/o-nas/`
(hero photo and strip). Not part of this plan.

**Temporary concept images – all nine carry a visible `PLACEHOLDER` label**
(`src/assets/images/concepts/`):

| File | Shown on | Frame crops |
|---|---|---|
| `hero-concept.jpg` (temporary preview, 1586 × 992) | Home hero (full width, LCP) | 4:5 phone · 3:2 tablet · 21:9 desktop (max 75 % of screen height) |
| `business-concept.jpg` | Home "Dla firm", `/druk-scienny/` "Dla kogo" | 4:5 · 4:3 (768–1023 px) |
| `business-identity-photo.jpg` (photo) | `/dla-firm/` identity section | 4:5 |
| `home-concept.jpg` | Home "Dla domu", `/druk-scienny/` "Dla kogo", `/dla-domu/` style section | 4:5 · 4:3 (768–1023 px) |
| `service-hero-concept.jpg` | `/druk-scienny/` hero (LCP) | 4:3 · 3:2 |
| `service-detail-concept.jpg` | `/druk-scienny/` "Projekt pod ścianę" | 4:3 · 3:2 · 4:5 (focus 40 % from top) |
| `business-hero-concept.jpg` | `/dla-firm/` hero (LCP) | 4:3 · 16:9 · 21:9 |
| `business-venue-photo.jpg` (photo) | `/dla-firm/` cafés and shops | 4:5 |
| `home-hero-concept.jpg` | `/dla-domu/` hero (LCP) | 4:3 · 3:2 |
| `home-kids-concept.jpg` | `/dla-domu/` children's rooms | 4:5 |

Reuse: `business-concept` and `home-concept` each appear on three pages, in summary
sections, which is intentional. **`/o-nas/` needs no generated image**: it is
the one page that should show only genuine work, and it already uses a real photo.

## 2. Final image list

Ten files: the nine existing slots plus one optional phone version of the hero.
Deliver **JPG, sRGB, quality 85–92** at the recommended size. AI tools
usually output 1–2 MP, so upscale with a good upscaler *before* delivery and
check that fine lines stay crisp. The site never upscales: it only makes
smaller AVIF/WebP/JPG copies.

| # | File (in `src/assets/images/concepts/`) | Recommended | Minimum | Ratio | Placement |
|---|---|---|---|---|---|
| 1 | `hero-concept.jpg` | **3840 × 2400** | 3200 × 2000 | 16:10 | Home hero |
| 1b | `hero-concept-mobile.jpg` *(optional, recommended)* | **1600 × 2000** | 1290 × 1612 | 4:5 | Home hero, phones < 640 px |
| 2 | `business-concept.jpg` | 2000 × 2500 | 1800 × 2250 | 4:5 | Home / service / business |
| 3 | `home-concept.jpg` | 2000 × 2500 | 1800 × 2250 | 4:5 | Home / service / residential |
| 4 | `service-hero-concept.jpg` | 2400 × 1600 | 2000 × 1334 | 3:2 | `/druk-scienny/` hero |
| 5 | `service-detail-concept.jpg` | 2000 × 2500 | 1800 × 2250 | 4:5 | `/druk-scienny/` detail |
| 6 | `business-hero-concept.jpg` | 2560 × 1600 | 2280 × 1425 | 16:10 | `/dla-firm/` hero |
| 7 | `business-venue-photo.jpg` | 2000 × 2500 | 1800 × 2250 | 4:5 | `/dla-firm/` venues |
| 7b | `business-identity-photo.jpg` | 2000 × 2500 | 1800 × 2250 | 4:5 | `/dla-firm/` identity section |
| 8 | `home-hero-concept.jpg` | 2400 × 1600 | 2000 × 1334 | 3:2 | `/dla-domu/` hero |
| 9 | `home-kids-concept.jpg` | 2000 × 2500 | 1800 × 2250 | 4:5 | `/dla-domu/` children |

Only the home hero needs a separate phone version: in its 4:5 phone frame a
16:10 image keeps just the middle 50 % of its width. Every other slot crops by
≤ 20 % and is covered by the safe areas below.

**Safe areas** (keep the mural's focal shapes and the furniture inside):
- #1: the central 50 % of the width and the central 45 % of the height. The edges are cropped on
  very wide screens, so make them a calm continuation of wall, floor and ceiling.
- #2, #3: the central 60 % of the height (4:3 tablet crop).
- #4, #8: the central 85 % of the width.
- #5: the band between 15 % and 65 % of the height.
- #6: the central 69 % of the height and the central 83 % of the width.

## 3. Shared style block (append to every prompt)

> Photorealistic editorial interior photograph, shot on a full-frame camera,
> 24–35 mm lens, eye level, natural daylight with soft shadows, true-to-life
> colours. The wall artwork is printed directly onto a smooth painted plaster
> wall: the fine wall texture shows subtly through the ink and the print is matte (no
> gloss, no sheen), with crisp clean edges where it meets the ceiling, corners,
> skirting and switches. One continuous image, **no wallpaper seams, panels or
> overlaps, no frame, not a canvas, not a screen**. The artwork is the hero of
> the picture: rich, saturated, artistic. The interior is characterful and
> warm, not grey and not sterile. **No text, letters, numbers, logos,
> watermarks, signatures, people, animals, printers, machines, tools or
> ladders.**

Negative prompt (where the tool supports one): *text, lettering, typography,
logo, watermark, signature, people, faces, hands, printer, machine, robot,
ladder, wallpaper seams, panel joints, framed poster, canvas, TV screen,
glossy wall, distorted perspective, warped furniture, oversaturated HDR, CGI
look, cartoon, grey sterile interior, stock photo.*

## 4. Prompts

**1. Home hero (16:10, 3840 × 2400)**
Wide shot of a bright, generous loft-style living space with tall ceilings,
warm white walls, wide light-oak floorboards and large windows to the left out
of frame. The entire back wall, from floor to ceiling, carries a monumental contemporary
abstract mural: big overlapping organic forms in deep cobalt blue,
terracotta, saffron yellow, magenta-pink and emerald green, cut through by a few
confident fine black lines, like a large gallery painting. In front, small in the
frame for scale: a low walnut bench, a sculptural lounge chair in rust bouclé
and a large potted olive tree. The composition is centred on the mural; the
outer 25 % on each side shows calm wall, floor and ceiling. Late-morning
sunlight casts soft window shadows across the floor.

**1b. Home hero – phone (4:5, 1600 × 2000)**
The same space and the same mural as #1, recomposed vertically: the camera is a little
closer, and the mural's boldest cluster of forms fills the upper two-thirds, with
the lounge chair and olive tree at the lower right. The palette and light match #1
exactly, so the two read as the same room.

**2. Business (4:5, 2000 × 2500)**
A premium reception area of a modern creative company: a sculpted dark-oak
reception desk with a travertine top, a terrazzo floor and two brass pendant lamps.
The full wall behind the desk carries a bold architectural supergraphic: large
sweeping diagonal bands of ultramarine, teal, signal orange and sunflower
yellow, with a big abstract black circular emblem (no letters, not a real
logo). Keep the desk and the emblem in the middle of the frame vertically. A tall
plant at one side. Polished, confident, colourful.

**3. Home (4:5, 2000 × 2500)**
A warm contemporary living room: a deep oatmeal linen sofa with terracotta and
sage cushions, a round wool rug, an oak coffee table with a ceramic vase, and a brass floor
lamp. The wall behind the sofa is covered edge to edge with a lush botanical
mural: oversized monstera and banana leaves in layered greens, coral and
blush-pink blossoms, ochre seed pods and a hint of a warm peach sky. Keep the sofa and
the mural's densest foliage in the middle of the frame vertically. Golden
afternoon light.

**4. Service hero (3:2, 2400 × 1600)**
A bright, empty room with a smooth white plaster wall and a light-oak floor. On
the wall is a large, vivid abstract mural in cobalt, terracotta, saffron, pink
and deep green, **two-thirds finished**: the left part is complete and vibrant,
and the right third shows only a faint thin pencil outline of the same shapes on
the bare wall, so you can see how the image is built up on the wall itself. A low
charcoal bench for scale. No equipment, no people.

**5. Service detail (4:5, 2000 × 2500)**
A close-up of a smooth wall beside a light-oak door frame. A colourful printed
graphic (big green leaves, saffron and pink circles, cobalt and terracotta
waves) runs right up to the door frame with a razor-clean edge and leaves a
neat unprinted margin around a white light switch, set about 40 % from the top. Side
light reveals the subtle wall texture under the matte print. Macro-level detail,
shallow depth of field at the edges.

**6. Business hero (16:10, 2560 × 1600)**
A premium open-plan office meeting area: a long light-oak table, charcoal
chairs, black linear pendant lamps and polished concrete. The whole back wall
carries a dramatic brand-style supergraphic: wide flowing ribbons of deep
teal, coral and saffron sweeping across the wall, anchored by a large abstract
black circular mark (no letters). Keep the table and the graphic's core in the
central two-thirds. Glass partitions at one side, daylight. Energetic but
professional.

**7. Business venue (4:5, 2000 × 2500)**
A cosy contemporary café: a dark-green tiled counter with a pale stone top, two
ceramic cups, a small espresso-bar plant and opal globe pendant lamps. The wall
behind the counter carries a joyful mural: a big coral sun, a saffron circle,
large tropical leaves, and teal and navy waves on a warm peach ground. No menu
boards, no signage, no text. Warm daylight from a shopfront window.

**8. Residential hero (3:2, 2400 × 1600)**
A calm, stylish bedroom: a low oak bed with layered linen in cream, rust and
olive, a ceramic bedside lamp and a woven bench at the foot. The wall behind the
bed carries a large mural of overlapping soft arches in terracotta, mustard,
sage and dusty rose, a pale sun and a few big leaf silhouettes in deep green.
Soft morning light. Keep the bed and the arches within the central 85 % of the
width.

**9. Children's room (4:5, 2000 × 2500)**
A serene, tasteful modern child's bedroom (not cartoonish): a low wooden house-bed
with light-blue bedding, a mustard storage box and a few wooden toys. The wall
carries a gentle illustrated landscape: rolling sage hills, small pine forests, a
winding river, a warm yellow sun, soft clouds and a coral hot-air balloon on a
cream sky. The style is painterly, like a children's book illustration, but
original. **No characters from existing films or books, no animals with faces,
no text.**

## 5. Acceptance check on delivery

Before an image goes live, check it at full size for:
- dimensions at or above the minimum, sRGB;
- no text, letters, logos or watermarks, including tiny ones in corners or on objects;
- no AI artefacts: warped furniture legs, melted plants, impossible perspective;
- that the artwork reads as printed *on* the wall (no seams, frame or sheen);
- that the focal content sits inside the safe areas.

Then the images go into their slots (§6). The `alt` texts in the pages are rewritten
to describe the new pictures, the "Wizualizacja koncepcyjna…" captions stay,
and the site is rebuilt and checked for sharpness, page weight and layout at all
widths.

## 6. Replacement checklist (per image)

All concept images and their alt texts are defined in one place,
`src/data/concepts.ts` (`CONCEPTS`); the pages only reference them. Every
frame has a fixed aspect ratio, so a new file never changes the layout.

1. Run the check: `npm run check:image -- <slot> <file> [previewDir]` (slots:
   `hero`, `heroMobile`, `business`, `home`, `serviceHero`, `serviceDetail`,
   `businessHero`, `businessVenue`, `homeHero`, `homeKids`). It checks format, size,
   ratio and sRGB and writes centred crop previews. Then look at the image at 100 %:
   no text, logos or watermarks; no AI artefacts; no wallpaper seams.
2. Save it as JPG (sRGB, quality 90–95, not upscaled by us) in
   `src/assets/images/concepts/` under the slot's file name (§2). For a slot that
   already has its own file, overwrite it; for a stand-in slot, add the file.
3. In `src/data/concepts.ts`:
   - for a stand-in slot, import the new file and point the slot's `src` at it,
     and delete `needed`;
   - write the slot's `alt` (starting with "Wizualizacja:");
   - set `position` if the subject is off-centre;
   - set `status`: `'final'` if it meets the recommended size, otherwise `'preview'`.
4. `npm run build` (type check, SEO check) and `npm test`.
5. Check each page where the slot appears (§1) at 375, 768, 1440 and 2560 px:
   crop, sharpness and the caption „Wizualizacja koncepcyjna…”.
6. Update the Status table above, then commit.

For the home hero's phone version: add `hero-concept-mobile.jpg` (4:5); it is used
below 640 px automatically.

## 7. Technical support (already in place)

- `Photo.astro` / `ConceptFigure.astro`: AVIF + WebP + JPG fallback via the
  Astro image pipeline (sharp, no extra dependency), with srcsets up to the size each slot can use,
  never upscaled. Every slot sets `sizes`, has an aspect-ratio frame (no layout
  shift) and a `bg-mist` placeholder while loading. Images below the fold are
  `loading="lazy"`; the hero of each page is `eager` + `fetchpriority="high"`,
  so the browser's preload scanner finds it early without a separate `<link rel=preload>`.
- Home hero srcset reaches 3840 px once the source is that large.
- **Art direction (new):** `Photo` / `ConceptFigure` accept an optional
  `artDirection` source. `HomeHero` uses
  `hero-concept-mobile.jpg` for screens < 640 px automatically once that file exists
  (`import.meta.glob`, so it needs no code change).
- **Phone sizes fix (new):** until a phone version exists, the home hero uses
  `sizes="(min-width: 640px) 100vw, 200vw"`. The 4:5 phone crop of a 16:10
  image needs twice the screen width in pixels; with `100vw` it was picked at
  half the needed resolution and looked soft.
