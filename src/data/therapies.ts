/**
 * The Therapies page: its words, and the pictures that open it and carry it
 * from one part to the next.
 *
 * The six categories of practice and the practices inside them are content:
 * one file each in `src/content/therapies/` (also editable at /admin).
 *
 * Titles are written in two parts; the second is set in italics.
 */
import type { ImageMetadata } from 'astro';
import type { ImageKey } from './images';

// Temporary placeholder (see /credits), not a photograph of Amrita Zen.
import valley from '../assets/images/placeholders/valley.jpg';

type Title = { lead: string; accent: string };
type Picture = { src: ImageMetadata; alt: string; focus?: string };

export const therapiesPage = {
  meta: {
    title: 'Therapies',
    description:
      'Different paths, one intention. Six families of practice at Amrita Zen, on the shores of Lake Rupanco: traditional practices, bodywork, inner exploration, energy work and water.',
  },

  opening: {
    label: 'Therapies',
    title: { lead: 'Different paths.', accent: 'One intention.' } as Title,
    intro:
      'Healing, reconnection and transformation take many forms. Through ancient practices, bodywork, energy work and conscious exploration, we invite you to discover what resonates with you.',
    /** Still image: a key of the registry in data/images.ts. Also the poster of the film. */
    image: 'heroTherapies' as ImageKey,
    /**
     * Optional film of a therapeutic experience at Rupanco, shown instead of
     * the still image. Put the file in `public/video/` and give its path here,
     * e.g. '/video/therapies.mp4'. It plays silently, in a loop, and never when
     * the visitor prefers reduced motion. Leave empty to show the image.
     */
    video: '',
    cue: 'Explore the practices',
  },

  explore: {
    label: 'Explore the practices',
    title: { lead: 'Six paths,', accent: 'one at a time.' } as Title,
    intro: 'Each path gathers a small family of practices, and each is a different way in.',
    /** Shown only when the paths can be opened (with JavaScript and motion). */
    hint: 'Choose a path to open it.',
    empty:
      'The practices offered at Amrita Zen will be introduced here soon. In the meantime, you are welcome to ask.',
  },

  philosophy: {
    label: 'The philosophy behind healing',
    title: { lead: 'There is no single path', accent: 'back to yourself.' } as Title,
    text: 'Every person arrives with a different story, different needs and different intentions. These practices offer different ways to reconnect with the body, explore the mind, find stillness and experience a deeper relationship with life.',
    /** The picture that opens out between the practices and this section. */
    image: {
      src: valley,
      alt: 'A forested valley under low cloud, with a mountain behind',
      focus: '50% 62%',
    } as Picture,
    note: 'Therapies at Echo Vida accompany medical care and never replace it. If you have a health condition, please speak with your doctor before taking part.',
  },

  closing: {
    label: 'Find your path',
    title: { lead: 'Your journey begins with', accent: 'an intention.' } as Title,
    text: 'Explore the practices, discover what resonates and find the experiences that support your personal journey.',
    cta: 'Make an enquiry',
    href: '/contact/',
    image: 'closingTherapies' as ImageKey,
  },
};
