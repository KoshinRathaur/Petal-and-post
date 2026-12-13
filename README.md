# Petal & Post

A little garden of messages: arrange a bouquet, tuck a letter inside, send it to someone.

This repository is built in phases. **Phases 1 and 2 are done**: the homepage (with its scroll story), navigation, visual identity, flower carousel, the Garden page, and the bouquet studio at `/create`. The Inbox and Profile pages show a placeholder saying which phase builds them.

---

## 1. What you need installed (one time)

| Tool | Why | Check it's installed |
|---|---|---|
| **Node.js 20 or newer** (LTS from nodejs.org) | Runs the dev server and build tools | `node -v` |
| **Git** (git-scm.com) | Saves versions of your code and pushes them to GitHub | `git --version` |
| **VS Code** (code.visualstudio.com) | Code editor | — |
| A **GitHub** account | Stores your code online | — |
| A **Vercel** account (sign in with GitHub) | Hosts the live site | — |
| A **Supabase** account (sign in with GitHub) | Database + login, from Phase 4 | — |

## 2. Run it on your computer

```bash
# 1. go into the project folder (wherever you unzipped it)
cd petal-and-post

# 2. download the libraries listed in package.json into node_modules/
npm install

# 3. start the development server
npm run dev
```

Open the address it prints (usually http://localhost:5173). Edit any file in `src/` and the browser updates instantly. Stop the server with `Ctrl + C`.

Other commands:

- `npm run build` creates the optimised site in `dist/`. Vercel runs this for you.
- `npm run preview` serves that `dist/` folder locally, so you can check the production version.

## 3. How the folders are organised

```
petal-and-post/
├── index.html              the single HTML page React mounts into
├── package.json            project name, scripts, and the list of libraries
├── vite.config.js          settings for Vite (the dev server / bundler)
├── vercel.json             tells Vercel to send every URL to index.html (needed for /garden, /inbox…)
├── .env.example            template for your secret settings (copy to .env.local in Phase 4)
├── .gitignore              files Git must never upload (node_modules, .env.local…)
├── public/                 files served as-is (favicon)
└── src/
    ├── main.jsx            entry point: loads fonts + global CSS, starts React and the router
    ├── App.jsx             the list of pages (routes)
    ├── styles/
    │   ├── tokens.css      ★ all colours, fonts and sizes; change the look here
    │   ├── global.css      base styles shared by every page
    │   └── buttons.css
    ├── data/
    │   ├── flowers.js      the 12 flowers, their colours and meanings
    │   ├── decor.js        greenery (eucalyptus, fern, olive) and extras (pearls, butterfly)
    │   ├── catalog.js      one lookup for anything that can go in a bouquet
    │   ├── wrapping.js     wrapping papers, ribbon styles and colours
    │   └── templates.js    the ready-made bouquets (the first four are the homepage collections)
    ├── utils/
    │   └── color.js        darken / lighten a colour
    ├── components/
    │   ├── layout/         Navbar, Footer, Layout (page frame), Page (fade between pages)
    │   ├── flowers/        FlowerArt (one flower), BouquetScene (a whole arrangement), Bouquet (stems → arrangement)
    │   ├── home/           homepage sections: Hero, FlowerOfTheDay, FlowerCarousel, Collections, ScrollStory
    │   ├── studio/         the bouquet studio: Studio, StudioCanvas, Palette, Inspector, TemplateStrip,
    │   │                   PreviewDialog, SavedDialog, useHistory (undo/redo), storage (saving)
    │   └── ui/             small reusable bits: WaxSeal, Postmark, FloatingPetals, Unfinished
    └── pages/              one file per page: Home, Garden, Create, Inbox, Profile, NotFound
```

**Rule of thumb:** a *page* is something with its own URL; a *component* is a reusable piece of a page. Each component keeps its CSS in a file next to it.

### Changing the look

Open `src/styles/tokens.css`. The palette is "airmail vellum": a cool green-grey paper (`--vellum`), deep spruce ink (`--spruce`), and accents taken from the flowers (rose, hydrangea, butter, sage). Change a hex value there and the whole site follows.

The fonts are Bodoni Moda (headings), Jost (interface text) and La Belle Aurore (handwriting). They are installed from npm (`@fontsource…` packages) and bundled with the site, so nothing loads from Google at runtime.

### How the flowers are drawn

There are no image files. `FlowerArt.jsx` builds each flower from SVG shapes (petals rotated around a centre). Every flower uses the same 120 × 200 drawing box with the stem end at the bottom centre, so `Bouquet.jsx` can rotate and scale any flower around that point and they all meet in the wrapping paper. The studio in Phase 2 reuses exactly these pieces.

### How the studio works

An arrangement is plain data:

```js
{
  items:  [{ id: 'i1', type: 'rose', variant: 'blush', x: 300, y: 558, rotation: -12, scale: 1.7 }, ...],
  paper:  'airmail',
  ribbon: { style: 'bow', color: 'spruce' }
}
```

`BouquetScene` draws any arrangement, and the studio only ever changes this object. `useHistory.js` keeps older copies of it, which is all undo and redo are. In Phase 4 this same object goes into the `flower_data` / `wrapping_data` columns in Supabase.

For now, **Save** stores bouquets in your browser (`localStorage`) on this device only. Your work in progress is also kept automatically, so a refresh doesn't lose it. Phase 4 moves saving to the database.

Studio controls: tap a flower to drop it into the bouquet, or drag it from the left panel onto the paper. Drag a flower to move it. Drag the round handle above it to turn it and change its size. Keyboard: arrows move, `[` `]` turn, `-` `+` resize, Delete removes, Ctrl Z / Ctrl Y undo and redo.

## 4. Save your work with Git and GitHub

```bash
git init                         # (already done if you got this from me; harmless to repeat)
git add .
git commit -m "Phase 1: homepage, garden, flower carousel"
```

Then on github.com: **New repository** → name it `petal-and-post` → leave every box unticked → **Create**. GitHub shows two lines like these; run them:

```bash
git remote add origin https://github.com/YOUR-USERNAME/petal-and-post.git
git branch -M main
git push -u origin main
```

From now on, after each change: `git add .` → `git commit -m "what changed"` → `git push`.

## 5. Put it on the internet with Vercel

1. Go to vercel.com → **Add New… → Project**.
2. Pick the `petal-and-post` repository → **Import**.
3. Vercel detects **Vite** automatically (build command `npm run build`, output folder `dist`). Click **Deploy**.
4. In about a minute you get a live address like `petal-and-post.vercel.app`.

Every `git push` to `main` now redeploys the site automatically.

## 6. API keys: the idea before we use them (Phase 4)

Supabase gives you two kinds of key:

| Key | Looks like | Where it may live | What it can do |
|---|---|---|---|
| **Publishable** | `sb_publishable_…` | In the browser. It is meant to be public. | Only what your **Row Level Security** rules allow |
| **Secret** | `sb_secret_…` | Only on a server. Never in React code. | Everything, ignoring all security rules |

(Older Supabase projects call these the `anon` and `service_role` keys; Supabase is retiring those names.)

How we will handle them:

1. Copy `.env.example` to a new file called `.env.local` and paste in your project URL and publishable key.
2. Vite only exposes variables that start with `VITE_` to the browser, and you read them in code as `import.meta.env.VITE_SUPABASE_URL`.
3. `.env.local` is in `.gitignore`, so it never goes to GitHub. On Vercel, you type the same two values into **Project → Settings → Environment Variables**.
4. The real protection is not hiding the key, it's the database rules (RLS) that say "a user can only read bouquets where they are the sender or the recipient". We write those in Phase 4.

## 7. The roadmap

| Phase | What gets built |
|---|---|
| **1 ✓** | Homepage, navigation, look and feel, flower carousel, Garden page |
| **2 ✓** | Bouquet studio: drag, rotate, resize, colours, wrapping, ribbon, undo/redo, templates; homepage scroll story |
| 3 | Letter composer: paper, handwriting fonts, stamps, themes, live preview |
| 4 | Supabase: tables, Row Level Security, sign up / log in / log out, usernames |
| 5 | Sending: find a user, send, private share links, anonymous option |
| 6 | Inbox: envelopes, opening animation, unread badge |
| 7 | Forever Garden, saved bouquets, notes, reply bouquets |
| 8 | Scheduled delivery, shareable cards, accessibility pass, testing, final deploy |
