/**
 * Service overview – what DrukujŚwiat prints, as described in the project
 * brief. Reused by the homepage and (later) the Services page.
 * Descriptions are deliberately factual: no invented technical claims.
 */

export interface Service {
  title: string;
  description: string;
}

export const SERVICES: readonly Service[] = [
  {
    title: 'Obrazy i grafiki dekoracyjne',
    description:
      'Murale, ilustracje, motywy roślinne, abstrakcje i fotografie – wydrukowane bezpośrednio na ścianie, w wybranym miejscu i rozmiarze.',
  },
  {
    title: 'Logo i identyfikacja marki',
    description:
      'Logotypy, hasła i elementy identyfikacji wizualnej na ścianach biur, recepcji, sklepów i lokali usługowych.',
  },
  {
    title: 'Grafika do biur i wnętrz komercyjnych',
    description:
      'Aranżacje przestrzeni pracy, sal spotkań, korytarzy i stref obsługi klienta – spójne z charakterem firmy.',
  },
  {
    title: 'Projekty na indywidualne zamówienie',
    description:
      'Twój własny projekt, zdjęcie lub pomysł, który dopasujemy do konkretnej ściany i wnętrza.',
  },
];
