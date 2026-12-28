import type { ImageKey } from './images';

/**
 * The five dimensions: the recurring visual and conceptual language of the site.
 * Each has a glyph (components/DimensionGlyph.astro), an image slot and its own
 * motion behaviour (see `.dim--<id>` in components/home/Dimensions.astro).
 */
export type DimensionId = 'water' | 'earth' | 'fire' | 'air' | 'silence';

export type Dimension = {
  id: DimensionId;
  name: string;
  /** What the dimension stands for. */
  qualities: string[];
  /** Where it is met at the sanctuary. */
  found: string;
  /** One short editorial paragraph. */
  text: string;
  image: ImageKey;
};

export const dimensions: Dimension[] = [
  {
    id: 'water',
    name: 'Water',
    qualities: ['Movement', 'Renewal', 'Contrast'],
    found: 'Heated pools · Cold mountain water · The lake',
    text: 'Warm pools under open sky, cold pools fed by the mountain, and the lake beyond. Step in, and the body remembers it is alive.',
    image: 'dimWater',
  },
  {
    id: 'earth',
    name: 'Earth',
    qualities: ['Grounding', 'Connection', 'Stability'],
    found: 'Mountains · Volcanoes · Forest · Wildlife',
    text: 'Volcanoes on the horizon, forest all around, and ground that has been here far longer than we have. It asks nothing, and steadies everything.',
    image: 'dimEarth',
  },
  {
    id: 'fire',
    name: 'Fire',
    qualities: ['Warmth', 'Transformation', 'Community'],
    found: 'Fireplaces · Evenings together',
    text: 'A fire, a circle of people, an evening with nowhere else to be. Warmth is easier to share than to explain.',
    image: 'dimFire',
  },
  {
    id: 'air',
    name: 'Air',
    qualities: ['Space', 'Freedom', 'Breath'],
    found: 'Mountain air · Open horizons',
    text: 'Fresh mountain air and a wide horizon. Room to breathe fully, and to see things from a little further away.',
    image: 'dimAir',
  },
  {
    id: 'silence',
    name: 'Silence',
    qualities: ['Stillness', 'Listening', 'Presence'],
    found: 'Meditation · Awareness · Quiet hours',
    text: 'Not the absence of sound, but the chance to meet yourself and the place around you without needing to react.',
    image: 'dimSilence',
  },
];

export const dimensionById = Object.fromEntries(dimensions.map((d) => [d.id, d])) as Record<
  DimensionId,
  Dimension
>;
