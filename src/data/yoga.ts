/**
 * The Yoga page: its photographs and film.
 *
 * Nothing here is invented. No photograph of La Nave or of a yoga session has
 * been supplied yet, so every slot that needs one is `null`: the page then
 * shows a clearly marked empty frame (while `site.showPlaceholders` is on) or
 * leaves the slot out (when it is off). A stock picture is never shown as if
 * it were La Nave.
 *
 * To add a real photograph: put the file in src/assets/images/, import it
 * below and set the slot, for example
 *
 *   import naveInterior from '../assets/images/la-nave-interior.jpg';
 *   photo: { src: naveInterior, alt: 'Morning light on the wooden floor of La Nave' },
 *
 * Retreats and gatherings are not listed here: each one is a file in
 * src/content/gatherings/ (or an entry in the editor at /admin).
 */
import type { ImageMetadata } from 'astro';
import type { ImageKey } from './images';

import forestLight from '../assets/images/placeholders/forest-light.jpg';

export type Photo = {
  src: ImageMetadata;
  /** What the photograph shows, for people who cannot see it. */
  alt: string;
  /** Focal point (CSS object-position) kept in view when the image is cropped. */
  focus?: string;
};

export type NaveSlot = {
  /** What the photograph should show. Used as its caption. */
  subject: string;
  photo: Photo | null;
};

export const yoga = {
  /** The opening of the page. */
  hero: {
    /** Still photograph: a key of the registry in data/images.ts. */
    image: 'heroYoga' as ImageKey,
    /**
     * Optional film of a practice in nature or inside La Nave. Put the file in
     * public/video/ and set `src` to its address, e.g. '/video/yoga.mp4'.
     * It plays silently in a loop in place of the still, which stays as its
     * poster (and is all that is shown when motion is reduced).
     */
    video: {
      src: '',
      type: 'video/mp4',
    },
  },

  /** La Nave, the yoga shala. */
  nave: {
    /** The large, cinematic photograph of La Nave. */
    photo: null as Photo | null,
    /**
     * A landscape that holds the place of that photograph. It is only shown
     * while `site.showPlaceholders` is on, and always with a tag saying that
     * it is not La Nave.
     */
    standIn: {
      src: forestLight,
      alt: 'Sunlight falling in beams through forest',
      focus: '50% 42%',
    } as Photo,
    /** The small gallery: one photograph for each of these four subjects. */
    gallery: [
      { subject: 'The interior and wooden floors', photo: null },
      { subject: 'The floor-to-ceiling windows', photo: null },
      { subject: 'The surrounding forest and natural views', photo: null },
      { subject: 'Yoga sessions and group practices', photo: null },
    ] as NaveSlot[],
  },

  /** The two invitations that close the page (keys of data/images.ts). */
  invitations: {
    join: 'closingYoga' as ImageKey,
    organise: 'yogaB' as ImageKey,
  },
};
