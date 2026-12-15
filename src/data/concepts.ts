/**
 * Concept images (AI visualisations) and their alt texts – one place per slot.
 *
 * Every page takes its concept images from here, never by direct import.
 * Concept images are captioned as visualisations (ConceptFigure) and are
 * never used in the portfolio, which holds only real project photos
 * (src/content/projects/), or as social images.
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

export interface ConceptImage {
  src: ImageMetadata;
  alt: string;
  /** Focal point for cropped frames (CSS object-position); default centre. */
  position?: string;
  status: 'final' | 'preview' | 'stand-in';
  /** Stand-ins only: the dedicated picture this slot still needs. */
  needed?: string;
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
    status: 'preview',
  },
  /** Home "Dla firm", /druk-scienny/ "Dla kogo", /dla-firm/ identity section. 1344 × 768 px. */
  business: {
    src: business,
    alt: 'Wizualizacja: jasna recepcja biura z kamiennym kontuarem, na białej ścianie za nim duże logo przykładowej marki NOVA – granatowy znak z turkusowym kołem i pomarańczowym półkolem nad napisem.',
    status: 'preview',
  },
  /** Home "Dla domu", /druk-scienny/ "Dla kogo", /dla-domu/ style section. */
  home: {
    src: businessHero,
    alt: ALT.businessHero,
    status: 'stand-in',
    needed: 'Living room or bedroom: a large residential wall print, furniture secondary (4:5).',
  },
  /** /druk-scienny/ hero. */
  serviceHero: {
    src: homeHero,
    alt: ALT.homeHero,
    status: 'stand-in',
    needed: 'A wall being printed or just printed, the print clearly on the wall surface (3:2).',
  },
  /** /druk-scienny/ "Co można wydrukować" – fitting a design around doors, windows, switches. */
  serviceDetail: {
    src: forestMural,
    alt: ALT.forestMural,
    status: 'stand-in',
    needed: 'A wall print fitted around a door frame, window or light switch (4:5, safe for 4:3 and 3:2).',
  },
  /** /dla-firm/ hero. 1344 × 768 px. */
  businessHero: {
    src: businessHero,
    alt: ALT.businessHero,
    status: 'preview',
  },
  /** /dla-firm/ cafés, restaurants and shops. */
  businessVenue: {
    src: hero,
    alt: ALT.hero,
    status: 'stand-in',
    needed: 'Café, restaurant or shop: a large wall print behind a counter or seating (4:5).',
  },
  /** /dla-domu/ hero. 1376 × 768 px. */
  homeHero: {
    src: homeHero,
    alt: ALT.homeHero,
    status: 'preview',
  },
  /** /dla-domu/ children's rooms. 896 × 1152 px. */
  homeKids: {
    src: homeKids,
    alt: 'Wizualizacja: pokój dziecięcy z fotelikiem i pufą, na całej ścianie ilustracja leśnej polany – lis, sarny i zajączek wśród muchomorów, paproci i drzew, z gwiazdkami i ptakami między gałęziami.',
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
