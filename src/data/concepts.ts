/**
 * Concept images (AI visualisations) and their alt texts – one place per slot.
 *
 * To replace an image: put the new file at the same path (sizes and safe
 * areas in docs/visual-assets.md), then update its `alt` here. The frames
 * on the pages have fixed aspect ratios, so the layout does not change.
 * Concept images are never used in the portfolio or as social images.
 */
import type { ImageMetadata } from 'astro';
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
  /** Still a temporary file (labelled placeholder or low-resolution preview). */
  temporary: boolean;
}

export const CONCEPTS = {
  /** Home hero. TEMPORARY PREVIEW at 1586 × 992 px; the final file is 3840 × 2400. */
  hero: {
    src: hero,
    alt: 'Wizualizacja: jasny loft z dużym abstrakcyjnym muralem w kolorach kobaltu, terakoty, szafranu, różu i zieleni na całej ścianie, przed nim drewniana ławka, rudy fotel i drzewko oliwne.',
    // The furniture sits low in this composition: keep it in the wide crops.
    position: '50% 60%',
    temporary: true,
  },
  /** Home "Dla firm", /druk-scienny/ "Dla kogo", /dla-firm/ identity section. */
  business: {
    src: business,
    alt: 'Wizualizacja: recepcja z ciemnym kontuarem i dużą geometryczną grafiką w pasy w kolorach niebieskim, turkusowym, żółtym i pomarańczowym na ścianie.',
    temporary: true,
  },
  /** Home "Dla domu", /druk-scienny/ "Dla kogo", /dla-domu/ style section. */
  home: {
    src: home,
    alt: 'Wizualizacja: przytulny salon z sofą, na ścianie za nią duży mural z motywem liści i kwiatów w odcieniach zieleni, różu i ochry.',
    temporary: true,
  },
  serviceHero: {
    src: serviceHero,
    alt: 'Wizualizacja: ściana z abstrakcyjnym muralem w kolorach brzoskwiniowym, niebieskim, czerwonym i zielonym – lewa część jest już wydrukowana, prawa zaznaczona jedynie przerywanym konturem projektu.',
    temporary: true,
  },
  serviceDetail: {
    src: serviceDetail,
    alt: 'Wizualizacja: fragment ściany z kolorową grafiką – żółtym i różowym kołem, zielonymi liśćmi i niebiesko-czerwonymi falami – doprowadzoną do framugi drzwi, z wolnym polem wokół włącznika światła.',
    temporary: true,
  },
  businessHero: {
    src: businessHero,
    alt: 'Wizualizacja: sala spotkań z drewnianym stołem i dwoma krzesłami, za nimi ściana z dużą grafiką w stylu identyfikacji marki – okrągły znak i szerokie fale w kolorach morskim, koralowym i żółtym.',
    temporary: true,
  },
  businessVenue: {
    src: businessVenue,
    alt: 'Wizualizacja: kawiarnia z ciemnym kontuarem, nad nim ściana z dużym muralem – liście, żółte i koralowe koło oraz fale w odcieniach morskim i granatowym.',
    temporary: true,
  },
  homeHero: {
    src: homeHero,
    alt: 'Wizualizacja: sypialnia z łóżkiem i nocną lampką, na ścianie za łóżkiem ciepły mural z łukami w kolorach terakoty, musztardy i szałwii oraz zielonymi liśćmi.',
    temporary: true,
  },
  homeKids: {
    src: homeKids,
    alt: 'Wizualizacja: pokój dziecięcy z niskim łóżkiem i szafką, na ścianie pastelowy krajobraz – zielone wzgórza, choinki, żółte słońce, chmury i czerwony balon.',
    temporary: true,
  },
} as const satisfies Record<string, ConceptImage>;
