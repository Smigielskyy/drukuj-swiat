/**
 * Contact page and form settings.
 *
 * The form posts to a PHP endpoint (public/api/kontakt.php) that runs on the
 * home.pl hosting; see docs/contact-form.md for the server setup.
 */
import { SITE } from '@/data/site';

export const CONTACT_FORM = {
  /** PHP endpoint, served from public/api/. */
  endpoint: '/api/kontakt.php',

  /**
   * Short privacy information shown under the form (GDPR art. 13). It needs
   * details only the owner can supply: who the data controller is and how
   * to reach them, the purpose and legal basis, how long messages are kept.
   * See docs/contact-form.md, "Information needed before publishing".
   *
   * Kept short on purpose: it names the purpose and points to the full
   * policy (linked after this text), where the controller's details are
   * given – the owner wants them on that page only. It states nothing that
   * is not confirmed.
   *
   * null = not supplied: nothing is shown, and an approved production build
   * stops with an error (src/pages/kontakt.astro). The policy page itself
   * still blocks a production build while it holds placeholders.
   */
  privacyNotice:
    'Dane z formularza wykorzystujemy, aby odpowiedzieć na Twoją wiadomość. Kto jest administratorem danych, jak długo je przechowujemy i jakie prawa Ci przysługują, opisuje' as
      | string
      | null,
} as const;

/** Messages after submitting; the same text is used with and without JavaScript. */
export const CONTACT_RESULTS = {
  sentTitle: 'Dziękujemy za wiadomość',
  sentText: 'Wiadomość została wysłana. Odpowiemy na adres e-mail podany w formularzu.',
  sendAnother: 'Napisz kolejną wiadomość',
  validation: 'Popraw zaznaczone pola i wyślij formularz ponownie.',
  validationNoScript:
    'Nie udało się wysłać wiadomości – sprawdź, czy wszystkie pola są wypełnione, a adres e-mail jest poprawny.',
  rateLimited: 'Z tego połączenia wysłano niedawno kilka wiadomości. Spróbuj ponownie później albo napisz bezpośrednio na',
  failed: 'Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę albo napisz bezpośrednio na',
  sending: 'Wysyłanie wiadomości…',
  /** The endpoint is switched off on the server (kontakt-config.php, 'enabled' => false). */
  disabled:
    'Formularz kontaktowy nie jest jeszcze aktywny i wiadomość nie została wysłana. Napisz do nas bezpośrednio na',
  disabledKeep: 'Wpisana treść została w formularzu – możesz ją skopiować do e-maila.',
} as const;

export const CONTACT_EMAIL = SITE.contact.email;
