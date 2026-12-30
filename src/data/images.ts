/**
 * Image registry.
 *
 * Every photograph used by a page layout is named here by the job it does
 * ("heroHome", "dimWater", ...), not by what it shows. To change one, add the
 * new file under src/assets/images/, import it below and point the slot at
 * it, updating `alt`.
 *
 * Images are resized, converted and lazy-loaded automatically by
 * components/Media.astro. Supply originals around 2600px on the long edge.
 *
 * Two kinds of photograph are used:
 *
 *   - `assets/images/amrita/`: photographs and film stills of the sanctuary,
 *     supplied by Echo Vida. Each is used once on the website.
 *   - `assets/images/placeholders/`: open-licence stock (see /credits), NOT
 *     photographs of Amrita Zen. Their entries are marked `stock: true`.
 *     Remove the matching line in placeholders/credits.json when the last use
 *     of one is replaced.
 *
 * Images that belong to content (journal covers, spaces, therapies, art)
 * are referenced from the content files themselves, not from here.
 */
import type { ImageMetadata } from 'astro';

// Amrita Zen (supplied photographs and film stills)
import meadowHouse from '../assets/images/amrita/meadow-house.jpg';
import lakeJetty from '../assets/images/amrita/lake-jetty.jpg';
import mountainAlpenglow from '../assets/images/amrita/mountain-alpenglow.jpg';
import dawnHouse from '../assets/images/amrita/dawn-house.jpg';
import sunsetSky from '../assets/images/amrita/sunset-sky.jpg';
import lakeDuskTrees from '../assets/images/amrita/lake-dusk-trees.jpg';
import buddhaMountain from '../assets/images/amrita/buddha-mountain.jpg';
import yogaDeckLunge from '../assets/images/amrita/yoga-deck-lunge.jpg';
import jettySilhouette from '../assets/images/amrita/jetty-silhouette.jpg';
import kitchenTableProduce from '../assets/images/amrita/kitchen-table-produce.jpg';
import beachJetty from '../assets/images/amrita/beach-jetty.jpg';
import fencePeak from '../assets/images/amrita/fence-peak.jpg';
import coupleLake from '../assets/images/amrita/couple-lake.jpg';
import temazcalGathering from '../assets/images/amrita/temazcal-gathering.jpg';
import poolReflection from '../assets/images/amrita/pool-reflection.jpg';
import meadowDew from '../assets/images/amrita/meadow-dew.jpg';
import horses from '../assets/images/amrita/horses.jpg';
import bonfireDusk from '../assets/images/amrita/bonfire-dusk.jpg';
import temazcalFireSunset from '../assets/images/amrita/temazcal-fire-sunset.jpg';
import dawnSky from '../assets/images/amrita/dawn-sky.jpg';
import meadowAraucarias from '../assets/images/amrita/meadow-araucarias.jpg';
import cloudRidge from '../assets/images/amrita/cloud-ridge.jpg';
import forestRoadWalkers from '../assets/images/amrita/forest-road-walkers.jpg';
import ponchosShore from '../assets/images/amrita/ponchos-shore.jpg';
import yogaHandstand from '../assets/images/amrita/yoga-handstand.jpg';
import craftTable from '../assets/images/amrita/craft-table.jpg';
import volcanoMeadow from '../assets/images/amrita/volcano-meadow.jpg';
import founderKitchen from '../assets/images/amrita/founder-kitchen.jpg';
import founderWindow from '../assets/images/amrita/founder-window.jpg';
import terraceLake from '../assets/images/amrita/terrace-lake.jpg';
import stairsLake from '../assets/images/amrita/stairs-lake.jpg';
import firepitLake from '../assets/images/amrita/firepit-lake.jpg';
import deckLake from '../assets/images/amrita/deck-lake.jpg';
import naveClassSkylight from '../assets/images/amrita/nave-class-skylight.jpg';
import hallGong from '../assets/images/amrita/hall-gong.jpg';
import logBuilders from '../assets/images/amrita/log-builders.jpg';
import lakeLogBench from '../assets/images/amrita/lake-log-bench.jpg';
import paintedFloor from '../assets/images/amrita/painted-floor.jpg';
import signAraucaria from '../assets/images/amrita/sign-araucaria.jpg';
import filmPosterStill from '../assets/images/amrita/film-poster.jpg';

// Stock (see /credits): not photographs of Amrita Zen
import shoreFigure from '../assets/images/placeholders/shore-figure.jpg';
import treeDawn from '../assets/images/placeholders/tree-dawn.jpg';
import mistyPines from '../assets/images/placeholders/misty-pines.jpg';
import lakeWader from '../assets/images/placeholders/lake-wader.jpg';
import lakeSunset from '../assets/images/placeholders/lake-sunset.jpg';
import hillsPink from '../assets/images/placeholders/hills-pink.jpg';
import volcanoLake from '../assets/images/placeholders/volcano-lake.jpg';
import forestCanopy from '../assets/images/placeholders/forest-canopy.jpg';
import volcanoDusk from '../assets/images/placeholders/volcano-dusk.jpg';
import lifeCoffee from '../assets/images/placeholders/life-coffee.jpg';
import lifeCommute from '../assets/images/placeholders/life-commute.jpg';
import lifeOffice from '../assets/images/placeholders/life-office.jpg';
import lifeCar from '../assets/images/placeholders/life-car.jpg';
import lifeNight from '../assets/images/placeholders/life-night.jpg';

