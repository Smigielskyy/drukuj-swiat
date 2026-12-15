/**
 * Concept images (AI visualisations) and their alt texts – one place per slot.
 *
 * To replace an image: put the new file at the same path (sizes and safe
 * areas in docs/visual-assets.md), then update its `alt`, `position` (if the
 * subject is off-centre) and `status` here – nothing else. The frames
 * on the pages have fixed aspect ratios, so the layout does not change.
 * Concept images are never used in the portfolio or as social images.
 */
import type { ImageMetadata } from 'astro';
import { INDEXABLE } from '@/config/indexing';
import hero from '@/assets/images/concepts/hero-concept.jpg';
import business from '@/assets/images/concepts/business-concept.jpg';
import home from '@/assets/images/concepts/home-concept.jpg';
import serviceHero from '@/assets/images/concepts/service-hero-concept.jpg';
import serviceDetail from '@/assets/images/concepts/service-detail-concept.jpg';
import businessHero from '@/assets/images/concepts/business-hero-concept.jpg';
import businessVenue from '@/assets/images/concepts/business-venue-concept.jpg';
import homeHero from '@/assets/images/concepts/home-hero-concept.jpg';
import homeKids from '@/assets/images/concepts/home-kids-concept.jpg';

export interface ConceptImage {
  src: ImageMetadata;
  alt: string;
  /** Focal point for cropped frames (CSS object-position); default centre. */
  position?: string;
  /**
   * placeholder: labelled stand-in ("PLACEHOLDER" in the picture) – blocks a production build;
   * preview:     the right picture, but below the final resolution;
   * final:       the production file.
   */
  status: 'placeholder' | 'preview' | 'final';
}

export const CONCEPTS = {
  /** Home hero. TEMPORARY PREVIEW at 1586 × 992 px; the final file is 3840 × 2400. */
  hero: {
    src: hero,
    alt: 'Wizualizacja: jasny loft z dużym abstrakcyjnym muralem w kolorach kobaltu, terakoty, szafranu, różu i zieleni na całej ścianie, przed nim drewniana ławka, rudy fotel i drzewko oliwne.',
    // The furniture sits low in this composition: keep it in the wide crops.
    position: '50% 60%',
    status: 'preview',
  },
  /** Home "Dla firm", /druk-scienny/ "Dla kogo", /dla-firm/ identity section. */
  business: {
    src: business,
    alt: 'Wizualizacja: jasna recepcja biura z kamiennym kontuarem, na białej ścianie za nim duże logo przykładowej marki NOVA – granatowy znak z turkusowym kołem i pomarańczowym półkolem nad napisem.',
    // 1344 × 768 px, below the final size: replace with a larger file when available.
    status: 'preview',
  },
  /** Home "Dla domu", /druk-scienny/ "Dla kogo", /dla-domu/ style section. */
  home: {
    src: home,
    alt: 'Wizualizacja: przytulny salon z sofą, na ścianie za nią duży mural z motywem liści i kwiatów w odcieniach zieleni, różu i ochry.',
    status: 'placeholder',
  },
  serviceHero: {
    src: serviceHero,
    alt: 'Wizualizacja: ściana z abstrakcyjnym muralem w kolorach brzoskwiniowym, niebieskim, czerwonym i zielonym – lewa część jest już wydrukowana, prawa zaznaczona jedynie przerywanym konturem projektu.',
    status: 'placeholder',
  },
  serviceDetail: {
    src: serviceDetail,
    alt: 'Wizualizacja: fragment ściany z kolorową grafiką – żółtym i różowym kołem, zielonymi liśćmi i niebiesko-czerwonymi falami – doprowadzoną do framugi drzwi, z wolnym polem wokół włącznika światła.',
    status: 'placeholder',
  },
  businessHero: {
    src: businessHero,
    alt: 'Wizualizacja: przestronne, jasne wnętrze z oświetleniem szynowym, na całej ścianie abstrakcyjny mural z falistych plam w kolorach kobaltu, granatu, morskiej zieleni, musztardy, terakoty i beżu.',
    // 1344 × 768 px, below the final size: replace with a larger file when available.
    status: 'preview',
  },
  businessVenue: {
    src: businessVenue,
    alt: 'Wizualizacja: kawiarnia z ciemnym kontuarem, nad nim ściana z dużym muralem – liście, żółte i koralowe koło oraz fale w odcieniach morskim i granatowym.',
    status: 'placeholder',
  },
  homeHero: {
    src: homeHero,
    alt: 'Wizualizacja: ściana w jasnym pokoju pokryta abstrakcyjnym muralem z pionowych pasów i miękkich łuków w odcieniach kobaltu, turkusu, granatu, pomarańczu i brzoskwini.',
    // 1376 × 768 px, below the final size: replace with a larger file when available.
    status: 'preview',
  },
  homeKids: {
    src: homeKids,
    alt: 'Wizualizacja: pokój dziecięcy z fotelikiem i pufą, na całej ścianie ilustracja leśnej polany – lis, sarny i zajączek wśród muchomorów, paproci i drzew, z gwiazdkami i ptakami między gałęziami.',
    // 896 × 1152 px, below the final size: replace with a larger file when available.
    status: 'preview',
  },
} as const satisfies Record<string, ConceptImage>;

// Labelled placeholders must never reach the public site: an approved
// production build (src/config/indexing.ts) stops while any are left.
const placeholders = Object.entries(CONCEPTS as Record<string, ConceptImage>)
  .filter(([, image]) => image.status === 'placeholder')
  .map(([slot]) => slot);
if (INDEXABLE && placeholders.length > 0) {
  throw new Error(
    `Concept images are still placeholders: ${placeholders.join(', ')}. ` +
      'Replace them (docs/visual-assets.md) before a production build.',
  );
}
