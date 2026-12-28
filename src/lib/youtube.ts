/**
 * YouTube integration (build time, server only).
 *
 * Three tiers, tried in order. Each falls through to the next on failure, so
 * the site always builds:
 *
 *   1. Data API  — YOUTUBE_API_KEY + YOUTUBE_CHANNEL_ID
 *                  titles, descriptions, dates, durations (Shorts detection)
 *   2. Feed      — YOUTUBE_CHANNEL_ID only
 *                  the channel's public feed: latest 15 uploads
 *   3. Manual    — src/content/social/youtube.json
 *
 * Credentials are read from the environment at build time and never reach
 * the browser. New uploads appear at the next build: schedule a daily rebuild
 * on the host (or trigger one from the CMS) to keep the Journal current.
 *
 * To give a video a full Journal presentation, create a journal entry of
 * type "video" with its `youtubeUrl` (and `featured: true` if wanted).
 */
import { getCollection } from 'astro:content';
import { youtubeId } from './content';

export type VideoItem = {
  id: string;
  url: string;
  title: string;
  description?: string;
  date?: Date;
  thumbnail: string;
  format: 'long' | 'short';
  featured: boolean;
  source: 'api' | 'feed' | 'manual';
};

const KEY = import.meta.env.YOUTUBE_API_KEY as string | undefined;
const CHANNEL = import.meta.env.YOUTUBE_CHANNEL_ID as string | undefined;

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** ISO-8601 duration (PT1M30S) → seconds */
function seconds(iso: string | undefined) {
  const m = iso?.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
}

async function fromApi(limit: number): Promise<VideoItem[]> {
  const api = 'https://www.googleapis.com/youtube/v3';
  // A channel's uploads playlist has the channel id with "UU" in place of "UC".
  const playlist = `UU${CHANNEL!.slice(2)}`;
  const list = await fetch(
    `${api}/playlistItems?part=snippet,contentDetails&maxResults=${limit}&playlistId=${playlist}&key=${KEY}`,
  );
  if (!list.ok) throw new Error(`playlistItems ${list.status}`);
  const items: any[] = (await list.json()).items ?? [];
  const ids = items.map((i) => i.contentDetails.videoId);

  const durations = new Map<string, number>();
  const details = await fetch(`${api}/videos?part=contentDetails&id=${ids.join(',')}&key=${KEY}`);
  if (details.ok) {
    for (const v of (await details.json()).items ?? []) {
      durations.set(v.id, seconds(v.contentDetails?.duration));
    }
  }

  return items.map((i) => {
    const id = i.contentDetails.videoId as string;
    const length = durations.get(id) ?? 0;
    return {
      id,
      url: watch(id),
      title: i.snippet.title,
      description: i.snippet.description || undefined,
      date: new Date(i.contentDetails.videoPublishedAt ?? i.snippet.publishedAt),
      thumbnail: i.snippet.thumbnails?.high?.url ?? thumb(id),
      // The API does not flag Shorts; one minute or less is treated as short-form.
      format: length > 0 && length <= 60 ? 'short' : 'long',
      featured: false,
      source: 'api',
    };
  });
}

async function fromFeed(limit: number): Promise<VideoItem[]> {
  const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`);
  if (!response.ok) throw new Error(`feed ${response.status}`);
  const xml = await response.text();
  const pick = (block: string, tag: string) =>
    block
      .match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1]
      ?.replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, limit).flatMap(([, entry]) => {
    const id = pick(entry, 'yt:videoId');
    if (!id) return [];
    const published = pick(entry, 'published');
    return [
      {
        id,
        url: watch(id),
        title: pick(entry, 'title') ?? 'Video',
        description: pick(entry, 'media:description') || undefined,
        date: published ? new Date(published) : undefined,
        thumbnail: thumb(id),
        format: 'long' as const,
        featured: false,
        source: 'feed' as const,
      },
    ];
  });
}

async function fromManual(limit: number): Promise<VideoItem[]> {
  const entries = await getCollection('youtubeManual');
  return entries
    .flatMap(({ data }) => {
      const id = youtubeId(data.url);
      if (!id) return [];
      return [
        {
          id,
          url: data.url,
          title: data.title,
          description: data.description,
          date: data.date,
          thumbnail: thumb(id),
          format: data.format,
          featured: data.featured,
          source: 'manual' as const,
        },
      ];
    })
    .sort((a, b) => (b.date?.valueOf() ?? 0) - (a.date?.valueOf() ?? 0))
    .slice(0, limit);
}

export async function getYouTubeVideos(limit = 6): Promise<VideoItem[]> {
  if (CHANNEL && KEY) {
    try {
      return await fromApi(limit);
    } catch (error) {
      console.warn('[youtube] Data API unavailable, trying the channel feed.', error);
    }
  }
  if (CHANNEL) {
    try {
      return await fromFeed(limit);
    } catch (error) {
      console.warn('[youtube] Channel feed unavailable, using the manual list.', error);
    }
  }
  return fromManual(limit);
}
