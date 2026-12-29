/**
 * Optional soundscapes. Sound is OFF by default and only starts after a
 * visitor chooses one.
 *
 * Each soundscape is synthesised in the browser by `src/scripts/sound.ts`
 * (`synth` names the recipe). To replace one with a real field recording, put
 * a seamless loop in `public/audio/` and set `src`, e.g. `src: '/audio/forest.mp3'`.
 * Add, remove or reorder entries freely.
 */
export type Soundscape = {
  id: string;
  label: string;
  synth: 'lakeside' | 'forest' | 'water' | 'rain' | 'wind' | 'fire';
  src?: string;
};

/** The soundscape that starts when sound is switched on during the homepage opening. */
export const openingSoundscape = 'lakeside';

export const soundscapes: Soundscape[] = [
  { id: 'lakeside', label: 'Lakeside', synth: 'lakeside' },
  { id: 'forest', label: 'Forest', synth: 'forest' },
  { id: 'water', label: 'Water', synth: 'water' },
  { id: 'rain', label: 'Rain', synth: 'rain' },
  { id: 'wind', label: 'Wind', synth: 'wind' },
  { id: 'fire', label: 'Fire', synth: 'fire' },
];
