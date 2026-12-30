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
| More photography of Amrita Zen for the slots that still hold stock (listed under "Photography" below) | `src/assets/images/amrita/`, then `src/data/images.ts` or the content file |
| To confirm: the founder portraits, the hall shown as La Nave, and "Valhalla" beside the Air photograph (see "Photography") | |
| The logo as original vector files (emblem, "Echo Vida" wordmark, "Amrita Zen" mark) | `src/assets/brand/` (see "Logo" below) |
| Film of Valhalla (Air), and of Water and Earth if wished | `public/video/`, then `video` in `src/data/dimensions.ts` |
| Programmes (names, descriptions, dates, prices) | `src/content/programmes/` |
| Therapies: a photograph for each family and each practice; the descriptions checked | `src/content/therapies/` |
| Accommodation: photographs, and the buildings, rooms and sleeping arrangements; gallery photographs of La Cocina and the shared spaces; the heated and the cold pools | `src/content/spaces/` |
| Robin's Hostel: photographs and room details | `src/content/spaces/robins-hostel.md` |
| A yoga film for the top of the Yoga page, if wished | `src/data/yoga.ts` |
| The name of the person speaking in the film on the About page, and subtitles (a `.vtt` file) for what is said | `captions` on `<Film>` in `src/pages/about.astro`; the wording beside it in the same file |
| Yoga retreats, festivals and workshops, coming and past | `src/content/gatherings/` |
| Artworks | `src/content/art/` |
| Piero's reflections and videos | `src/content/journal/` |
| History of Amrita Zen and Piero's story | `src/pages/about.astro` |
| Email, phone, WhatsApp, social links | `src/data/site.ts` |
| Exact location | `map.marker` in `src/data/site.ts` |
| Production domain | `SITE_URL` in `.env` |

Copy written for this build should also be read by Piero before launch: it follows the brief closely, but it is not yet in Piero's own words.

## Photography

Two kinds of picture are used, and they live in two folders:

- `src/assets/images/amrita/`: **photographs and film stills of Amrita Zen**, chosen from the material supplied by Echo Vida (the originals are in `Echo Vida Images and Videos/`, which is not part of the website). Each one is used once on the site. They were straightened, cropped where needed, reduced to 2600 px on the long edge and saved without their location data.
- `src/assets/images/placeholders/`: **open-licence stock** of southern Chile and elsewhere. These do not show Amrita Zen; they are credited on `/credits`, marked `stock: true` in `src/data/images.ts`, and tagged on the page wherever they stand in for a named place or practice.

Stock still fills these slots, until a photograph of the place is supplied: the pictures of the therapies and their practices; the heated pools, the cold pools, accommodation and Robin's Hostel on the Spaces page; the covers of the sample journal entries and sample gatherings; the opening of Therapies (chosen by Echo Vida: a stock picture of a volcano framed by a tree), of the Journal, the Contact page and the 404 page; the closing pictures of Therapies, Art, the Journal and About; "Years of practice" on About; and the everyday-life stills of the intro film. A copy of every stock picture the site has used is kept in `stock photos/` at the top of the project, for reference. `premium photos/` holds photographs of Amrita Zen that Echo Vida likes and has set aside for later: they are prepared for the website but not in use (at present the low cloud on the lake that used to open Therapies).

To change a picture, add the new file under `src/assets/images/amrita/` and point the slot at it in `src/data/images.ts` (or in the content file), with a new description (`alt`). Supply originals about 2600 px on the long edge; resizing, modern formats and lazy loading are automatic. When the last use of a stock picture goes, delete its file and its line in `placeholders/credits.json`; when none are left, delete `src/pages/credits.astro`.

Three things were inferred from the supplied material and should be confirmed:

- **The founder.** The portraits on the home page and the About page are the files supplied as "founder-kitchen" and "founder-ceremony" (`founderPortrait` and `founderAtHome` in `src/data/images.ts`).
- **La Nave.** The octagonal wooden hall with the painted floor is shown as La Nave on the Yoga and Spaces pages (`src/data/yoga.ts`, `src/content/spaces/gathering.md`).
- **Valhalla.** The Air element is labelled "Valhalla", and its photograph (a meadow with araucaria trees above the lake) may be of somewhere else on the land. Remove `place` from Air in `src/data/dimensions.ts` if so.

