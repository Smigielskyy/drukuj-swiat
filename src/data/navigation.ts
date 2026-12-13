/**
 * Site navigation. URLs follow the approved page structure; pages that are
 * not built yet will resolve to the 404 page until their stage is complete.
 */

export interface NavLink {
  label: string;
  href: string;
}

export const MAIN_NAV: readonly NavLink[] = [
  { label: 'Usługi', href: '/uslugi/' },
  { label: 'Dla firm', href: '/dla-firm/' },
  { label: 'Dla domu', href: '/dla-domu/' },
  { label: 'Realizacje', href: '/realizacje/' },
  { label: 'O nas', href: '/o-nas/' },
];

export const CONTACT_LINK: NavLink = { label: 'Kontakt', href: '/kontakt/' };

export const LEGAL_NAV: readonly NavLink[] = [{ label: 'Polityka prywatności', href: '/polityka-prywatnosci/' }];
