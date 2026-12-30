/**
 * Image registry.
 *
 * Every photograph used by a page layout is named here by the job it does
 * ("heroHome", "dimWater", ...), not by what it shows. To replace a
 * placeholder with real photography, either
 *
 *   - overwrite the file in src/assets/images/placeholders/ (same name), or
 *   - add the new file under src/assets/images/, import it below and point
 *     the slot at it, updating `alt`.
 *
 * Images are resized, converted and lazy-loaded automatically by
 * components/Media.astro. Supply originals around 2600px on the long edge.
 *
 * All current files are temporary placeholders (see /credits): open-licence
 * photographs of southern Chile and elsewhere, NOT photographs of Amrita Zen.
 * Remove the matching line in placeholders/credits.json when one is replaced.
 *
 * Images that belong to content (journal covers, spaces, programmes, art)
 * are referenced from the content files themselves, not from here.
 */
import type { ImageMetadata } from 'astro';

import volcanoDusk from '../assets/images/placeholders/volcano-dusk.jpg';
import forestLight from '../assets/images/placeholders/forest-light.jpg';
import forestWalker from '../assets/images/placeholders/forest-walker.jpg';
import meal from '../assets/images/placeholders/meal.jpg';
import stream from '../assets/images/placeholders/stream.jpg';
import mistyPines from '../assets/images/placeholders/misty-pines.jpg';
import fireCamp from '../assets/images/placeholders/fire-camp.jpg';
import fireFlames from '../assets/images/placeholders/fire-flames.jpg';
import embersDusk from '../assets/images/placeholders/embers-dusk.jpg';
import shoreFigure from '../assets/images/placeholders/shore-figure.jpg';
import lakeWader from '../assets/images/placeholders/lake-wader.jpg';
import valley from '../assets/images/placeholders/valley.jpg';
import volcanoClouds from '../assets/images/placeholders/volcano-clouds.jpg';
import lakeStill from '../assets/images/placeholders/lake-still.jpg';
import volcanoLake from '../assets/images/placeholders/volcano-lake.jpg';
import thermalPool from '../assets/images/placeholders/thermal-pool.jpg';
import lakeReflection from '../assets/images/placeholders/lake-reflection.jpg';
import cabin from '../assets/images/placeholders/cabin.jpg';
import lakeSunset from '../assets/images/placeholders/lake-sunset.jpg';
import hillsHaze from '../assets/images/placeholders/hills-haze.jpg';
import lakeMist from '../assets/images/placeholders/lake-mist.jpg';
import lakeTurquoise from '../assets/images/placeholders/lake-turquoise.jpg';
import treeDawn from '../assets/images/placeholders/tree-dawn.jpg';
import forestBoardwalk from '../assets/images/placeholders/forest-boardwalk.jpg';
import hillsPink from '../assets/images/placeholders/hills-pink.jpg';
import bark from '../assets/images/placeholders/bark.jpg';
import forestMist from '../assets/images/placeholders/forest-mist.jpg';
import lakeHorizon from '../assets/images/placeholders/lake-horizon.jpg';
import forestCanopy from '../assets/images/placeholders/forest-canopy.jpg';
import lakeBlue from '../assets/images/placeholders/lake-blue.jpg';
import hearth from '../assets/images/placeholders/hearth.jpg';
import lifeCoffee from '../assets/images/placeholders/life-coffee.jpg';
import lifeCommute from '../assets/images/placeholders/life-commute.jpg';
import lifeOffice from '../assets/images/placeholders/life-office.jpg';
import lifeCar from '../assets/images/placeholders/life-car.jpg';
import lifeNight from '../assets/images/placeholders/life-night.jpg';
import lupinsWind from '../assets/images/placeholders/lupins-wind.jpg';
import handsSoil from '../assets/images/placeholders/hands-soil.jpg';
import fireCircle from '../assets/images/placeholders/fire-circle.jpg';

export type ImageEntry = {
  src: ImageMetadata;
  alt: string;
  /** Focal point (CSS object-position) kept in view when the image is cropped. */
  focus?: string;
};