export type ImageEntry = {
  src: ImageMetadata;
  alt: string;
  /** Focal point (CSS object-position) kept in view when the image is cropped. */
  focus?: string;
  /** True for open-licence stock: a picture that does not show Amrita Zen. */
  stock?: boolean;
};

export const images = {

  // Homepage: the start screen behind the logo
  start: { src: lakeDuskTrees, alt: 'The lake at dusk, seen between the dark branches of two trees', focus: '50% 55%' },

  // Homepage: opening
  heroHome: { src: meadowHouse, alt: 'A yellow house and a circle of wooden benches in a meadow above the lake, with araucaria trees and a mountain behind', focus: '50% 45%' },
  heroLake: { src: lakeJetty, alt: 'A narrow jetty reaching into a still, deep blue lake, with snow-capped mountains on the far shore', focus: '50% 40%' },
  heroVolcano: { src: mountainAlpenglow, alt: 'The summit of a mountain glowing pink in the last light, above dark forest', focus: '50% 37%' },
  heroSunset: { src: sunsetSky, alt: 'Orange and pink clouds streaming across the sky at sunset, above the silhouettes of trees', focus: '50% 60%' },
  heroDawn: { src: dawnHouse, alt: 'First sunlight on a mountain top, above a small house in a meadow still in blue shade', focus: '50% 44%' },
  // The city the opening film leaves behind (stock photographs, heavily distorted)
  lifeCoffee: { src: lifeCoffee, alt: '', stock: true },
  lifeCommute: { src: lifeCommute, alt: '', stock: true },
  lifeOffice: { src: lifeOffice, alt: '', stock: true },
  lifeCar: { src: lifeCar, alt: '', stock: true },
  lifeNight: { src: lifeNight, alt: '', stock: true },

  // Homepage: how do we become simple?
  simpleMain: { src: buddhaMountain, alt: 'A person sitting beside a stone Buddha at the edge of the forest, both facing the mountain', focus: '55% 55%' },
  expMovement: { src: yogaDeckLunge, alt: 'A person in a low lunge on a wooden deck, one arm raised to the sky, with the lake and mountains beyond', focus: '50% 70%' },
  expStillness: { src: jettySilhouette, alt: 'A figure standing at the end of a jetty, in silhouette against sunlight glittering on the lake', focus: '50% 45%' },
  expFood: { src: kitchenTableProduce, alt: 'A long kitchen table covered with tomatoes, strawberries, melons and greens', focus: '50% 72%' },
  expWater: { src: beachJetty, alt: 'A person walking across a sandy beach towards a small jetty and sunlit water', focus: '50% 75%' },
  expSilence: { src: fencePeak, alt: 'An old wooden fence running along an empty meadow towards a pointed, snow-streaked peak', focus: '50% 45%' },
  expConnection: { src: logBuilders, alt: 'Three people and a white dog sitting together in the grass among freshly cut poles', focus: '50% 62%' },
  expSharing: { src: temazcalGathering, alt: 'People gathering around a covered dome lodge in a clearing, under a pink evening sky', focus: '42% 55%' },

  // Homepage: the five dimensions (`…Lead` is the picture each one arrives through)
  dimWater: { src: poolReflection, alt: 'A channel of dark, still water reflecting the sky, with a bather at its far end, the lake and a pointed peak beyond', focus: '50% 52%' },
  dimAirLead: { src: dawnSky, alt: 'A clear blue sky at dawn above a line of mountains and treetops' },
  dimAir: { src: meadowAraucarias, alt: 'A person standing with arms spread wide in a meadow, facing araucaria trees, the lake and a mountain', focus: '50% 44%' },
  dimFireLead: { src: bonfireDusk, alt: 'A bonfire burning at blue dusk, sparks rising past dark trees', focus: '50% 66%' },
  dimFire: { src: temazcalFireSunset, alt: 'A fire burning in a pit in front of a blanket-covered dome lodge, under a pink sunset sky', focus: '50% 74%' },
  dimEarthLead: { src: meadowDew, alt: 'A sloping meadow wet with dew, with tall trees at its edge', focus: '50% 70%' },
  dimEarth: { src: horses, alt: 'Two grey horses grazing on a green meadow below an araucaria tree and forest in low cloud', focus: '50% 48%' },
  dimSilence: { src: cloudRidge, alt: 'Low cloud lying across a forested ridge, with a snowy summit just showing above it' },

  // Homepage: the paths, the story, the closing
  pathAirlines: { src: forestRoadWalkers, alt: 'Two people walking away along a gravel road through tall forest', focus: '50% 60%' },
  pathTherapies: { src: ponchosShore, alt: 'Two people wrapped in woven blankets sitting at the edge of the water, seen from behind', focus: '35% 50%' },
  pathYoga: { src: yogaHandstand, alt: 'A person in a headstand on a wooden deck, under a wide sky of scattered clouds', focus: '50% 72%' },
  pathArt: { src: craftTable, alt: 'People bent over paints, beads and jars at a long wooden table', focus: '50% 60%' },
  story: { src: volcanoMeadow, alt: 'A barn at the edge of a meadow of yellow flowers, below a steep, snow-streaked volcano', focus: '50% 62%' },
  closing: { src: terraceLake, alt: 'Two people in garden chairs on a terrace, looking out over the lake in evening light', focus: '93% 74%' },

  // Page openings and closings
  heroAirlines: { src: stairsLake, alt: 'A walker with a backpack going down wooden steps through ferns towards a turquoise lake', focus: '50% 44%' },
  closingAirlines: { src: firepitLake, alt: 'A fire burning in a stone pit beside sleeping mats laid out on the grass, with the lake beyond', focus: '50% 52%' },
  heroTherapies: { src: treeDawn, alt: 'A snow-capped volcano above dark, forested hills in low light, framed by the silhouette of a tree', stock: true },
  closingTherapies: { src: lakeWader, alt: 'A person wading into a wide, calm lake at dusk', focus: '70% 60%', stock: true },
  heroSpaces: { src: coupleLake, alt: 'Two people standing arm in arm on a stone terrace, seen from behind, looking over a rooftop and garden to the lake and the mountain', focus: '50% 42%' },
  closingSpaces: { src: deckLake, alt: 'A person leaning back in a chair on a wooden deck among trees, above the lake', focus: '50% 42%' },
  heroYoga: { src: naveClassSkylight, alt: 'A yoga class in downward-facing dog on a painted wooden floor, under a timber roof with a skylight', focus: '50% 48%' },
  yogaB: { src: lakeLogBench, alt: 'A long log bench on a lawn, looking out over the lake and low cloud', focus: '50% 70%' },
  closingYoga: { src: hallGong, alt: 'People sitting together in a wooden hall hung with prayer flags, a gong standing to one side', focus: '50% 55%' },
  heroArt: { src: paintedFloor, alt: 'A red flower and a bird painted across a polished wooden floor' },
  closingArt: { src: shoreFigure, alt: 'A lone figure standing at the edge of a lake under a pink evening sky', focus: '60% 60%', stock: true },
  heroJournal: { src: volcanoLake, alt: 'A snow-capped volcano above a lake and a wooded island', focus: '50% 45%', stock: true },
  closingJournal: { src: hillsPink, alt: 'Mist between wooded hills under a pink sky', stock: true },
  heroAbout: { src: signAraucaria, alt: 'A round carved wooden sign beside a fence and an araucaria tree, against the evening sky', focus: '45% 50%' },
  aboutHistory: { src: forestCanopy, alt: 'Dense evergreen forest covering a mountainside', stock: true },
  closingAbout: { src: volcanoDusk, alt: 'A volcano catching the last light above dark ridges', stock: true },
  heroContact: { src: lakeSunset, alt: 'Sunset clouds reflected in a lake ringed by dark forest', stock: true },
  notFound: { src: mistyPines, alt: 'A line of conifers fading into fog', stock: true },
} satisfies Record<string, ImageEntry>;

