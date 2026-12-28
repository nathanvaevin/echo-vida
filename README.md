# Echo Vida

**The art of returning to simple.**

The website for Echo Vida, the message, and Amrita Zen, the house, in Rupanco, Chile.

Built with [Astro](https://astro.build): every page is plain, fast HTML, with a small amount of JavaScript for motion, sound and navigation. No database and no server are required.

## Run it

Requires Node.js 22.23 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production site in dist/
npm run preview    # serve the built site locally
```

## How the project is organised

```
src/
  data/
    site.ts          Brand facts, navigation, contact details, social links, map
    images.ts        Image registry: which photograph fills which slot
    dimensions.ts    Water, Earth, Fire, Air, Silence
    soundscapes.ts   Optional soundscapes
  content/           Everything that is a list (one file per item)
    journal/         The Echo Journal
    programmes/      Buddha's Airlines
    therapies/
    spaces/
    art/
    social/          Manual Instagram / YouTube lists (fallback)
  content.config.ts  The shape of each content type
  pages/             One file per page
  components/        Reusable pieces (home/ holds the ten homepage sections)
  layouts/Base.astro Head, SEO, header, footer
  lib/               Content helpers, YouTube and Instagram integrations
  scripts/           Navigation, sound; experience/ holds motion and scroll scenes
  styles/global.css  Design system: colour, type, spacing, motion
public/
  admin/             Content editor (Decap CMS)
  audio/             Drop field recordings here
```

Content is separate from presentation: to change words in a list, edit a file in `src/content/`; to change a fact about the brand, edit `src/data/site.ts`. Page layouts never need to be touched for either.

## Truthfulness: placeholders

Nothing about the sanctuary, its founder or its programmes has been invented. Where information has not been supplied, the site shows a small dashed **tag** ("Sample", "To be supplied", "Placeholder photography") instead of made-up content.

- Content files with `placeholder: true` are samples (three programmes, three therapies, six empty art frames, six journal entries).
- `showPlaceholders` in `src/data/site.ts` controls them all. Set it to `false` and every sample and every "to be supplied" note disappears; empty lists then show a calm "to be announced" message.

### Still needed from Echo Vida

| What | Where it goes |
| --- | --- |
| Photography and film of Amrita Zen | `src/assets/images/`, then `src/data/images.ts` |
| Programmes (names, descriptions, dates, prices) | `src/content/programmes/` |
| Therapies | `src/content/therapies/` |
| Accommodation details | `src/content/spaces/staying.md` |
| Yoga classes, times, teachers | `src/pages/yoga.astro` |
| Artworks | `src/content/art/` |
| Piero's reflections and videos | `src/content/journal/` |
| History of Amrita Zen, Piero's story and portrait | `src/pages/about.astro` |
| Email, phone, WhatsApp, social links | `src/data/site.ts` |
| Exact location | `map.marker` in `src/data/site.ts` |
| Production domain | `SITE_URL` in `.env` |

Copy written for this build should also be read by Piero before launch: it follows the brief closely, but it is not yet in Piero's own words.

## Photography

All current photographs are **temporary placeholders**: open-licence images of southern Chile and elsewhere. They do not show Amrita Zen, and the site says so (on the Spaces page, in the sanctuary section and on `/credits`).

To replace one, either overwrite the file in `src/assets/images/placeholders/` keeping its name, or add a new file and point the slot at it in `src/data/images.ts`. Supply originals about 2600 px on the long edge; resizing, modern formats and lazy loading are automatic. When a placeholder is removed, delete its line from `placeholders/credits.json`; when none are left, delete `src/pages/credits.astro`.

A homepage film can replace the still image: see the note at the top of `src/components/home/Hero.astro`.

## The Echo Journal

Each entry is a Markdown file in `src/content/journal/` with a few settings at the top:

```yaml
title: On silence
type: reflection        # reflection | video | moment | story
date: 2026-11-04
excerpt: A short introduction.
cover: ../../assets/images/uploads/photo.jpg
youtubeUrl: https://www.youtube.com/watch?v=...   # for videos
instagramUrl: https://www.instagram.com/p/...     # if it came from Instagram
featured: true          # large, at the top of the Journal
homepage: true          # shown on the homepage
draft: false            # true = unpublished
```

### Editing content without a developer

`/admin` holds a ready-configured editor ([Decap CMS](https://decapcms.org)) for the Journal, programmes, therapies, spaces, art and the manual social lists. It edits the same files described above.

- Try it locally: run `npx decap-server` in one terminal and `npm run dev` in another, then open `http://localhost:4321/admin/`.
- On the live site it needs the project to be in a Git repository (GitHub or GitLab) and a login backend. Set `backend` in `public/admin/config.yml` following the [Decap documentation](https://decapcms.org/docs/choosing-a-backend/). Each save then publishes automatically.

The content model is plain files with a typed schema, so moving to another CMS later (Sanity, Storyblok, Contentful...) means replacing the loaders in `src/content.config.ts`, not rebuilding pages.

## Integrations

All credentials live in `.env` (copy `.env.example`). They are read while the site is being built and are never sent to visitors' browsers. The site builds and works without any of them.

| Integration | Activate with | Without it |
| --- | --- | --- |
| YouTube | `YOUTUBE_CHANNEL_ID` (public channel feed) and optionally `YOUTUBE_API_KEY` (descriptions, Shorts) | Videos listed by hand in `src/content/social/youtube.json` |
| Instagram | `INSTAGRAM_ACCESS_TOKEN` (official Instagram API, professional account) | Posts listed by hand in `src/content/social/instagram.json` |
| Contact form | `PUBLIC_FORM_ENDPOINT` (Formspree, Basin, a serverless function...) | The form says plainly that it is not connected |
| Map | Nothing: OpenStreetMap, loaded only when a visitor asks | |

Because pages are generated ahead of time, new videos and posts appear at the next build. Ask the host to rebuild once a day (a "scheduled deploy" or "build hook"). Instagram tokens expire after 60 days and must be refreshed: see the note in `src/lib/instagram.ts`.

To give a YouTube video or Instagram post a full presentation in the Journal, create a journal entry with its link.

## Sound

Sound is **off** until a visitor chooses a soundscape from the header. Five soundscapes (forest, water, rain, wind, fire) are synthesised in the browser, so no audio files are needed. To use real field recordings, put loops in `public/audio/` and set `src` in `src/data/soundscapes.ts`.

## Motion and accessibility

The experience layer lives in `src/scripts/experience/` and is built on [GSAP](https://gsap.com) (ScrollTrigger) and [Lenis](https://lenis.darkroom.engineering) for smooth scrolling.

| What | Where | Notes |
| --- | --- | --- |
| Opening sequence | `index.ts` → `runIntro`, markup in `layouts/Base.astro` | The mark draws, then the page opens from the centre. Plays once per visit. |
| Living images | `ripple.ts` | Hero and closing photographs behave like still water: the pointer leaves rings, mist drifts. Add `ripple` to any `<Media>`. |
| Five dimensions | `index.ts` → `dimensionsScene`, `field.ts` | One held frame; each element arrives its own way while one particle field becomes rain, dust, embers, wind, then stillness. |
| Scroll scenes | `index.ts` | Text that comes into focus (`data-scrub`), the travelling line of words (`data-marquee`), the image that opens out (`data-expand`), the boarding pass, the sun's arc. |
| Split-flap lettering | `index.ts` → `flapBoards` | Add `data-flap` to any short piece of text. |
| Page transitions and cursor | `index.ts`, styles in `global.css` (section 8b) | A curtain crosses between pages; a ring follows the pointer on devices with a mouse. |

- Everything is progressive. With JavaScript off, or with "reduce motion" switched on in the operating system, none of the above runs: all content is visible, the five dimensions become five plain panels, and nothing moves.
- GSAP is free to use, including commercially, under its [standard licence](https://gsap.com/standard-license); Lenis is MIT.
- Semantic landmarks, a skip link, visible focus, keyboard-operable menus and controls, and text alternatives for images.

## Deploying

`npm run build` produces a static site in `dist/` that can be hosted anywhere: Netlify, Vercel, Cloudflare Pages or a plain web server. Set `SITE_URL` to the final address so that the sitemap, canonical links and sharing previews are correct.

### Preview on GitHub Pages

`npm run deploy:pages` builds the site for `https://<owner>.github.io/<repository>/` and pushes the result to the `gh-pages` branch, which GitHub Pages serves. Run it again whenever the preview should be refreshed; pushing to `main` alone does not update it.

- The preview carries a `noindex` tag (`PUBLIC_NOINDEX=true`) so search engines leave it alone while it still holds sample content. The address itself is open to anyone who has it.
- Because a Pages preview lives in a sub-folder, the build sets `BASE_PATH`. Links in the pages are still written from the root (`/spaces/`); `src/middleware.ts` adds the folder at build time. On a domain of its own, leave `BASE_PATH` unset.
