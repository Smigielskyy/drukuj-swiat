# Homepage conceptual images – specification

The homepage uses **three conceptual (AI-generated) images**. They illustrate
what direct-to-wall printing can look like. They are **not** DrukujŚwiat
projects and must never be used in the portfolio.

Current files are **labelled placeholders** (flat illustrations with a visible
`PLACEHOLDER` tag), created because no image generator was available in the
build environment. Replace each file **at the same path, with the same file
name** – no code changes are needed. Astro generates AVIF/WebP/JPG sizes at
build time.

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
| Size | **2400 × 1500 px** (16:10), JPG, sRGB, quality ~85, < 1 MB |
| Crops used | 21:9 (desktop), 3:2 (tablet), 4:5 (mobile) – **keep the key subject in the central 50 % of the frame**, with calm space at top and bottom |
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
| Size | **1800 × 2250 px** (4:5 portrait), JPG, sRGB, < 1 MB |
| Crops used | 4:5 (mobile, desktop), 4:3 (tablet) – keep the subject centred |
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
| Size | **1800 × 2250 px** (4:5 portrait), JPG, sRGB, < 1 MB |
| Crops used | 4:5 (mobile, desktop), 4:3 (tablet) – keep the subject centred |
| Subject | Beautiful contemporary living room. A large artistic wall mural or decorative graphic behind a sofa – botanical, illustrative or abstract. Warm, inviting, premium. |
| Alt (current) | Wizualizacja: przytulny salon z sofą, na ścianie za nią duży mural z motywem liści i kwiatów w odcieniach zieleni, różu i ochry. |

Prompt idea: *"Photorealistic interior photograph, warm contemporary living
room, oatmeal linen sofa with terracotta and sage cushions, oak floor, round
rug, floor lamp, the wall behind the sofa covered with a large botanical mural
printed directly on the wall – oversized leaves in greens with pink, ochre and
terracotta flowers, soft warm daylight, portrait orientation, editorial
interior photography, no text, no people."*
