/**
 * Illustrative images and their alt texts – one place per slot.
 *
 * Every page takes these images from here, never by direct import. Two kinds:
 *   visualisation – an AI visualisation, captioned
 *                   "Wizualizacja koncepcyjna – nie jest to realizacja DrukujŚwiat.";
 *   photo         – a downloaded photograph of someone else's interior, captioned
 *                   "Zdjęcie poglądowe – nie jest to realizacja DrukujŚwiat."
 *                   (pages pass `caption={conceptCaption(...)}`).
 * Neither is ever used in the portfolio, which holds only real DrukujŚwiat
 * project photos (src/content/projects/), or as a social image.
 *
 * Status (internal, not shown on the site):
 *   final    – the production file for this slot;
 *   preview  – the right picture for this slot, but below the recommended size
 *              (soft on large high-density screens); never upscaled;
 *   stand-in – temporary: another concept image is shown until this slot's own
 *              picture exists. `needed` says what that picture should show.
 * None of these blocks a production build. A missing file does: the imports
 * below fail the build, and the SEO check fails on any broken image reference.
 *
 * To give a stand-in slot its own picture: put the file in
 * src/assets/images/concepts/ (sizes in docs/visual-assets.md), import it
 * here, set `src`, `alt`, `position` (if needed) and `status`, and delete `needed`.
 */
import type { ImageMetadata } from 'astro';
import { INDEXABLE } from '@/config/indexing';
import hero from '@/assets/images/concepts/hero-concept.jpg';
import business from '@/assets/images/concepts/business-concept.jpg';
import businessHero from '@/assets/images/concepts/business-hero-concept.jpg';
import homeHero from '@/assets/images/concepts/home-hero-concept.jpg';
import homeKids from '@/assets/images/concepts/home-kids-concept.jpg';
import forestMural from '@/assets/images/concepts/forest-mural-concept.jpg';
import home from '@/assets/images/concepts/home-concept.jpg';
import businessVenue from '@/assets/images/concepts/business-venue-photo.jpg';
import businessIdentity from '@/assets/images/concepts/business-identity-photo.jpg';

export interface ConceptImage {
  src: ImageMetadata;
  alt: string;
  /** Focal point for cropped frames (CSS object-position); default centre. */
  position?: string;
  kind: 'visualisation' | 'photo';
  status: 'final' | 'preview' | 'stand-in';
  /** Stand-ins only: the dedicated picture this slot still needs. */
  needed?: string;
}

const CAPTIONS = {
  visualisation: 'Wizualizacja koncepcyjna – nie jest to realizacja\u00A0DrukujŚwiat.',
  photo: 'Zdjęcie poglądowe – nie jest to realizacja\u00A0DrukujŚwiat.',
} as const;

/** The visible caption for an image: says what it is and that it is not our project. */
export function conceptCaption(image: Pick<ConceptImage, 'kind'>): string {
  return CAPTIONS[image.kind];
}

/** Alt texts of images shown in more than one slot – one text per picture. */
const ALT = {
  hero: 'Wizualizacja: jasny loft z dużym abstrakcyjnym muralem w kolorach kobaltu, terakoty, szafranu, różu i zieleni na całej ścianie, przed nim drewniana ławka, rudy fotel i drzewko oliwne.',
  businessHero: 'Wizualizacja: przestronne, jasne wnętrze z oświetleniem szynowym, na całej ścianie abstrakcyjny mural z falistych plam w kolorach kobaltu, granatu, morskiej zieleni, musztardy, terakoty i beżu.',
  homeHero: 'Wizualizacja: ściana w jasnym pokoju pokryta abstrakcyjnym muralem z pionowych pasów i miękkich łuków w odcieniach kobaltu, turkusu, granatu, pomarańczu i brzoskwini.',
  forestMural: 'Wizualizacja: jasny pokój ze sztukaterią pod sufitem, na całej ścianie ilustracja lasu – lis, niedźwiadek, zające i jelonek wśród muchomorów, kwiatów i wysokich drzew; przed ścianą szary fotel i puf.',
} as const;