Many of the supplied photographs show guests. The ones chosen mostly show people from behind or at a distance; where faces can be recognised (the kitchen, the hall, the deck at the end of the Spaces page, the founder), make sure the people shown are happy to appear.

The homepage uses a few named groups of images, all set in `src/data/images.ts`:

| Group | What it is |
| --- | --- |
| `heroSlides` | The photographs the hero moves through, in order. Any number. |
| `start` | The photograph behind the logo on the start screen: the lake at dusk, between two trees. |
| `lifeSlides` | Five moments of everyday life (coffee, the commute, the office, traffic, a night out) for the first seconds of the intro film, in the order they are cut. Stock photographs; change or reorder them freely. |
| `founderPortrait` | The portrait beside "Echo Vida is the voice of Amrita Zen". Set it to `null` and the page shows an empty frame marked "Portrait to be supplied". `founderAtHome` is the same for the About page. |
| `exp…` | The photographs that accompany Movement, Stillness, Food, Water, Silence, Connection and Sharing. |
| `dim…Lead`, `dim…` | For each element, the image it starts from (the dawn sky, a bonfire, wet grass) and the place it arrives at. |

A film can replace the arrival image of any element: put the file in `public/video/` and set `video` on that element in `src/data/dimensions.ts`. Two are in place, both silent loops cut from the supplied footage: drifting cloud for Silence (`silence-clouds.mp4`), and the fire in front of the temazcal for Fire (`fire-temazcal.mp4`). The second was filmed upright, so `videoMedia: '(orientation: portrait)'` keeps it to phones and upright tablets; wide screens show the photograph. Air (Valhalla) still carries a "Film to be supplied" tag, which disappears on its own when a film is set.

The About page shows the supplied 45-second film of Amrita Zen with its own sound (`public/video/amrita-zen-film.mp4`, through `components/Film.astro`). It never starts by itself: nothing of it is downloaded until a visitor presses play, and a soundscape that is on is paused while it runs. The person speaking is not named on the page until that is confirmed, and the film has no subtitles yet; add them with the `captions` setting once a transcript exists.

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

## Logo

The emblem, the "Echo Vida" wordmark and the "Amrita Zen · Rupanco Chile" mark are three files in `src/assets/brand/` (`emblem.svg`, `echo-vida.svg`, `amrita-zen.svg`). They were **traced from a screenshot of the logo**, which is why the finest details are slightly soft: replace them with the original vector files when they are available, keeping the file names. Each is drawn in one colour and takes the colour of the text around it, so the same file works on light and dark backgrounds.

`components/BrandMark.astro` shows any of the three at a given height; `components/Mark.astro` is the emblem alone. The browser-tab icon is `public/favicon.svg` (the emblem on cream): replace it at the same time.

## Sound

Sound is **off** until a visitor asks for it: with "Turn on sound" on the start screen, with the small sound button that stays in the corner while the intro film plays, or by choosing a soundscape from the header. Browsers do not allow a page to start audio by itself, and the site does not try to. With sound on, the intro film carries city noise, the drop, and then birds and lapping water (the `lakeside` soundscape). Six soundscapes (lakeside, forest, water, rain, wind, fire) are synthesised in the browser, so no audio files are needed. To use real field recordings, put loops in `public/audio/` and set `src` in `src/data/soundscapes.ts`.

## Motion and accessibility

