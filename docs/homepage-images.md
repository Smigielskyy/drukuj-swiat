# Homepage conceptual images – specification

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
