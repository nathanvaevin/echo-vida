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

/**
 * Therapies: one file per category of practice (a "path"). The individual
 * practices of a category are listed inside its file, in `practices`.
 */
const therapies = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/therapies' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One sentence introducing the category. */
      summary: optional(z.string()),
      /** One or two sentences on the thinking behind it, shown when the category opens. */
      philosophy: optional(z.string()),
      image: optional(image()),
      imageAlt: optional(z.string()),
      /** Focal point kept in view when the image is cropped (CSS object-position), e.g. "50% 40%". */
      imageFocus: optional(z.string()),
      /** true → `image` is a stand-in, not a photograph of this practice at Amrita Zen. */
      imagePlaceholder: z.boolean().default(false),
      practices: z.preprocess(
        (v) => v ?? [],
        z.array(
          z.object({
            name: z.string(),
            /** One short, plain sentence: what the practice is. */
            description: optional(z.string()),
            /** Without an image, a marked empty frame is shown. */
            image: optional(image()),
            imageAlt: optional(z.string()),
            imagePlaceholder: z.boolean().default(false),
          }),
        ),
      ),
      ...flags,
    }),
});

/** A list that an editor may leave empty or absent. */
const listOf = <T extends z.ZodType>(item: T) => z.preprocess((v) => v ?? [], z.array(item));

const spaces = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/spaces' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** The line beside the name, e.g. "The heart of Echo Vida". */
      subtitle: optional(z.string()),
      /**
       * space     → a building or facility of Echo Vida: a chapter of the page
       * neighbour → accommodation on a neighbouring property, shown apart
       * nature    → a natural place around them: one quiet band near the end
       */
      kind: z.enum(['space', 'neighbour', 'nature']).default('space'),
      /** How a chapter is staged: warm (terracotta), quiet (sand) or open (forest). */
      look: z.enum(['warm', 'quiet', 'open']).default('quiet'),
      /** One or two opening sentences, set large. The rest of the text is the body of the file. */
      summary: optional(z.string()),
      /** The main photograph. Without one, a marked empty frame is shown. */
      image: optional(image()),
      imageAlt: optional(z.string()),
      /** The point kept in view when the photograph is cropped, e.g. "50% 30%". */
      imageFocus: optional(z.string()),
      /**
       * true → `image` is a stand-in and does not show this space. It carries a
       * tag saying so, and is left out when placeholders are switched off.
       */
      imageStandIn: z.boolean().default(false),
      /** Further photographs, in order: any number, including none. */
      gallery: listOf(
        z.object({
          image: image(),
          alt: optional(z.string()),
          caption: optional(z.string()),
        }),
      ),
      /** Heading above the gallery, e.g. "The rooms". */
      galleryTitle: optional(z.string()),
      /** What the space is used for. An "open" chapter shows these one at a time. */
      uses: listOf(z.string()),
      /** Named places within the space, e.g. La Nave. */
      places: listOf(
        z.object({
          name: z.string(),
          text: optional(z.string()),
          /** Where to read more, e.g. /yoga/ */
          href: optional(z.string()),
          linkLabel: optional(z.string()),
        }),
      ),
      /** What still has to be supplied: shown as a marked note while placeholders are on. */
      pending: optional(z.string()),
      /** For natural places: the dimension they belong to. */
      dimension: optional(z.enum(['water', 'earth', 'fire', 'air', 'silence'])),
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
 * Yoga: festivals, workshops, classes and retreats in Rupanco, shown on the
 * Yoga page. Only real gatherings belong here: an entry is listed as
 * "upcoming" only when it says so itself, and never once its date has passed.
 */
const gatherings = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/gatherings' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      kind: z.enum(['festival', 'workshop', 'class', 'retreat']),
      /** "upcoming" must be chosen deliberately: anything else is the past. */
      status: z.enum(['upcoming', 'past']).default('past'),
      /** First day, when known. Used for ordering and, without `when`, for display. */
      date: optional(z.coerce.date()),
      /** Free text shown instead of the date, e.g. "Summer 2019". */
      when: optional(z.string()),
      /** One short line. Shown for upcoming gatherings only. */
      summary: optional(z.string()),
      /** A photograph taken at the gathering. Without it, an empty frame is shown. */
      cover: optional(image()),
      coverAlt: optional(z.string()),
      /** Where to read more: an address on this site ("/journal/…") or elsewhere. */
      link: optional(z.string()),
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
  gatherings,
  instagramManual,
  youtubeManual,
};