export type ImageKey = keyof typeof images;

/** The photographs the homepage opening moves through, in order. The first is the one shown without JavaScript. */
export const heroSlides: ImageKey[] = ['heroHome', 'heroLake', 'heroVolcano', 'heroSunset', 'heroDawn'];

/**
 * Moments of everyday life for the first seconds of the intro film, in the
 * order they are cut: up to five (more are ignored, fewer are repeated).
 */
export const lifeSlides: ImageKey[] = ['lifeCoffee', 'lifeCommute', 'lifeOffice', 'lifeCar', 'lifeNight'];

/** True when a registry slot holds stock rather than a photograph of the sanctuary. */
export const isStock = (key: ImageKey): boolean => (images[key] as ImageEntry).stock === true;

/**
 * A portrait of the founder, shown on the homepage beside the story of
 * Amrita Zen. Set it to `null` to show a clearly marked empty frame instead:
 * a portrait is never invented.
 *
 * TO CONFIRM: this photograph was supplied under the file name
 * "founder-kitchen". Check that it is the portrait Piero wishes to use.
 */
export const founderPortrait: ImageEntry | null = {
  src: founderKitchen,
  alt: 'Gianpiero Marini at the kitchen table, in a red wool hat, in front of a painted cupboard',
  focus: '50% 35%',
};

/**
 * A second photograph of the founder, shown on the About page (supplied under
 * the file name "founder-ceremony"). `null` shows the marked empty frame.
 */
export const founderAtHome: ImageEntry | null = {
  src: founderWindow,
  alt: 'Gianpiero Marini seated in an armchair with a white dog, below a wide window that frames the mountain',
  focus: '36% 50%',
};

/**
 * The still shown before the Amrita Zen film plays on the About page: a frame
 * of the film itself.
 */
export const filmPoster = filmPosterStill;
