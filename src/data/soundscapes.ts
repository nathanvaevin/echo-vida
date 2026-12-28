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
  synth: 'forest' | 'water' | 'rain' | 'wind' | 'fire';
  src?: string;
};

export const soundscapes: Soundscape[] = [
  { id: 'forest', label: 'Forest', synth: 'forest' },
  { id: 'water', label: 'Water', synth: 'water' },
  { id: 'rain', label: 'Rain', synth: 'rain' },
  { id: 'wind', label: 'Wind', synth: 'wind' },
  { id: 'fire', label: 'Fire', synth: 'fire' },
];
