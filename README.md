<p align="center">
  <img src="docs/social-preview.png" alt="Petal & Post: a bouquet on a postage stamp, with the line 'Flowers fade. Thoughtfulness doesn't.'" width="820">
</p>

<p align="center">
  Arrange a bouquet stem by stem, tuck a letter inside, and send it to someone who should hear from you.
</p>

<p align="center">
  <a href="https://petal-and-post-five.vercel.app"><strong>Open the live site</strong></a>
  &nbsp;|&nbsp;
  <a href="docs/GUIDE.md">Step-by-step guide</a>
  &nbsp;|&nbsp;
  <a href="#run-it-on-your-computer">Run it yourself</a>
</p>

<p align="center">
  <a href="https://github.com/KoshinRathaur/Petal-and-post/actions/workflows/ci.yml"><img alt="Build and database tests" src="https://github.com/KoshinRathaur/Petal-and-post/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ecf8e?logo=supabase&logoColor=white">
  <img alt="Deployed on Vercel" src="https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-b23558"></a>
</p>

---

<p align="center">
  <img src="docs/screenshots/intro.gif" alt="The opening animation: a cherry blossom tree blooms and sways, its petals fill the screen, and the homepage opens" width="480">
</p>

## What it does

Petal & Post is a small social site for sending flowers that never wilt. Every flower is drawn in code, every letter is written by a person, and every bouquet arrives as a sealed envelope.

- **Bouquet studio.** Drag twelve hand-drawn flowers, greenery and extras onto the paper; turn, resize and layer them; choose the wrapping and ribbon. Undo and redo cover every change, and there are keyboard controls throughout.
- **Letter composer.** Three short steps: who it's for, what you want to say, and how it looks. There are everyday and romantic occasions, ten handwriting styles (one of them writes Hindi), papers, stamps, wax seals and pressed flowers.
- **Sending.** Send to someone's username, or make a private link anyone can open. You can stay anonymous if you like.
- **Message capsules.** Choose a day and time, and the bouquet stays sealed until then. Even the private link shows nothing early.
- **Inbox.** Bouquets arrive as envelopes that open with an animation. An unread badge shows in the menu, and you can keep a bouquet or reply with one of your own.
- **Forever Garden.** A gallery of everything you've sent and received, with favourites and private notes only you can see.
- **The language of flowers.** Every bouquet explains what its flowers mean, and some pairings unlock a hidden message.
- **Shareable cards.** Save any bouquet as an image, or share it straight from your phone.
- **Light and dark themes**, a phone-first layout, reduced-motion support, and an accessibility audit with no violations.

## Screenshots

| | |
|---|---|
| <img src="docs/screenshots/home-light.webp" alt="Homepage in light mode"> | <img src="docs/screenshots/home-dark.webp" alt="Homepage in dark mode"> |
| **Homepage**, light | **Homepage**, dark ("the garden at night") |
| <img src="docs/screenshots/studio.webp" alt="The bouquet studio with a flower palette, the bouquet and its meanings"> | <img src="docs/screenshots/letter.webp" alt="The letter composer's decorate step with a live preview"> |
| **The studio**: arrange, then read what your flowers say | **The letter**: paper, handwriting, stamp and seal |
| <img src="docs/screenshots/envelope-dark.webp" alt="A sealed envelope waiting to be opened"> | <img src="docs/screenshots/opened-dark.webp" alt="The opened bouquet beside its letter"> |
| **Arriving**: break the seal | **Opened**: the bouquet and its letter |
| <img src="docs/screenshots/inbox-dark.webp" alt="The inbox with two unopened envelopes"> | <img src="docs/screenshots/garden.webp" alt="The Forever Garden gallery"> |
| **Inbox** | **Forever Garden** |

<p align="center">
  <img src="docs/screenshots/phones.webp" alt="The homepage in light and dark mode, and the studio, on a phone" width="640">
</p>

## How it's built

| Part | What it uses |
|---|---|
| Interface | React 19, React Router 7, Framer Motion |
| Drawing | Hand-written SVG for flowers, envelopes and stamps; a canvas for the falling petals |
| Build | Vite 8 |
| Accounts and data | Supabase: Auth, Postgres, Row Level Security, database functions |
| Hosting | Vercel (a static site; every push to `main` deploys) |
| Fonts | Self-hosted through Fontsource, so nothing loads from Google at runtime |
| Tests | 89 database permission checks on a throwaway Postgres, run on every push by GitHub Actions |

There is no server of our own. The browser talks to Supabase directly, and the database decides who may see and change what:

