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
import waterfall from '../assets/images/placeholders/waterfall.jpg';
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

export type ImageEntry = {
  src: ImageMetadata;
  alt: string;
  /** Focal point (CSS object-position) kept in view when the image is cropped. */
  focus?: string;
};

export const images = {

  // Homepage
  heroHome: { src: volcanoDusk, alt: 'A volcano catching the last light above dark, forested ridges', focus: '50% 40%' },
  invitation: { src: forestLight, alt: 'Sunlight falling in beams through tree ferns and tall forest' },
  expMovement: { src: forestWalker, alt: 'A person walking away along a narrow path between ferns' },
  expStillness: { src: shoreFigure, alt: 'A lone figure standing at the edge of a lake under a pink evening sky', focus: '60% 60%' },
  expFood: { src: meal, alt: 'A sliced loaf of bread on a wooden table, with clay bowls behind' },
  expWater: { src: lakeWader, alt: 'A person wading into a wide, calm lake at dusk', focus: '70% 60%' },
  expSilence: { src: mistyPines, alt: 'A line of conifers fading into fog' },
  expConnection: { src: embersDusk, alt: 'Embers glowing on a shore at dusk, with mountains beyond' },
  expSharing: { src: fireCamp, alt: 'A small fire glowing in a dark forest clearing', focus: '70% 60%' },
  dimWater: { src: waterfall, alt: 'A waterfall pouring into a rocky river' },
  dimEarth: { src: valley, alt: 'A forested valley under low cloud' },
  dimFire: { src: fireFlames, alt: 'Flames rising against the dark' },
  dimAir: { src: volcanoClouds, alt: 'A volcanic peak standing above a sea of cloud' },
  dimSilence: { src: lakeStill, alt: 'A dark, perfectly still lake reflecting forest and sky' },
  sanctuary: { src: volcanoLake, alt: 'A snow-capped volcano under a lens-shaped cloud, above a lake and a wooded island', focus: '50% 45%' },
  sanctuaryA: { src: thermalPool, alt: 'A pool of clear blue water surrounded by ferns', focus: '62% 70%' },
  sanctuaryB: { src: lakeReflection, alt: 'A calm lake reflecting clouds, with wooded islands and distant mountains' },
  story: { src: cabin, alt: 'A small wooden hut in open grassland below a snow-covered slope', focus: '62% 50%' },
  closing: { src: lakeSunset, alt: 'Sunset clouds reflected in a lake ringed by dark forest' },

  // Page openings and closings
  heroAirlines: { src: hillsHaze, alt: 'Layers of hills dissolving into golden haze at sunset' },
  closingAirlines: { src: embersDusk, alt: 'Embers glowing on a shore at dusk, with mountains beyond' },
  heroTherapies: { src: lakeMist, alt: 'Mist lying on still water at the edge of a forest' },
  closingTherapies: { src: stream, alt: 'Clear water running over rocks through thick forest' },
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
