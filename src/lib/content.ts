/**
 * Reading content collections. Pages go through these helpers so that the
 * publishing rules (draft, placeholder) are applied in one place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '../data/site';

type Flags = { draft: boolean; placeholder: boolean };
const isVisible = ({ draft, placeholder }: Flags) => !draft && (site.showPlaceholders || !placeholder);

export type JournalEntry = CollectionEntry<'journal'>;
export type JournalType = JournalEntry['data']['type'];

/** Published journal entries, newest first. */
export async function getJournal(): Promise<JournalEntry[]> {
  const entries = await getCollection('journal', ({ data }) => isVisible(data));
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

type Ordered = 'programmes' | 'therapies' | 'spaces' | 'art';

/** Published entries of an ordered collection (by `order`, then title). */
export async function getOrdered<C extends Ordered>(name: C): Promise<CollectionEntry<C>[]> {
  const entries = (await getCollection(name, ({ data }: { data: Flags }) => isVisible(data))) as CollectionEntry<C>[];
  return entries.sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export type Gathering = CollectionEntry<'gatherings'>;
export type GatheringKind = Gathering['data']['kind'];

export const gatheringKinds: Record<GatheringKind, string> = {
  festival: 'Festival',
  workshop: 'Workshop',
  class: 'Class',
  retreat: 'Retreat',
};

/**
 * Yoga gatherings, in two lists. An entry is "upcoming" only when it is marked
 * so and its date, if it has one, has not passed; everything else is the past.
 * Upcoming: soonest first. Past: most recent first. `order` comes before both.
 */
export async function getGatherings(now = new Date()): Promise<{ upcoming: Gathering[]; past: Gathering[] }> {
  const entries = await getCollection('gatherings', ({ data }) => isVisible(data));
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const sorted = (list: Gathering[], direction: 1 | -1) =>
    list.sort((a, b) => {
      const x = a.data.date?.valueOf();
      const y = b.data.date?.valueOf();
      const byDate = x !== undefined && y !== undefined ? (x - y) * direction : x === y ? 0 : x === undefined ? 1 : -1;
      return a.data.order - b.data.order || byDate || a.data.title.localeCompare(b.data.title);
    });
  const isUpcoming = ({ data }: Gathering) =>
    data.status === 'upcoming' && !(data.date && data.date.valueOf() < today);
  return {
    upcoming: sorted(entries.filter(isUpcoming), 1),
    past: sorted(entries.filter((entry) => !isUpcoming(entry)), -1),
  };
}

export const journalTypes: Record<JournalType, { label: string; plural: string }> = {
  story: { label: 'Story', plural: 'Stories' },
  reflection: { label: 'Reflection', plural: 'Reflections' },
  video: { label: 'Video', plural: 'Videos' },
  moment: { label: 'Moment', plural: 'Moments' },
};

export function formatDate(date: Date, style: 'long' | 'short' = 'long') {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/** Extracts the video id from any common YouTube URL. */
export function youtubeId(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const match = url.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/,
  );
  return match?.[1];
}