```mermaid
flowchart LR
  B["Browser<br/>(React app on Vercel)"] -- "publishable key + the signed-in user's token" --> S["Supabase API"]
  S --> A["Auth<br/>accounts and sessions"]
  S --> P[("Postgres")]
  P --- R["Row Level Security<br/>on every table"]
  P --- F["Database functions<br/>send, inbox, garden, shared links"]
```

## How the data is kept safe

The app is built so that the key in the browser can be public:

- **Only the publishable key reaches the browser.** The secret key is never in the code, never in a `VITE_` variable, and `src/lib/supabase.js` refuses to start if it is handed one by mistake.
- **Row Level Security is on for every table.** You can read your own drafts and the bouquets sent to you, and nobody else's.
- **Sending, the inbox and shared links go through database functions** (`send_bouquet`, `get_inbox`, `get_garden`, `get_shared_bouquet`). They check who is asking, run with a fixed `search_path`, and return only the columns that person should see. For example, an anonymous sender's name never leaves the database.
- **Capsules are sealed on the server.** Until the chosen time, the database returns no message, flowers or title, even to someone holding the link.
- **Private links use long random tokens**, not guessable ids.
- **Every rule is tested.** `supabase/tests/permissions.test.mjs` signs in as different people and checks 89 cases, such as "Carol can't read Asha's draft", "a sealed capsule shows nothing" and "anonymous stays anonymous".

There is more on API keys, and why the publishable key is safe in the browser, in the guide's [API keys, explained](docs/GUIDE.md#6-api-keys-explained) section.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer (22 LTS recommended) and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/KoshinRathaur/Petal-and-post.git
cd Petal-and-post
npm install
cp .env.example .env.local     # then paste in your Supabase URL and publishable key
npm run dev                    # opens on http://localhost:5173
```

Then, in your Supabase project's **SQL Editor**, run the five files in `supabase/migrations/` in order (`0001` to `0005`). The site still runs without Supabase, but bouquets only save in the browser and accounts stay switched off.

The [guide](docs/GUIDE.md#phase-4-setup-connect-supabase) walks through every Supabase click, with what each step is for.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with live reload |
| `npm run build` | Builds the production site into `dist/` |
| `npm run preview` | Serves the built site locally, to check it before deploying |
| `npm run test:db` | Runs the database permission tests (see below) |

### Testing the database rules

The tests start a temporary Postgres on your computer, imitate Supabase's roles, run the migrations, and then act as several different people. They never touch your real project.

```bash
npm install --no-save embedded-postgres@17.12.0-beta.19 pg
npm run test:db                # expect "89 passed, 0 failed"
```

GitHub Actions runs the build and these tests on every push and pull request.

## Project structure

```
src/
├── components/     reusable pieces: intro, flowers, studio, letter, send, inbox, garden, layout, ui
├── pages/          one file per address (Home, Create, Write, Send, Inbox, MyGarden, Shared…)
├── data/           flowers and their meanings, wrapping, letter themes, handwriting, templates
├── lib/            the Supabase client and every database call
├── auth/           who is signed in, and pages that need an account
└── styles/         design tokens for both themes, and shared styles
supabase/
├── migrations/     the database: tables, security rules and functions, in order
└── tests/          the permission tests
docs/               the step-by-step guide, screenshots and the share image
```

There is a full annotated tree in the [guide](docs/GUIDE.md#3-how-the-folders-are-organised).

## Deploying

The site is a static build, so any static host works. On Vercel:

1. Import the repository. Vercel detects Vite on its own.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as environment variables.
3. In Supabase, go to **Authentication → URL Configuration** and add the Vercel address as the Site URL and a Redirect URL.

`vercel.json` sends every address to the app, so links like `/inbox` work on refresh. Before sharing the site widely, work through the [going-live checklist](docs/GUIDE.md#going-live-checklist).

## What could come next

- Email when a bouquet arrives, using a Supabase Edge Function and a mail service
- A custom domain
- Rate limits on sending
- Seasonal flowers and more handwriting styles

## Credits

- Typefaces: Bodoni Moda, Jost, La Belle Aurore, Caveat, Homemade Apple, Dancing Script, Great Vibes, Parisienne, Patrick Hand, Special Elite, Cormorant Garamond and Kalam, all under the SIL Open Font License, through [Fontsource](https://fontsource.org).
- Flower meanings follow the Victorian language of flowers (floriography).

## Licence

[MIT](LICENSE). You're welcome to learn from it and build on it.
