# Conceptual images – specification (homepage and service pages)

> **Alt texts now live in `src/data/concepts.ts`**; the "Alt (current)" rows below are historical.
> The home hero is currently a temporary 1586 × 992 preview of the final composition.
>
> **Final production:** prompts, recommended sizes and the delivery check are in
> [`visual-assets.md`](visual-assets.md). The slot sizes and crops below are still valid.

The homepage uses **three conceptual (AI-generated) images**. They illustrate
what direct-to-wall printing can look like. They are **not** DrukujŚwiat
projects and must never be used in the portfolio.

Current files are **labelled placeholders** (flat illustrations with a visible
`PLACEHOLDER` tag), created because no image generator was available in the
build environment. Replace each file **at the same path, with the same file
name** – no code changes are needed. Astro generates AVIF/WebP/JPG sizes at
build time.

Supply the **highest-quality original** you have, at least the minimum size
below. The site never upscales: it only generates the smaller sizes it needs
(up to 3840 px wide for the hero and 1440 px for the two section images), so
a source that is too small ends up soft on large high-density (Retina) screens.

## Rules (apply to all three)

- Original, newly generated images only. No stock photos, no images of real
  businesses, no recognisable logos, brand names, text or people's faces.
- Interior architecture neutral and calm (off-white, light grey, natural wood,
  charcoal accents) – **the wall artwork carries the colour**: rich, saturated,
  artistic, clearly painted/printed *on the wall surface* (not a framed poster,
  not a screen).
- Realistic, natural daylight, eye-level camera, no heavy vignettes or filters.
- On the website every image is captioned
  "Wizualizacja koncepcyjna – nie jest to realizacja DrukujŚwiat."
- After replacing, check that the `alt` text in the code still describes the
  new image (see below) and update it if needed.

## 1. Hero – `src/assets/images/concepts/hero-concept.jpg`