export const images = {

  // Homepage: the start screen behind the logo
  start: { src: hillsHaze, alt: 'Low sun over wooded ridges fading into haze', focus: '50% 55%' },

  // Homepage: opening
  heroHome: { src: volcanoDusk, alt: 'A volcano catching the last light above dark, forested ridges', focus: '50% 40%' },
  heroLake: { src: lakeMist, alt: 'Mist lying on still water at the edge of a forest' },
  heroVolcano: { src: volcanoLake, alt: 'A snow-capped volcano above a lake and a wooded island', focus: '50% 45%' },
  heroHills: { src: hillsPink, alt: 'Mist between wooded hills under a pink sky' },
  heroSunset: { src: lakeSunset, alt: 'Sunset clouds reflected in a lake ringed by dark forest' },
  // The city the opening film leaves behind (stock photographs, heavily distorted)
  lifeCoffee: { src: lifeCoffee, alt: '' },
  lifeCommute: { src: lifeCommute, alt: '' },
  lifeOffice: { src: lifeOffice, alt: '' },
  lifeCar: { src: lifeCar, alt: '' },
  lifeNight: { src: lifeNight, alt: '' },

  // Homepage: how do we become simple?
  simpleMain: { src: lakeBlue, alt: 'Reeds at the edge of a wide blue lake, with wooded shores beyond' },
  expMovement: { src: forestWalker, alt: 'A person walking away along a narrow path between ferns' },
  expMovementB: { src: forestBoardwalk, alt: 'A wooden walkway leading through tall, mossy forest' },
  expStillness: { src: shoreFigure, alt: 'A lone figure standing at the edge of a lake under a pink evening sky', focus: '60% 60%' },
  expFood: { src: meal, alt: 'A sliced loaf of bread on a wooden table, with clay bowls behind' },
  expWater: { src: lakeWader, alt: 'A person wading into a wide, calm lake at dusk', focus: '70% 60%' },
  expWaterB: { src: thermalPool, alt: 'A pool of clear blue water surrounded by ferns', focus: '62% 70%' },
  expSilence: { src: mistyPines, alt: 'A line of conifers fading into fog' },
  expSilenceB: { src: forestMist, alt: 'Mist drifting through evergreen forest on a mountainside' },
  expConnection: { src: embersDusk, alt: 'Embers glowing on a shore at dusk, with mountains beyond' },
  expSharing: { src: fireCamp, alt: 'A small fire glowing in a dark forest clearing', focus: '70% 60%' },
  expSharingB: { src: hearth, alt: 'Logs burning in a brick fireplace' },

  // Homepage: the five dimensions (`…Lead` is the picture each one arrives through)
  dimWater: { src: lakeReflection, alt: 'A calm lake reflecting clouds, with wooded islands and distant mountains' },
  dimAirLead: { src: lupinsWind, alt: 'Purple lupins leaning in the wind in a meadow of long grass' },
  dimAir: { src: volcanoClouds, alt: 'A volcanic peak standing above a sea of cloud' },
  dimFireLead: { src: fireFlames, alt: 'Flames rising against the dark' },
  dimFire: { src: fireCircle, alt: 'People sitting around a fire at night, sparks rising into the dark', focus: '50% 62%' },
  dimEarthLead: { src: handsSoil, alt: 'Two hands pressing soil around a young plant' },
  dimEarth: { src: valley, alt: 'A forested valley under low cloud, with a mountain behind' },
  dimSilence: { src: lakeStill, alt: 'A dark, perfectly still lake reflecting forest and sky' },

  // Homepage: the paths, the story, the closing
  pathAirlines: { src: hillsHaze, alt: 'Layers of hills dissolving into golden haze at sunset' },
  pathTherapies: { src: stream, alt: 'Clear water running over rocks through thick forest' },
  pathYoga: { src: treeDawn, alt: 'First light over forested hills, framed by the silhouette of a tree' },
  pathArt: { src: bark, alt: 'Close view of the fibrous red bark of an old tree', focus: '70% 50%' },
  story: { src: cabin, alt: 'A small wooden hut in open grassland below a snow-covered slope', focus: '62% 50%' },
  closing: { src: lakeSunset, alt: 'Sunset clouds reflected in a lake ringed by dark forest' },

  // Page openings and closings
  heroAirlines: { src: hillsHaze, alt: 'Layers of hills dissolving into golden haze at sunset' },
  closingAirlines: { src: embersDusk, alt: 'Embers glowing on a shore at dusk, with mountains beyond' },
  heroTherapies: { src: lakeMist, alt: 'Mist lying on still water at the edge of a forest' },
  closingTherapies: { src: lakeWader, alt: 'A person wading into a wide, calm lake at dusk', focus: '70% 60%' },
  heroSpaces: { src: lakeTurquoise, alt: 'A pale turquoise lake under heavy cloud, with mountains beyond' },
  closingSpaces: { src: volcanoLake, alt: 'A snow-capped volcano above a lake and a wooded island' },
  heroYoga: { src: treeDawn, alt: 'First light over forested hills, framed by the silhouette of a tree' },
  yogaA: { src: forestBoardwalk, alt: 'A wooden walkway leading through tall, mossy forest' },
  yogaB: { src: hillsPink, alt: 'Mist between wooded hills under a pink sky' },
  closingYoga: { src: shoreFigure, alt: 'A lone figure standing at the edge of a lake under a pink evening sky', focus: '60% 60%' },
  heroArt: { src: bark, alt: 'Close view of the fibrous red bark of an old tree', focus: '70% 50%' },
  closingArt: { src: forestLight, alt: 'Sunlight falling in beams through forest' },
  heroJournal: { src: forestMist, alt: 'Mist drifting through evergreen forest on a mountainside' },
  closingJournal: { src: hillsPink, alt: 'Mist between wooded hills under a pink sky' },
  heroAbout: { src: lakeHorizon, alt: 'Lakes shining below a band of orange light after sunset' },
  aboutHistory: { src: forestCanopy, alt: 'Dense evergreen forest covering a mountainside' },
  closingAbout: { src: volcanoDusk, alt: 'A volcano catching the last light above dark ridges' },
  heroContact: { src: lakeSunset, alt: 'Sunset clouds reflected in a lake ringed by dark forest' },
  notFound: { src: mistyPines, alt: 'A line of conifers fading into fog' },
} satisfies Record<string, ImageEntry>;

export type ImageKey = keyof typeof images;

/** The photographs the homepage opening moves through, in order. The first is the one shown without JavaScript. */
export const heroSlides: ImageKey[] = ['heroHome', 'heroLake', 'heroVolcano', 'heroHills', 'heroSunset'];

/**
 * Moments of everyday life for the first seconds of the intro film, in the
 * order they are cut: up to five (more are ignored, fewer are repeated).
 */
export const lifeSlides: ImageKey[] = ['lifeCoffee', 'lifeCommute', 'lifeOffice', 'lifeCar', 'lifeNight'];

/**
 * A portrait of the founder, shown on the homepage beside the story of
 * Amrita Zen. Import the photograph above and set it here, for example
 * `{ src: pieroPortrait, alt: 'Gianpiero Marini' }`. While it is `null` a
 * clearly marked empty frame is shown instead: a portrait is never invented.
 */
export const founderPortrait: ImageEntry | null = null;
