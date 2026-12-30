/**
 * The Yoga page: its photographs and film.
 *
 * Nothing here is invented. The photographs of the wooden hall were supplied
 * by Echo Vida; a slot that has none yet is `null`: the page then shows a
 * clearly marked empty frame (while `site.showPlaceholders` is on) or leaves
 * the slot out (when it is off). A stock picture is never shown as if it were
 * La Nave.
 *
 * TO CONFIRM: the supplied photographs of the octagonal wooden hall with the
 * painted floor are shown here as La Nave.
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
import naveCircleWide from '../assets/images/amrita/nave-circle-wide.jpg';
import navePaintedFloor from '../assets/images/amrita/nave-painted-floor.jpg';
import naveWindowsPractice from '../assets/images/amrita/nave-windows-practice.jpg';
import naveClassWindows from '../assets/images/amrita/nave-class-windows.jpg';
import mountainRoof from '../assets/images/amrita/mountain-roof.jpg';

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
    photo: {
      src: naveCircleWide,
      alt: 'A circle of people sitting on chairs and mats on a painted wooden floor, under a faceted timber roof with a central skylight',
      focus: '50% 45%',
    } as Photo | null,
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
      {
        subject: 'The interior and wooden floors',
        photo: {
          src: navePaintedFloor,
          alt: 'A large red rose painted across the wooden floor, with three people resting on mats beyond it',
          focus: '50% 60%',
        },
      },
      {
        subject: 'The floor-to-ceiling windows',
        photo: {
          src: naveWindowsPractice,
          alt: 'A person in a forward fold in front of tall windows that look out into green trees',
          focus: '50% 45%',
        },
      },
      {
        subject: 'The surrounding forest and natural views',
        photo: {
          src: mountainRoof,
          alt: 'A snow-dusted mountain rising above forest and the peak of an octagonal roof',
          focus: '52% 50%',
        },
      },
      {
        subject: 'Yoga sessions and group practices',
        photo: {
          src: naveClassWindows,
          alt: 'A yoga class in standing poses on mats, beside a long wall of windows',
          focus: '50% 50%',
        },
      },
    ] as NaveSlot[],
  },

  /** The two invitations that close the page (keys of data/images.ts). */
  invitations: {
    join: 'closingYoga' as ImageKey,
    organise: 'yogaB' as ImageKey,
  },
};
