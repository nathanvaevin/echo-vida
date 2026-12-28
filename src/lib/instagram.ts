/**
 * Instagram integration (build time, server only).
 *
 *   1. API     — INSTAGRAM_ACCESS_TOKEN (Instagram API with Instagram Login,
 *                professional account). Recent posts and Reels with
 *                thumbnails, captions, dates and links.
 *   2. Manual  — src/content/social/instagram.json
 *
 * Only the official API is used; nothing is scraped. The token is read from
 * the environment at build time and never reaches the browser. Instagram's
 * image URLs expire, so thumbnails are downloaded and optimised during the
 * build. New posts appear at the next build.
 *
 * Long-lived tokens last 60 days: refresh on a schedule with
 *   GET https://graph.instagram.com/refresh_access_token
 *       ?grant_type=ig_refresh_token&access_token=<token>
 *
 * To feature a post in the Journal, create a journal entry (usually type
 * "moment") with its `instagramUrl`.
 */
import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';

export type InstagramItem = {
  id: string;
  permalink: string;
  caption?: string;
  date?: Date;
  thumbnail?: string;
  kind: 'post' | 'reel';
  featured: boolean;
  source: 'api' | 'manual';
};

const TOKEN = import.meta.env.INSTAGRAM_ACCESS_TOKEN as string | undefined;

async function fromApi(limit: number): Promise<InstagramItem[]> {
  const fields = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp';
  const response = await fetch(
    `https://graph.instagram.com/me/media?fields=${fields}&limit=${limit}&access_token=${TOKEN}`,
  );
  if (!response.ok) throw new Error(`media ${response.status}`);
  const media: any[] = (await response.json()).data ?? [];

  return Promise.all(
    media.map(async (m) => {
      const remote: string | undefined = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
      let thumbnail: string | undefined;
      if (remote) {
        try {
          thumbnail = (await getImage({ src: remote, width: 720, height: 900, fit: 'cover', format: 'webp' })).src;
        } catch {
          thumbnail = undefined;
        }
      }
      return {
        id: m.id,
        permalink: m.permalink,
        caption: m.caption || undefined,
        date: m.timestamp ? new Date(m.timestamp) : undefined,
        thumbnail,
        kind: m.media_product_type === 'REELS' ? 'reel' : 'post',
        featured: false,
        source: 'api',
      } satisfies InstagramItem;
    }),
  );
}

async function fromManual(limit: number): Promise<InstagramItem[]> {
  const entries = await getCollection('instagramManual');
  return entries
    .map(({ data }) => ({ ...data, source: 'manual' as const }))
    .sort((a, b) => (b.date?.valueOf() ?? 0) - (a.date?.valueOf() ?? 0))
    .slice(0, limit);
}

export async function getInstagramPosts(limit = 8): Promise<InstagramItem[]> {
  if (TOKEN) {
    try {
      return await fromApi(limit);
    } catch (error) {
      console.warn('[instagram] API unavailable, using the manual list.', error);
    }
  }
  return fromManual(limit);
}