export const CONCEPTS = {
  /** Home hero. Preview at 1586 × 992 px; the final file is 3840 × 2400. */
  hero: {
    src: hero,
    alt: ALT.hero,
    // The furniture sits low in this composition: keep it in the wide crops.
    position: '50% 60%',
    kind: 'visualisation',
    status: 'preview',
  },
  /** Home "Dla firm", /druk-scienny/ "Dla kogo". 1344 × 768 px. */
  business: {
    src: business,
    alt: 'Wizualizacja: jasna recepcja biura z kamiennym kontuarem, na białej ścianie za nim duże logo przykładowej marki NOVA – granatowy znak z turkusowym kołem i pomarańczowym półkolem nad napisem.',
    kind: 'visualisation',
    status: 'preview',
  },
  /** Home "Dla domu", /druk-scienny/ "Dla kogo", /dla-domu/ style section. */
  home: {
    src: home,
    alt: 'Wizualizacja: jasny salon z białą sofą, na ścianie za nią duży abstrakcyjny mural z dynamicznych pociągnięć – czarnych linii oraz plam w kolorach turkusu, magenty, żółci i pomarańczu.',
    kind: 'visualisation',
    // 2000 × 2500 px section of a supplied 4096 × 4096 image; sharp at the sizes
    // shown, slightly soft at 100 % (the source appears upscaled by its maker).
    status: 'final',
  },
  /** /druk-scienny/ hero. */
  serviceHero: {
    src: homeHero,
    alt: ALT.homeHero,
    kind: 'visualisation',
    status: 'stand-in',
    needed: 'A wall being printed or just printed, the print clearly on the wall surface (3:2).',
  },
  /** /druk-scienny/ "Co można wydrukować" – fitting a design around doors, windows, switches. */
  serviceDetail: {
    src: forestMural,
    alt: ALT.forestMural,
    kind: 'visualisation',
    status: 'stand-in',
    needed: 'A wall print fitted around a door frame, window or light switch (4:5, safe for 4:3 and 3:2).',
  },
  /** /dla-firm/ hero. 1344 × 768 px. */
  businessHero: {
    src: businessHero,
    alt: ALT.businessHero,
    kind: 'visualisation',
    status: 'preview',
  },
  /** /dla-firm/ cafés, restaurants and shops. 2100 × 2625 px section of a 4080 × 3060 photo. */
  businessVenue: {
    src: businessVenue,
    alt: 'Zdjęcie poglądowe: ściana restauracji nad bordowymi kanapami pokryta rysunkową ilustracją – goście przy stolikach, para pijąca napój przez słomki, uśmiechnięty kelner z muszką, kufle piwa i psy.',
    kind: 'photo',
    status: 'final',
  },
  /** /dla-firm/ identity section ("Identyfikacja wizualna"). 1280 × 1600 px section of a 3000 × 1997 photo. */
  businessIdentity: {
    src: businessIdentity,
    alt: 'Zdjęcie poglądowe: strefa wypoczynku w biurze z brązowymi skórzanymi sofami, na ścianie za nimi pastelowa grafika z hasłem „Brighter Futures Together”, motywami pól, traktorów i tęczy oraz krótkimi hasłami firmy.',
    kind: 'photo',
    status: 'preview',
  },
  /** /dla-domu/ hero. 1376 × 768 px. */
  homeHero: {
    src: homeHero,
    alt: ALT.homeHero,
    kind: 'visualisation',
    status: 'preview',
  },
  /** /dla-domu/ children's rooms. 896 × 1152 px. */
  homeKids: {
    src: homeKids,
    alt: 'Wizualizacja: pokój dziecięcy z fotelikiem i pufą, na całej ścianie ilustracja leśnej polany – lis, sarny i zajączek wśród muchomorów, paproci i drzew, z gwiazdkami i ptakami między gałęziami.',
    kind: 'visualisation',
    status: 'preview',
  },
} as const satisfies Record<string, ConceptImage>;

// Production builds list what is still temporary (information only).
if (INDEXABLE) {
  const pending = Object.entries(CONCEPTS as Record<string, ConceptImage>)
    .filter(([, image]) => image.status !== 'final')
    .map(([slot, image]) => `${slot} (${image.status})`);
  if (pending.length > 0) console.warn(`[concepts] Temporary concept images: ${pending.join(', ')}.`);
}