| | |
|---|---|
| Size | **3840 × 2400 px** recommended (16:10) – minimum **3200 × 2000 px**. JPG, sRGB, quality ~85 (the original can be 2–4 MB; the site serves compressed AVIF/WebP) |
| Why so large | The image is full-width: 1440 px screens at 2× need 2880 px, 1920 px screens at 2× need 3840 px |
| Crops used | 4:5 (mobile), 3:2 (tablet), 21:9 (desktop). On wide screens the height is capped at 75 % of the screen (max 704 px), which gives a panorama of about 2.7:1 at 1920 px and 3.6:1 at 2560 px |
| Safe area | Keep the key subject (the mural's main shapes) inside the **central 50 % of the width and central 45 % of the height**. Everything outside is cropped at some screen size, so let it be calm continuation of the wall, floor and ceiling |
| Subject | Bright, premium contemporary interior (gallery-like living space or loft). One large wall covered by a bold, artistic, colourful mural – abstract organic shapes or expressive contemporary art. Minimal furniture in front (low bench, plant) to show scale. |
| Alt (current) | Wizualizacja: jasne wnętrze z dużym, kolorowym muralem abstrakcyjnym wydrukowanym na całej ścianie, przed nim niska ławka i roślina w donicy. |

Prompt idea: *"Photorealistic interior photograph, bright minimalist loft with
off-white walls and light oak floor, one entire wall covered with a vibrant
abstract mural printed directly on the plaster – large organic shapes in
terracotta, saffron, cobalt blue, pink and deep green, fine black line work;
low charcoal bench and a potted plant in front, soft natural daylight,
eye-level wide shot, editorial architecture photography, no text, no logos,
no people."*

## 2. Business – `src/assets/images/concepts/business-concept.jpg`

| | |
|---|---|
| Size | **2000 × 2500 px** recommended (4:5 portrait) – minimum **1800 × 2250 px**. JPG, sRGB |
| Why | Shown up to 552 px wide on desktop (1104 px at 2×) and 712 px on tablet (1424 px at 2×) |
| Crops used | 4:5 (mobile, desktop), 4:3 (tablet) – the 4:3 crop keeps only the **central 60 % of the height**, so keep the desk and the wall graphic inside it |
| Subject | Premium modern office reception or commercial interior. A large, bold wall graphic or supergraphic (geometric, branding-style shapes – **no readable logo or company name**). Professional, elegant atmosphere. |
| Alt (current) | Wizualizacja: recepcja z ciemnym kontuarem i dużą geometryczną grafiką w pasy w kolorach niebieskim, turkusowym, żółtym i pomarańczowym na ścianie. |

Prompt idea: *"Photorealistic interior photograph, premium modern office
reception, charcoal reception desk, polished concrete floor, pendant lamps,
the wall behind covered with a large bold geometric supergraphic printed
directly on the wall – diagonal bands of cobalt blue, teal, saffron yellow and
orange with a black circular motif, no letters or logos, soft daylight,
portrait orientation, editorial architecture photography, no people."*

## 3. Home – `src/assets/images/concepts/home-concept.jpg`

| | |
|---|---|
| Size | **2000 × 2500 px** recommended (4:5 portrait) – minimum **1800 × 2250 px**. JPG, sRGB |
| Why | Shown up to 552 px wide on desktop (1104 px at 2×) and 712 px on tablet (1424 px at 2×) |
| Crops used | 4:5 (mobile, desktop), 4:3 (tablet) – the 4:3 crop keeps only the **central 60 % of the height**, so keep the sofa and the mural's focal area inside it |
| Subject | Beautiful contemporary living room. A large artistic wall mural or decorative graphic behind a sofa – botanical, illustrative or abstract. Warm, inviting, premium. |
| Alt (current) | Wizualizacja: przytulny salon z sofą, na ścianie za nią duży mural z motywem liści i kwiatów w odcieniach zieleni, różu i ochry. |

Prompt idea: *"Photorealistic interior photograph, warm contemporary living
room, oatmeal linen sofa with terracotta and sage cushions, oak floor, round
rug, floor lamp, the wall behind the sofa covered with a large botanical mural
printed directly on the wall – oversized leaves in greens with pink, ochre and
terracotta flowers, soft warm daylight, portrait orientation, editorial
interior photography, no text, no people."*

---

# Service page `/druk-scienny/` – images

The service page (`src/pages/druk-scienny.astro`) uses **two new placeholders**
made for it, and reuses `business-concept.jpg` and `home-concept.jpg` (§2 and
§3 above) in the "Dla kogo" section. The rules above apply here too: they are
visualisations only, always captioned, never portfolio material.

The placeholders are flat illustrations with a visible `PLACEHOLDER` tag.
Their source is `design/concepts/service-placeholders.html`. Replace each file
**at the same path, with the same name**, then update the `alt` text in
`src/pages/druk-scienny.astro` if the new image shows something different.

**Do not show a printer or other equipment** until DrukujŚwiat confirms which
device and technology it uses. The images must not suggest technical
capabilities that have not been confirmed, such as printing on brick, glass,
façades, very large heights or white ink.

## 4. Service hero – `src/assets/images/concepts/service-hero-concept.jpg`

| | |
|---|---|
| Size | **2400 × 1600 px** recommended (3:2), minimum **2000 × 1334 px**. JPG, sRGB |
| Why | Shown up to 820 px wide on desktop (1640 px at 2×) and full container width on tablets (up to ~1440 px at 2×) |
| Crops used | 4:3 (mobile), 3:2 (from 640 px). The 4:3 crop removes about 6 % on each side, so keep the subject inside the **central 85 % of the width** |
| Subject | The idea of "a picture created on the wall itself". A calm, bright interior wall where a colourful mural is **partly finished**: one part complete, the rest shown only as a faint pencil or chalk outline of the design. No machine, no people. |
| Alt (current) | Wizualizacja: ściana z abstrakcyjnym muralem w kolorach brzoskwiniowym, niebieskim, czerwonym i zielonym – lewa część jest już wydrukowana, prawa zaznaczona jedynie przerywanym konturem projektu. |

Prompt idea: *"Photorealistic interior photograph, bright minimalist room
with an off-white plaster wall and light oak floor; the wall shows a large
vibrant abstract mural printed directly on the plaster, the left two thirds
finished in terracotta, cobalt blue, saffron, pink and deep green, the right
third only a faint thin pencil outline of the same shapes on the bare wall;
low charcoal bench in front for scale, soft daylight, eye-level, editorial
architecture photography, no people, no equipment, no text, no logos."*

## 5. Service detail – `src/assets/images/concepts/service-detail-concept.jpg`

| | |
|---|---|
| Size | **2000 × 2500 px** recommended (4:5 portrait), minimum **1800 × 2250 px**. JPG, sRGB |
| Why | Shown up to 448 px wide on desktop (≈900 px at 2×) and full container width on tablets in a 3:2 crop (up to ~1440 px at 2×) |
| Crops used | 4:3 (mobile), 3:2 (tablet), 4:5 (desktop). The 3:2 crop keeps only about the **central 50 % of the height**, focused at 40 % from the top: keep the switch and the edge of the graphic there |
| Subject | A close-up showing that the graphic is planned around the wall: a colourful botanical or abstract print that runs up to a door frame and leaves a neat clear margin around a light switch. |
| Alt (current) | Wizualizacja: fragment ściany z kolorową grafiką – żółtym i różowym kołem, zielonymi liśćmi i niebiesko-czerwonymi falami – doprowadzoną do framugi drzwi, z wolnym polem wokół włącznika światła. |

Prompt idea: *"Photorealistic close-up interior photograph, portrait
orientation, part of a smooth off-white wall next to a light oak door frame,
a colourful graphic printed directly on the wall – large green leaves,
saffron and pink circles, cobalt and terracotta waves – ending cleanly at
the door frame and leaving a tidy unprinted margin around a white light
switch, soft side daylight, editorial interior photography, no people, no
text."*

---

# Business page `/dla-firm/` – images

`src/pages/dla-firm.astro` uses **two new placeholders** and reuses
`business-concept.jpg` (§2) next to the "Identyfikacja wizualna" section.
Their source is `design/concepts/business-placeholders.html`. Replace each
file at the same path, with the same name, and update the `alt` text in the
page if needed.

These images show **possible uses**, not DrukujŚwiat clients or projects. Show
**no readable logos, brand names or text**: use abstract, logo-like marks
only. As on the service page, show no printer and nothing that suggests
unconfirmed capabilities (exteriors, glass, extreme heights).

## 6. Business hero – `src/assets/images/concepts/business-hero-concept.jpg`

| | |
|---|---|
| Size | **2400 × 1500 px** recommended (16:10), minimum **2280 × 1425 px**. JPG, sRGB |
| Why | Shown at container width: up to 1136 px on desktop (≈2270 px at 2×) |
| Crops used | 4:3 (mobile), 16:9 (from 640 px), 21:9 (from 1024 px). The 21:9 crop keeps only the **central 69 % of the height** and the 4:3 crop the **central 83 % of the width**: keep the wall graphic and table inside both |
| Subject | Premium meeting room or open-plan office. The back wall carries a large brand-style supergraphic: an abstract circular mark and sweeping bands of colour. Table and chairs for scale. No people. |
| Alt (current) | Wizualizacja: sala spotkań z drewnianym stołem i dwoma krzesłami, za nimi ściana z dużą grafiką w stylu identyfikacji marki – okrągły znak i szerokie fale w kolorach morskim, koralowym i żółtym. |

Prompt idea: *"Photorealistic interior photograph, premium modern meeting
room, light oak table and charcoal chairs, polished concrete floor, black
pendant lamps; the whole back wall covered with a bold brand supergraphic
printed directly on the wall – an abstract black circular emblem and wide
sweeping bands of deep teal, coral and saffron yellow; no letters, no
readable logo, soft daylight, eye-level wide shot, editorial architecture
photography, no people."*

## 7. Business venue – `src/assets/images/concepts/business-venue-concept.jpg`

| | |
|---|---|
| Size | **2000 × 2500 px** recommended (4:5 portrait), minimum **1800 × 2250 px**. JPG, sRGB |
| Why | Shown up to 552 px wide on desktop (1104 px at 2×) and at full container width on tablets (up to ~1440 px at 2×) |
| Crops used | 4:5 at all sizes |
| Subject | A café or restaurant: a colourful mural on the wall behind the counter, with pendant lamps and a few cups or a plant to show it is a working venue. No people, no menu text. |
| Alt (current) | Wizualizacja: kawiarnia z ciemnym kontuarem, nad nim ściana z dużym muralem – liście, żółte i koralowe koło oraz fale w odcieniach morskim i granatowym. |

Prompt idea: *"Photorealistic interior photograph, portrait orientation,
cosy contemporary café, dark counter with a light stone top, two cups and a
small plant, black pendant lamps; the wall behind covered with a large
colourful mural printed directly on the wall – big green leaves, a coral sun,
a saffron circle and waves of teal and navy on a warm peach background; no
text, no menu boards, no logos, warm daylight, editorial interior
photography, no people."*

---

# Residential page `/dla-domu/` – images

`src/pages/dla-domu.astro` uses **two new placeholders** and reuses
`home-concept.jpg` (§3) in the "Twój styl" section. Their source is
`design/concepts/home-placeholders.html`. Replace each file at the same path,
with the same name, and update the `alt` text in the page if needed.

These images show **possible uses**, not DrukujŚwiat projects. Show no
people (especially no children), no printer, and nothing that suggests
unconfirmed capabilities or properties (e.g. "washable" surfaces).

## 8. Residential hero – `src/assets/images/concepts/home-hero-concept.jpg`

| | |
|---|---|
| Size | **2400 × 1600 px** recommended (3:2), minimum **2000 × 1500 px**. JPG, sRGB |
| Why | Shown up to 552 px wide on desktop (1104 px at 2×) and at full container width on tablets (up to ~1440 px at 2×) |
| Crops used | 4:3 (mobile and from 1024 px), 3:2 (640–1023 px). The 4:3 crop keeps the **central 83 % of the width** of a 16:10 source: keep the bed and the mural's focal area inside it |
| Subject | Warm, calm contemporary bedroom. A mural behind the bed – soft arches, sun and leaves in terracotta, mustard, sage and green. Bedding and a bedside lamp for scale. |
| Alt (current) | Wizualizacja: sypialnia z łóżkiem i nocną lampką, na ścianie za łóżkiem ciepły mural z łukami w kolorach terakoty, musztardy i szałwii oraz zielonymi liśćmi. |

Prompt idea: *"Photorealistic interior photograph, warm contemporary bedroom,
linen bedding in cream and terracotta, oak bedside table with a small lamp,
the wall behind the bed covered with a large mural printed directly on the
wall – overlapping soft arches in terracotta, mustard and sage, a pale sun
and big green leaves; soft morning daylight, eye-level, editorial interior
photography, no people, no text."*

## 9. Children's room – `src/assets/images/concepts/home-kids-concept.jpg`

| | |
|---|---|
| Size | **2000 × 2500 px** recommended (4:5 portrait), minimum **1800 × 2250 px**. JPG, sRGB |
| Why | Shown up to 552 px wide on desktop (1104 px at 2×) and at full container width on tablets (up to ~1440 px at 2×) |
| Crops used | 4:5 at all sizes |
| Subject | A calm, tasteful child's room (not loud or cartoonish): a landscape mural – soft hills, trees, sun, clouds and a hot-air balloon – above a low bed, with a toy or storage box. No children, no characters from existing films or books, no text. |
| Alt (current) | Wizualizacja: pokój dziecięcy z niskim łóżkiem i szafką, na ścianie pastelowy krajobraz – zielone wzgórza, choinki, żółte słońce, chmury i czerwony balon. |

Prompt idea: *"Photorealistic interior photograph, portrait orientation,
serene modern child's bedroom, low wooden bed with light blue bedding, a
mustard storage box and a red ball; the wall covered with a gentle
illustrated landscape printed directly on the wall – rolling sage-green
hills, small pine trees, a warm yellow sun, white clouds and a coral hot-air
balloon on a cream background; soft daylight, editorial interior
photography, no people, no text, no copyrighted characters."*
