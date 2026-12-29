/**
 * Site-wide configuration.
 *
 * Everything factual about Echo Vida lives here or in `src/content/`.
 * Empty strings mean "not supplied yet": the related interface element is
 * hidden or replaced by a neutral note. Nothing is invented to fill a gap.
 */

export const site = {
  name: 'Echo Vida',
  tagline: 'The art of becoming simple.',
  description:
    'Reconnect with nature, rediscover silence and experience what it means to be alive. Echo Vida is the voice of Amrita Zen, a sanctuary in Rupanco, Chile.',
  lang: 'en',

  /**
   * The line typed out over the homepage opening. Each entry is typed in one
   * go, with a short pause before the next; wrap a word in *asterisks* to set
   * it in italics.
   */
  heroLine: ['The art', 'of', 'becoming *simple.*'],

  sanctuary: {
    name: 'Amrita Zen',
    place: 'Rupanco',
    country: 'Chile',
  },

  founder: {
    name: 'Gianpiero Marini',
    knownAs: 'Piero',
  },

  /**
   * Contact details. Fill in as they are supplied.
   * `formEndpoint` comes from the PUBLIC_FORM_ENDPOINT environment variable.
   */
  contact: {
    email: '',
    phone: '',
    whatsapp: '',
    formEndpoint: import.meta.env.PUBLIC_FORM_ENDPOINT ?? '',
  },

  /** Full profile URLs, e.g. https://www.instagram.com/<account>/ */
  social: {
    instagram: '',
    youtube: '',
  },

  /**
   * Map shown on the Contact page (OpenStreetMap, loaded only on request).
   * The view frames Lago Rupanco as a whole. Add `marker` with the exact
   * coordinates of Amrita Zen once they are confirmed.
   */
  map: {
    bbox: [-72.82, -40.98, -72.18, -40.68] as [number, number, number, number],
    marker: null as null | { lat: number; lon: number },
    label: 'Lago Rupanco, Los Lagos Region, Chile',
  },

  /**
   * While true, sample entries (content files with `placeholder: true`) and
   * "to be supplied" notes are visible, each carrying a small tag.
   * Set to false to hide them all: empty collections then show a calm
   * "to be announced" state instead.
   */
  showPlaceholders: true,
};

export type NavItem = { label: string; href: string; note?: string };

/** Main navigation. Home is reached through the wordmark. */
export const nav: NavItem[] = [
  { label: "Buddha's Airlines", href: '/buddhas-airlines/', note: 'Journeys' },
  { label: 'Therapies', href: '/therapies/', note: 'Care' },
  { label: 'Spaces', href: '/spaces/', note: 'The sanctuary' },
  { label: 'Yoga', href: '/yoga/', note: 'Movement & breath' },
  { label: 'Art', href: '/art/', note: 'Expression' },
  { label: 'Echo Journal', href: '/journal/', note: "Piero's voice" },
  { label: 'About', href: '/about/', note: 'The story' },
  { label: 'Contact', href: '/contact/', note: 'Enquiries' },
];
