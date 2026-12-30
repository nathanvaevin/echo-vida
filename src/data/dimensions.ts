import type { ImageKey } from './images';

/**
 * The five dimensions: the recurring visual and conceptual language of the site.
 * Each has a glyph (components/DimensionGlyph.astro), an image and its own way
 * of arriving on the homepage (components/home/Dimensions.astro).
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
  /** The place the dimension arrives at. */
  image: ImageKey;
  /**
   * The picture it arrives through on the homepage: the dawn sky before the
   * view, a bonfire before the temazcal, wet grass before the horses.
   */
  lead?: ImageKey;
  /**
   * A film to play in place of `image` on the homepage, e.g.
   * '/video/valhalla.mp4' (put the file in public/video/). It should be short,
   * silent and loop cleanly; `image` remains its poster and its fallback.
   */
  video?: string;
  /**
   * Limits the film to screens that match this media query, e.g.
   * '(orientation: portrait)' for a film shot upright: elsewhere the
   * photograph is shown.
   */
  videoMedia?: string;
  /** A named place shown beside the picture, e.g. 'Valhalla'. */
  place?: string;
};

export const dimensions: Dimension[] = [
  {
    id: 'water',
    name: 'Water',
    qualities: ['Movement', 'Renewal', 'Contrast'],
    found: 'Natural hot springs · Icy mountain pools · The lake',
    text: 'One drop, and then the whole lake. Natural hot springs, icy mountain pools and open water: step in, and the body remembers it is alive.',
    image: 'dimWater',
  },
  {
    id: 'earth',
    name: 'Earth',
    qualities: ['Grounding', 'Connection', 'Stability'],
    found: 'Ancient forest · Volcanoes · Mountains',
    text: 'Put a hand in the soil, then look up: ancient forest, volcanoes, and ground that has been here far longer than we have. It asks nothing, and steadies everything.',
    image: 'dimEarth',
    lead: 'dimEarthLead',
  },
  {
    id: 'fire',
    name: 'Fire',
    qualities: ['Warmth', 'Transformation', 'Community'],
    found: 'Temazcal · Evening hearths',
    text: 'The fire of the temazcal, a circle of people, an evening with nowhere else to be. Warmth is easier to share than to explain.',
    image: 'dimFire',
    lead: 'dimFireLead',
    // Filmed upright, at the same fire as the photograph
    video: '/video/fire-temazcal.mp4',
    videoMedia: '(orientation: portrait)',
  },
  {
    id: 'air',
    name: 'Air',
    qualities: ['Space', 'Freedom', 'Breath'],
    found: 'Mountain air · Open horizons',
    text: 'A gust through the flowers, clean mountain air and a wide horizon. Room to breathe fully, and to see things from a little further away.',
    image: 'dimAir',
    lead: 'dimAirLead',
    place: 'Valhalla',
  },
  {
    id: 'silence',
    name: 'Silence',
    qualities: ['Stillness', 'Listening', 'Presence'],
    found: 'Meditation · Awareness · Quiet hours',
    text: 'Not the absence of sound, but the chance to meet yourself and the place around you without needing to react.',
    image: 'dimSilence',
    video: '/video/silence-clouds.mp4',
  },
];

export const dimensionById = Object.fromEntries(dimensions.map((d) => [d.id, d])) as Record<
  DimensionId,
  Dimension
>;

/** The order the homepage moves through them: a drop, a gust, a flame, a hand in the earth, then stillness. */
export const dimensionJourney: DimensionId[] = ['water', 'air', 'fire', 'earth', 'silence'];
