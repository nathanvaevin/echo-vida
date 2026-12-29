# Echo Vida

**The art of becoming simple.**

The website for Echo Vida, the voice of Amrita Zen, a sanctuary in Rupanco, Chile.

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
    therapies.ts     Words and pictures of the Therapies page
    yoga.ts          Words and pictures of the Yoga page (hero, La Nave)
    soundscapes.ts   Optional soundscapes
  content/           Everything that is a list (one file per item)
    journal/         The Echo Journal
    programmes/      Buddha's Airlines
    therapies/       Six families of practice, each with its practices
    spaces/          La Cocina, living, shared spaces, Robin's Hostel, the surroundings
    gatherings/      Yoga retreats, festivals and workshops, upcoming and past
    art/
    social/          Manual Instagram / YouTube lists (fallback)
  content.config.ts  The shape of each content type
  pages/             One file per page
  components/        Reusable pieces (home/ holds the nine homepage sections; therapies/, spaces/ and yoga/ hold those pages' sections)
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

- Content files with `placeholder: true` are samples (three programmes, three yoga gatherings, six empty art frames, six journal entries).
- A photograph standing in for a named place carries its own tag ("Placeholder · not La Cocina"). In `src/content/spaces/` that is `imageStandIn: true`; in `src/content/therapies/` it is `imagePlaceholder: true`. Set it to `false` when the real photograph is in.
- `showPlaceholders` in `src/data/site.ts` controls them all. Set it to `false` and every sample and every "to be supplied" note disappears; empty lists then show a calm "to be announced" message.

### Still needed from Echo Vida

| What | Where it goes |
| --- | --- |
| Photography and film of Amrita Zen | `src/assets/images/`, then `src/data/images.ts` |
| Portrait for the home page | `founderPortrait` in `src/data/images.ts` |
| Film of Valhalla (or any element) | `public/video/`, then `video` in `src/data/dimensions.ts` |
| Programmes (names, descriptions, dates, prices) | `src/content/programmes/` |
| Therapies: a photograph for each family and each practice; the descriptions checked | `src/content/therapies/` |
| La Cocina, accommodation, shared spaces: photographs, and the buildings, rooms and sleeping arrangements | `src/content/spaces/` (`la-cocina.md`, `living.md`, `gathering.md`) |
| Robin's Hostel: photographs and room details | `src/content/spaces/robins-hostel.md` |
| La Nave: one wide photograph and four for the gallery; a yoga photograph or film for the top of the page | `src/data/yoga.ts` |
| Yoga retreats, festivals and workshops, coming and past | `src/content/gatherings/` |
| Artworks | `src/content/art/` |
| Piero's reflections and videos | `src/content/journal/` |
| History of Amrita Zen, Piero's story and portrait | `src/pages/about.astro` |
| Email, phone, WhatsApp, social links | `src/data/site.ts` |
| Exact location | `map.marker` in `src/data/site.ts` |
| Production domain | `SITE_URL` in `.env` |

Copy written for this build should also be read by Piero before launch: it follows the brief closely, but it is not yet in Piero's own words.

## Photography

All current photographs are **temporary placeholders**: open-licence images of southern Chile and elsewhere. They do not show Amrita Zen, and the site says so (with tags beside the photographs on the Home, Therapies, Spaces and Yoga pages, and on `/credits`).

To replace one, either overwrite the file in `src/assets/images/placeholders/` keeping its name, or add a new file and point the slot at it in `src/data/images.ts`. Supply originals about 2600 px on the long edge; resizing, modern formats and lazy loading are automatic. When a placeholder is removed, delete its line from `placeholders/credits.json`; when none are left, delete `src/pages/credits.astro`.

The homepage uses a few named groups of images, all set in `src/data/images.ts`:

| Group | What it is |
| --- | --- |
| `heroSlides` | The photographs the hero moves through, in order. Any number. |
| `citySlides` | Three city photographs for the first seconds of the opening film. |
| `founderPortrait` | The portrait beside "Echo Vida is the voice of Amrita Zen". While it is `null` the page shows an empty frame marked "Portrait to be supplied". |
| `exp…` | The photographs that accompany Movement, Stillness, Food, Water, Silence, Connection and Sharing. |
| `dim…Lead`, `dim…` | For each element, the image it starts from (flowers, flames, hands in the soil) and the place it arrives at. |

A film can replace the arrival image of any element (for instance Valhalla, for Air): put the file in `public/video/` and set `video` on that element in `src/data/dimensions.ts`. The "Film to be supplied" tag disappears on its own.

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

`/admin` holds a ready-configured editor ([Decap CMS](https://decapcms.org)) for the Journal, programmes, therapies, spaces, yoga gatherings, art and the manual social lists. It edits the same files described above.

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

Sound is **off** until a visitor asks for it: either with "Turn sound on" during the opening film, or by choosing a soundscape from the header. Browsers do not allow a page to start audio by itself, and the site does not try to. With sound on, the opening film carries city noise, the drop, and then birds and lapping water (the `lakeside` soundscape). Six soundscapes (lakeside, forest, water, rain, wind, fire) are synthesised in the browser, so no audio files are needed. To use real field recordings, put loops in `public/audio/` and set `src` in `src/data/soundscapes.ts`.

## Motion and accessibility

The experience layer lives in `src/scripts/experience/` and is built on [GSAP](https://gsap.com) (ScrollTrigger) and [Lenis](https://lenis.darkroom.engineering) for smooth scrolling.

| What | Where | Notes |
| --- | --- | --- |
| Opening film (home) | `opening.ts`, markup in `components/home/Hero.astro` | City noise and distortion, darkness, one drop of water, and Rupanco opening out from where it lands. Then the hero moves slowly through its photographs and the headline is typed, with a pause between its parts (`heroLine` in `src/data/site.ts`). Plays once per browser tab; add `?intro` to the address to see it again. Can be skipped. |
| Start with intention | `opening.ts` | The hero button guides one breath in and one breath out, and moves to the next section on the out-breath. Escape or "Close" cancels. |
| Opening sequence (other pages) | `index.ts` → `runIntro`, markup in `layouts/Base.astro` | The mark draws, then the page opens from the centre. Plays once per visit. |
| Living images | `ripple.ts` | Hero and closing photographs behave like still water: the pointer leaves rings, mist drifts. Add `ripple` to any `<Media>`. |
| The invitation | `home.ts` → `settle` | The second sentence gathers out of scattered, blurred words as it is read. |
| How do we become simple? | `home.ts` → `shuttle`, `components/home/BecomeSimple.astro` | A shuttle crosses under the image carrying one word at a time; the image changes with it and holds until the next word arrives. |
| Five elements | `home.ts` → `elements`, `field.ts` | One held frame. A drop falls and opens into the lake; wind through flowers clears to Valhalla; a flame becomes the fire circle; hands in the soil lift to the forest; then silence. Order is `dimensionJourney` in `src/data/dimensions.ts`. |
| The path | `home.ts` → `path` | A line is drawn down the section, passing each of the four ways in. |
| One day | `home.ts` → `day`, `stars.ts`, `components/home/DayCycle.astro` | The sky, sun and lake move from dawn to night as the page is scrolled, ending under the stars. The activities for each part of the day are listed at the top of `DayCycle.astro`. |
| Scroll scenes | `index.ts` | Text that comes into focus (`data-scrub`), the travelling line of words (`data-marquee`), the image that opens out (`data-expand`). |
| Split-flap lettering | `index.ts` → `flapBoards` | Add `data-flap` to any short piece of text. |
| Page transitions and cursor | `index.ts`, styles in `global.css` (section 8b) | A curtain crosses between pages; a ring follows the pointer on devices with a mouse. |

- Everything is progressive. With JavaScript off, or with "reduce motion" switched on in the operating system, none of the above runs: all content is visible, the opening film is skipped, the five elements and the six parts of the day become plain panels, and nothing moves.
- GSAP is free to use, including commercially, under its [standard licence](https://gsap.com/standard-license); Lenis is MIT.
- Semantic landmarks, a skip link, visible focus, keyboard-operable menus and controls, and text alternatives for images.

## Deploying

`npm run build` produces a static site in `dist/` that can be hosted anywhere: Netlify, Vercel, Cloudflare Pages or a plain web server. Set `SITE_URL` to the final address so that the sitemap, canonical links and sharing previews are correct.

### Preview on GitHub Pages

`npm run deploy:pages` builds the site for `https://<owner>.github.io/<repository>/` and pushes the result to the `gh-pages` branch, which GitHub Pages serves. Run it again whenever the preview should be refreshed; pushing to `main` alone does not update it.

- The preview carries a `noindex` tag (`PUBLIC_NOINDEX=true`) so search engines leave it alone while it still holds sample content. The address itself is open to anyone who has it.
- Because a Pages preview lives in a sub-folder, the build sets `BASE_PATH`. Links in the pages are still written from the root (`/spaces/`); `src/middleware.ts` adds the folder at build time. On a domain of its own, leave `BASE_PATH` unset.
