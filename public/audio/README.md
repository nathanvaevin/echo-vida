# Soundscapes

The site ships with soundscapes that are synthesised in the browser, so it
works without any audio files.

To use real field recordings instead, drop seamless loops here (for example
`forest.mp3`, `water.mp3`) and set the matching `src` in
`src/data/soundscapes.ts`. A soundscape with a `src` plays the file; one
without falls back to the synthesised version.

Sound is always off until a visitor turns it on.
