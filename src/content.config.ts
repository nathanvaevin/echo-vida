/**
 * Content model.
 *
 * Every list on the site (journal entries, programmes, therapies, spaces,
 * artworks, manually curated social posts) is a folder of files in
 * `src/content/`. Pages only read these collections, so content can be added,
 * edited, featured or unpublished without touching page code — by hand, or
 * through the editor at /admin (see public/admin/config.yml, which mirrors
 * these schemas).
 *
 * Shared flags:
 *   draft: true        → not published
 *   placeholder: true  → sample content, shown with a tag while
 *                        `site.showPlaceholders` is on, hidden otherwise
 */
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Editors often save an empty string for "nothing": treat it as absent. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), schema.optional());

const flags = {
  order: z.number().default(100),
  draft: z.boolean().default(false),
  placeholder: z.boolean().default(false),
};

const journal = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/journal' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /**
       * reflection → written article or essay
       * video      → short or long video from Piero
       * moment     → a short observation, quote or photograph
       * story      → featured, immersive presentation
       */
      type: z.enum(['reflection', 'video', 'moment', 'story']),
      date: z.coerce.date(),
      excerpt: optional(z.string()),
      author: z.string().default('Piero'),
      topics: z.array(z.string()).default([]),
      cover: optional(image()),
      coverAlt: optional(z.string()),
      /** Any YouTube URL (watch, youtu.be, shorts). */
      youtubeUrl: optional(z.url()),
      videoFormat: z.enum(['long', 'short']).default('long'),
      /** Link to the original Instagram post or Reel, when there is one. */
      instagramUrl: optional(z.url()),
      /** Large presentation at the top of the Journal. */
      featured: z.boolean().default(false),
      /** Shown in the Journal section of the homepage. */
      homepage: z.boolean().default(false),
      draft: flags.draft,
      placeholder: flags.placeholder,
    }),
});

const programmes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/programmes' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: optional(z.string()),
      image: optional(image()),
      imageAlt: optional(z.string()),
      /** Free-text facts. Each one is only displayed when supplied. */
      dates: optional(z.string()),
      duration: optional(z.string()),
      price: optional(z.string()),
      guidedBy: optional(z.string()),
      ...flags,
    }),
});

const therapies = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/therapies' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: optional(z.string()),
      image: optional(image()),
      imageAlt: optional(z.string()),
      duration: optional(z.string()),
      offeredBy: optional(z.string()),
      ...flags,
    }),
});

const spaces = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/spaces' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      dimension: z.enum(['water', 'earth', 'fire', 'air', 'silence']),
      summary: optional(z.string()),
      image: optional(image()),
      imageAlt: optional(z.string()),
      /** false → the space is announced but its details are still to be confirmed. */
      confirmed: z.boolean().default(true),
      ...flags,
    }),
});

const art = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/art' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      artist: optional(z.string()),
      year: optional(z.string()),
      medium: optional(z.string()),
      /** The artwork itself. Without it, an empty frame is shown. */
      image: optional(image()),
      imageAlt: optional(z.string()),
      /** Shape of the frame when no image is supplied. */
      format: z.enum(['portrait', 'landscape', 'square']).default('portrait'),
      ...flags,
    }),
});

/**
 * Manual fallback for Instagram and YouTube: used when API credentials are
 * not configured (see src/lib/instagram.ts and src/lib/youtube.ts).
 */
/** The JSON files hold `{ "items": [...] }` so the CMS can edit them as a list. */
const items = (text: string) => JSON.parse(text).items ?? [];

const instagramManual = defineCollection({
  loader: file('./src/content/social/instagram.json', { parser: items }),
  schema: z.object({
    id: z.string(),
    permalink: z.url(),
    caption: optional(z.string()),
    date: optional(z.coerce.date()),
    /** Path under /public or an absolute URL. */
    thumbnail: optional(z.string()),
    kind: z.enum(['post', 'reel']).default('post'),
    featured: z.boolean().default(false),
  }),
});

const youtubeManual = defineCollection({
  loader: file('./src/content/social/youtube.json', { parser: items }),
  schema: z.object({
    id: z.string(),
    url: z.url(),
    title: z.string(),
    description: optional(z.string()),
    date: optional(z.coerce.date()),
    format: z.enum(['long', 'short']).default('long'),
    featured: z.boolean().default(false),
  }),
});

export const collections = {
  journal,
  programmes,
  therapies,
  spaces,
  art,
  instagramManual,
  youtubeManual,
};