The experience layer lives in `src/scripts/experience/` and is built on [GSAP](https://gsap.com) (ScrollTrigger) and [Lenis](https://lenis.darkroom.engineering) for smooth scrolling.

| What | Where | Notes |
| --- | --- | --- |
| Start screen (home) | `components/home/Start.astro` | The first thing a visitor sees: a photograph, the emblem, "Echo Vida", "by Amrita Zen", and two choices, "Start intro" (with "Turn on sound" beside it) or scroll down to the hero. Nothing plays until it is asked for. The site menu appears once the visitor moves past it. |
| Intro film (home) | `opening.ts`, markup in `components/home/Hero.astro`, the drop in `components/Drop.astro` and `drop.ts` | Plays only when "Start intro" is pressed. Everyday life, one moment after another and then several at once (`lifeSlides`), slows and goes dark; one drop of water falls to the middle of the screen, and Rupanco opens out from where it lands. Then the hero moves slowly through its photographs and the headline is typed, with a pause between its parts (`heroLine` in `src/data/site.ts`). A small sound button and "Skip intro" stay in the corner throughout; Escape also skips. |
| Start with intention | `opening.ts` | The hero button guides one breath in and one breath out, and moves to the next section on the out-breath. Escape or "Close" cancels. |
| Opening sequence (other pages) | `index.ts` → `runIntro`, markup in `layouts/Base.astro` | The emblem, "Echo Vida" and "by Amrita Zen" appear, then the page opens from the centre. Plays once per visit, and not on the home page, which has its own start screen. |
| Living images | `ripple.ts` | Some photographs move like still water, with a little drifting mist. Rings appear only where a drop lands; the pointer does not disturb the surface. Add `ripple` to any `<Media>`. |
| The invitation | `home.ts` → `settle` | The sentence arrives quietly, a word at a time, as it is reached. |
| How do we become simple? | `home.ts` → `wave`, `components/home/BecomeSimple.astro` | One straight line runs under the photograph and the text. A swell of water travels along it from left to right carrying one word, sinks back into the line, and the next sets out; the photograph changes with each word. |
| Nature's experience (the five elements) | `home.ts` → `elements`, `field.ts`, `components/home/Dimensions.astro` | One held frame. A drop falls to the middle and the lake opens from its ripple; then, as the page is scrolled, wind through flowers clears to Valhalla; a flame becomes the fire circle; hands in the soil lift to the forest; then silence. Order is `dimensionJourney` in `src/data/dimensions.ts`. |
| The path | `home.ts` → `path`, `components/home/Path.astro` | On a wide screen the four ways in run from left to right along a line that is drawn across; on a phone they run down the page. |
| One day | `day.ts`, `stars.ts`, `components/home/DayCycle.astro` | The sky, sun and lake move from dawn to night as the page is scrolled, ending under the stars. The landscape (a snow-capped volcano, forested ridges, the lake and its reflections) is an illustration drawn when the site is built, not a photograph; its light follows the sun. The activities for each part of the day are listed at the top of `DayCycle.astro`. |
| Scroll scenes | `index.ts` | Text that comes into focus (`data-scrub`), the travelling line of words (`data-marquee`), the image that opens out (`data-expand`). |
| Split-flap lettering | `index.ts` → `flapBoards` | Add `data-flap` to any short piece of text. |
| Page transitions and cursor | `index.ts`, styles in `global.css` (section 8b) | A curtain crosses between pages; a ring follows the pointer on devices with a mouse. |

- Everything is progressive. With JavaScript off, or with "reduce motion" switched on in the operating system, none of the above runs: all content is visible, the start screen shows no "Start intro" button and the film never plays, the five elements and the six parts of the day become plain panels, and nothing moves.
- GSAP is free to use, including commercially, under its [standard licence](https://gsap.com/standard-license); Lenis is MIT.
- Semantic landmarks, a skip link, visible focus, keyboard-operable menus and controls, and text alternatives for images.

## Deploying

`npm run build` produces a static site in `dist/` that can be hosted anywhere: Netlify, Vercel, Cloudflare Pages or a plain web server. Set `SITE_URL` to the final address so that the sitemap, canonical links and sharing previews are correct.

### Preview on GitHub Pages

`npm run deploy:pages` builds the site for `https://<owner>.github.io/<repository>/` and pushes the result to the `gh-pages` branch, which GitHub Pages serves. Run it again whenever the preview should be refreshed; pushing to `main` alone does not update it.

- The preview carries a `noindex` tag (`PUBLIC_NOINDEX=true`) so search engines leave it alone while it still holds sample content. The address itself is open to anyone who has it.
- Because a Pages preview lives in a sub-folder, the build sets `BASE_PATH`. Links in the pages are still written from the root (`/spaces/`); `src/middleware.ts` adds the folder at build time. On a domain of its own, leave `BASE_PATH` unset.
