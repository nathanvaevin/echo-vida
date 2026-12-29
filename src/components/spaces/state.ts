/**
 * Shared rules of the Spaces page.
 *
 * A space may not have a photograph of its own yet. Its main picture is then
 * one of three things, decided here so that every chapter agrees:
 *
 *   photo → a photograph is shown (a stand-in carries a tag saying so)
 *   frame → a marked empty frame, "photograph to be supplied"
 *   none  → nothing: placeholders are switched off and there is no real
 *           photograph, so the chapter is set in type alone
 */
import type { CollectionEntry } from 'astro:content';
import { site } from '../../data/site';

export type Space = CollectionEntry<'spaces'>;
export type SpaceData = Space['data'];
export type MediaState = 'photo' | 'frame' | 'none';

/** Whether marked frames, stand-ins and "to be supplied" notes are shown. */
export const showPlaceholders: boolean = site.showPlaceholders;

export function mediaState(d: SpaceData): MediaState {
  if (d.image && (!d.imageStandIn || showPlaceholders)) return 'photo';
  return showPlaceholders ? 'frame' : 'none';
}

/** "La Cocina" → ["La", "Cocina"]: the last word of a name is set in italics. */
export function splitTitle(title: string): [string, string] {
  const at = title.trim().lastIndexOf(' ');
  return at < 0 ? ['', title.trim()] : [title.slice(0, at), title.slice(at + 1)];
}

export const pad = (n: number) => String(n).padStart(2, '0');
