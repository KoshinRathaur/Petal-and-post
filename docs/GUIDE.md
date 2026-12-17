# Petal & Post: the step-by-step guide

This guide walks through the whole project from an empty folder to a live site: installing the tools, how the code is organised, every Supabase setup step, what API keys are and which ones are safe where, and the checklist for going live. The short overview is in the [README](../README.md).

The project was built in phases. **All eight phases are done**: the homepage (with its scroll story), navigation, light and dark themes, the flower carousel, the Garden page, the bouquet studio at `/create`, the letter composer at `/create/letter`, accounts (sign up, sign in, profile) backed by a Supabase database, sending (to another person, or as a private link anyone can open at `/b/…`), the inbox, where bouquets arrive as sealed envelopes you open, and the Forever Garden at `/garden/mine`, a gallery of everything you've received and sent, with favourites and private notes.

**Doing Phase 4 for the first time?** Jump to [Phase 4 setup](#phase-4-setup-connect-supabase). Until you do it, the app still runs; bouquets just save in the browser.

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
├── .env.example            template for your settings (copy to .env.local, see Phase 4 setup)
├── .gitignore              files Git must never upload (node_modules, .env.local…)
├── public/                 files served as-is (favicon)
├── supabase/
│   ├── migrations/0001_petal_and_post.sql   ★ the database: tables, security rules, sign-up trigger
│   ├── migrations/0002_sending.sql          sending and private links (Phase 5)
│   ├── migrations/0003_inbox.sql            the inbox, opening, unread count (Phase 6)
│   ├── migrations/0004_garden.sql           the Forever Garden and notes (Phase 7)
│   ├── migrations/0005_capsules.sql         message capsules and sealed links (Phase 8)
│   └── tests/permissions.test.mjs           optional: proves the security rules on a local copy
└── src/
    ├── main.jsx            entry point: loads fonts + global CSS, starts React and the router
    ├── App.jsx             the list of pages (routes)
    ├── lib/
    │   ├── supabase.js     ★ the Supabase client, made from your two .env.local values
    │   ├── cloudBouquets.js  save / list / delete / send bouquets in the database
    │   ├── inbox.js        the recipient's side: inbox, opening, keeping, unread count
    │   ├── garden.js       the Forever Garden: list, favourites, notes
    │   ├── flowerMessage.js  the language of flowers and the secret combinations
    │   └── shareCard.jsx   draws a bouquet card as a PNG image
    ├── auth/
    │   ├── AuthProvider.jsx  who is signed in, shared with every page (useAuth)
    │   └── RequireAuth.jsx   wrap a page so only signed-in people can open it
    ├── styles/
    │   ├── tokens.css      ★ all colours (light and dark), fonts and sizes; change the look here
    │   ├── global.css      base styles shared by every page
    │   ├── buttons.css
    │   └── feedback.css    toasts and the Arrange / Write / Send steps
    ├── data/
    │   ├── flowers.js      the 12 flowers, their colours and meanings
    │   ├── decor.js        greenery (eucalyptus, fern, olive) and extras (pearls, butterfly)
    │   ├── catalog.js      one lookup for anything that can go in a bouquet
    │   ├── wrapping.js     wrapping papers, ribbon styles and colours
    │   ├── letters.js      letter themes and first lines, papers, handwriting, stamps, seals, checks
    │   └── templates.js    the ready-made bouquets (the first four are the homepage collections)
    ├── utils/
    │   └── color.js        darken / lighten a colour
    ├── components/
    │   ├── layout/         Navbar, Footer, Layout (page frame), Page (fade between pages)
    │   ├── flowers/        FlowerArt (one flower), BouquetScene (a whole arrangement), Bouquet (stems → arrangement)
    │   ├── home/           homepage sections: Hero, FlowerOfTheDay, FlowerCarousel, Collections, ScrollStory
    │   ├── intro/          the opening animation: CherryTree (the swaying tree) and Intro (falling petals, timing)
    │   ├── studio/         the bouquet studio: Studio, StudioCanvas, Palette, Inspector, TemplateStrip,
    │   │                   PreviewDialog, SavedDialog, Steps, useHistory (undo/redo), storage (saving)
    │   ├── letter/         the letter composer: Composer, LetterCard (the letter itself), PreviewScene, Stamp
    │   ├── send/           SendPage: choose a person or a private link, then send
    │   ├── inbox/          Envelope: the envelope drawing, used in the inbox and when opening
    │   ├── garden/         GardenTabs: switch between the flower register and your own garden
    │   └── ui/             small reusable bits: WaxSeal, Postmark, FloatingPetals, ThemeToggle, Unfinished
    └── pages/              one file per page: Home, Garden, Create, Write, Send, Shared (/b/…), Inbox, OpenBouquet (/inbox/…), MyGarden (/garden/mine), Memory (/garden/mine/…), Profile, AuthPage, NotFound
```

**Rule of thumb:** a *page* is something with its own URL; a *component* is a reusable piece of a page. Each component keeps its CSS in a file next to it.

### Changing the look, and how the two themes work

Open `src/styles/tokens.css`. Components never use raw colours; they use names like `--bg` (page), `--surface` (cards), `--ink` (text), `--accent` (main buttons) and `--stage` (the backdrop behind bouquets). The file defines those names twice: once for light, and once under `[data-theme='dark']` for the "garden at night" look.

The sun/moon button in the navbar flips `data-theme` on the `<html>` element and remembers the choice in `localStorage`. A few lines in `index.html` apply the saved choice (or your device's own light/dark setting) before the page draws, so there's no white flash when you load in dark mode.

Flower cards are tinted by their own flower colour (`--tint`). In light mode that's a soft wash, and in dark mode it's a glow.

The fonts are Bodoni Moda (headings), Jost (interface text), and four handwriting fonts for letters (La Belle Aurore, Caveat, Homemade Apple, Dancing Script). They are installed from npm (`@fontsource…` packages) and bundled with the site, so nothing loads from Google at runtime.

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

When you're signed in, **Save** stores the bouquet in your Supabase account. When you're not, it stays in this browser (`localStorage`). Your work in progress is always kept in the browser, so a refresh doesn't lose it.

Studio controls: tap a flower to drop it into the bouquet, or drag it from the left panel onto the paper. Drag a flower to move it. Drag the round handle above it to turn it and change its size. Keyboard: arrows move, `[` `]` turn, `-` `+` resize, Delete removes, Ctrl Z / Ctrl Y undo and redo.

### How the letter works

The composer is split into three short steps: **Who it's for** (the occasion, from an *Everyday* group and a *Romantic* group, plus their username and a name for the bouquet), **Your message** (the letter and how you sign it), and **Decorate** (optional paper, ten handwriting styles, a separate handwriting for your signature, stamp, seal and pressed flowers). Romantic occasions come with a suggested look you can apply in one click. The *Hindi & English* handwriting (Kalam) also writes Devanagari.

To add an occasion, add an entry to `THEMES` in `src/data/letters.js`. To add a handwriting, install its `@fontsource` package, import it in `src/main.jsx`, and add it to `HANDWRITING`. Pressing Next checks that step before moving on. All three steps edit one `letter` object, and the preview draws that same object:

```js
{
  theme: 'birthday', title: 'For Asha, on her birthday', recipient: 'asha_k',
  message: 'Happy birthday! …', signature: 'Meera', anonymous: false,
  paper: 'blush', font: 'caveat', signFont: 'same', stamp: 'butterfly', seal: 'crimson', corners: 'daisy'
}
```

`validateLetter()` in `src/data/letters.js` checks it before saving: a title (up to 60 characters), a message (up to 1000), a username made of lowercase letters, numbers and underscores (3 to 20), and a signature of up to 40. Errors appear next to the field, and the cursor jumps to the first one.

In the database these fields live in the `bouquets` table: `title`, `message`, `sender_signature` and `is_anonymous`. The look (paper, handwriting, stamp, seal, corners) goes into the `letter_data` JSON column, next to `flower_data` and `wrapping_data`. The translation happens in `src/lib/cloudBouquets.js`. `recipient_id` is filled in when the bouquet is actually sent (Phase 5).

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

## 6. API keys, explained

Supabase gives you two kinds of key:

| Key | Looks like | Where it may live | What it can do |
|---|---|---|---|
| **Publishable** | `sb_publishable_…` | In the browser. It is meant to be public. | Only what the **Row Level Security** rules allow |
| **Secret** | `sb_secret_…` | Only on a server. **Never** in this React app. | Everything, ignoring all security rules |

(Older Supabase projects call these the `anon` and `service_role` keys. Supabase is retiring those names.)

Why it's fine for the publishable key to be public: Vite copies every `VITE_…` variable into the JavaScript that every visitor downloads, so anyone *can* read it. The protection is the database rules in `supabase/migrations/0001_petal_and_post.sql`. For example, "a person can only see bouquets where they are the sender". Even with the key, a stranger gets nothing they aren't allowed.

This app never needs the secret key. `src/lib/supabase.js` refuses to start if a secret key is pasted in by mistake.

## Phase 4 setup: connect Supabase

Supabase moves its menus around now and then. If a label below doesn't match exactly, look for the nearest equivalent.

### Step 1: create a project

1. Sign in at supabase.com and click **New project**.
2. Name it `petal-and-post` and pick the region closest to you (Mumbai, if you're in India).
3. Set a **database password** and keep it in a password manager. The app doesn't use it, but you may need it later.
4. Wait a minute or two for the project to start.

### Step 2: create the tables and rules

1. Left sidebar: **SQL Editor** → **New query**.
2. Open `supabase/migrations/0001_petal_and_post.sql` in VS Code, copy all of it, paste it in, and click **Run**. You should see *Success. No rows returned*.
3. Check in **Table Editor**: there are four tables (`profiles`, `flowers`, `bouquets`, `saved_bouquets`), and `flowers` has 12 rows.

Run this file **once**. Running it again gives "already exists" errors and changes nothing.

### Step 3: copy your project URL and publishable key

1. Click **Connect** at the top of the dashboard, or go to **Project Settings → API Keys**.
2. Copy the **Project URL** (`https://abcd1234.supabase.co`).
3. Copy the **Publishable key** (`sb_publishable_…`). If you only see `anon` and `service_role`, click **Create new API keys** first.

### Step 4: put them in `.env.local`

In the project folder:

```bash
cp .env.example .env.local
```

Open `.env.local` and paste your two values:

```
VITE_SUPABASE_URL=https://abcd1234.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxx
```

Then **stop and restart** `npm run dev`, because Vite only reads `.env.local` when it starts. A **Sign in** button appears next to the theme toggle.

Check that Git ignores it: `git status` must **not** list `.env.local`.

### Step 5: tell Supabase where your site lives

**Authentication → URL Configuration**:

- **Site URL**: `http://localhost:5173` for now.
- **Redirect URLs**: add `http://localhost:5173/**`. After Step 7, add your Vercel address too (`https://your-site.vercel.app/**`).

These are where the "confirm your email" link is allowed to send people back to.

### Step 6: try it

1. Click **Sign in → Make an account**, choose a username, and sign up.
2. Supabase emails a confirmation link (check spam). Click it and you land back on the site, signed in. *The free built-in email service only sends a few emails per hour and is meant for testing. While developing, you can turn off **Authentication → Sign In / Providers → Email → Confirm email** so new accounts are signed in at once. Turn it back on before real people use the site.*
3. In **Table Editor → profiles**, your row appears. That row was made by the `handle_new_user` trigger in the SQL file.
4. Arrange a bouquet and click **Save**. A row appears in **bouquets**, and your bouquet shows on **My Profile**.
5. Sign out and sign back in: everything is still there.

Bouquets you saved in the browser before you had an account show up on the profile page under **On this device**, with a button to move them into your account.

### Step 7: add the keys to Vercel

Your `.env.local` never leaves your computer, so Vercel needs its own copy:

1. Vercel → your project → **Settings → Environment Variables**.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with the same values, for **Production** and **Preview**.
3. **Deployments** → the latest one → **⋯ → Redeploy**. Variables are baked in when the site is built, so an old build won't see them.
4. Back in Supabase (Step 5), set **Site URL** to your Vercel address and add it to **Redirect URLs**.

### Optional: test the security rules yourself

```bash
npm install --no-save embedded-postgres@17.12.0-beta.19 pg
node supabase/tests/permissions.test.mjs
```

This starts a throwaway Postgres on your computer (not your real project), runs the SQL file, then acts as different people to prove who can see and change what. Expect `89 passed, 0 failed`.

### What the database looks like

| Table | What it holds | Who can see a row |
|---|---|---|
| `profiles` | username, display name | any signed-in person (needed to find someone to send to) |
| `flowers` | the 12 flowers and meanings | everyone |
| `bouquets` | stems, wrapping, letter, sender, recipient | for now, only the person who made it; recipients get a safe way in during Phases 5 and 6 |
| `saved_bouquets` | your Forever Garden, with notes | only you |

Some things the database itself enforces, whatever the website does: usernames are 3–20 lowercase letters, numbers or underscores, and can't be changed. A bouquet has 1–40 stems. Titles are up to 60 characters and messages up to 1000. Nobody can save a bouquet "as" someone else, and a sent bouquet can't be edited or deleted.

## Phase 5 setup: switch on sending

One more SQL file, run the same way as the first:

1. Supabase → **SQL Editor** → **New query**.
2. Paste all of `supabase/migrations/0002_sending.sql` and click **Run**. You should see *Success. No rows returned*.

That's all. There are no new keys or settings.

### How sending works

1. **Arrange → Write → Send.** On the Send page you choose **To someone on Petal & Post** (search by username or name) or **As a private link**. You also choose whether to **show your name**.
2. Pressing Send saves the bouquet to your account, then calls the database function `send_bouquet()`. That function checks, inside the database:
   - the bouquet is yours and hasn't been sent already
   - it has a name and a message
   - the username exists and isn't you
   - you haven't sent more than 50 today

   Only then does it set the recipient and the sent time. The website itself is not allowed to change those columns (see the GRANTs in the first SQL file), so nobody can skip the checks.
3. Every sent bouquet has a **private link** (`/b/` plus a long random code). Opening it calls `get_shared_bouquet()`, which returns only what's safe to show: no drafts, and no name or signature when you sent it anonymously. People don't need an account to open a link.
4. Your **profile** marks each bouquet as *Draft*, *Sent to @someone* or *Shared by link*, with **Copy link** for sent ones.

The person you send to finds it in their **Inbox** (Phase 6).

### Try it with two accounts

You need two accounts to send between. Either ask someone to sign up, or make a second one yourself with another email address. With a Gmail address you can use `yourname+test@gmail.com`; it arrives in the same inbox but counts as a new email. To be signed in as both at once, use a private (incognito) window for the second account.

## Phase 6 setup: switch on the inbox

Run one more SQL file: Supabase → **SQL Editor** → **New query** → paste all of `supabase/migrations/0003_inbox.sql` → **Run**.

### How the inbox works

- **Recipients never read the `bouquets` table directly.** They call `get_inbox()`, which returns only bouquets sent to them. When a bouquet was sent anonymously, it replaces the sender's name, username and signature with nothing, so "anonymous" holds even for someone calling the API by hand.
- **Breaking the seal** calls `mark_opened()`, which only works for the actual recipient.
- **The badge** next to Inbox comes from `unread_count()`. The app checks it when you sign in, every minute, and whenever you come back to the tab (see `AuthProvider.jsx`).
- **Keep in my garden** adds a row to `saved_bouquets`. Phase 7 turns those into the Forever Garden.
- **Send a bouquet back** starts a new bouquet with the letter already addressed to the sender. It's only offered when the sender showed their name, because there's no one to reply to otherwise.
- **The opening animation** has four stages: sealed → the flap opens → the bouquet rises → the flowers settle and the letter slides in. They're in `src/pages/OpenBouquet.jsx` and `src/components/inbox/Envelope.jsx`. If your device asks for reduced motion, it skips straight to the letter. An envelope you've already opened goes straight to the letter too, with **Open it again** to replay.

## Phase 7 setup: switch on the Forever Garden

One more SQL file: Supabase → **SQL Editor** → **New query** → paste all of `supabase/migrations/0004_garden.sql` → **Run**.

### How the garden works

- **The Garden** in the menu now has two sides: *Flowers and meanings* (the register, open to everyone) and *My Forever Garden* (yours, after signing in).
- Your garden shows every bouquet **you've sent** and every bouquet **you've received and opened**. Unopened envelopes stay out, so the garden never spoils the opening. It comes from `get_garden()`, which hides anonymous senders exactly like the inbox does.
- **The heart** marks a favourite: a row in `saved_bouquets`, which only you can read.
- **Notes**: open any bouquet in the garden and write what it meant to you. `set_garden_note()` saves it, and writing a note also makes the bouquet a favourite. Notes are private: the sender never sees them. Removing a favourite removes its note too.
- **Replies are threaded.** "Send a bouquet back" (from the inbox or the garden) remembers which bouquet you're answering. The other person sees "In reply to …" on the envelope and the letter.

## Phase 8 setup: capsules

The last SQL file: Supabase → **SQL Editor** → **New query** → paste all of `supabase/migrations/0005_capsules.sql` → **Run**.

### What Phase 8 added

- **Message capsules.** On the Send page, choose **On a day I choose** and pick a day and time, up to a year ahead. The bouquet is stored with a `scheduled_at` time. The inbox, the unread badge, the garden and the private link simply ignore it until that moment. Nothing runs in the background to "deliver" it: when the time passes, the next request just includes it. Before then, the link shows a sealed envelope with only who it's from and when it opens.
- **The language of flowers.** "Read what the flowers are saying" (on opened bouquets, links and the garden) turns the flowers' meanings into a sentence. Some pairs unlock a **hidden message**: crimson roses with forget-me-nots, for example. The studio tells you when you've found one. The combinations live in `SECRET_COMBINATIONS` in `src/lib/flowerMessage.js`, so add your own there.
- **Bouquet cards.** "Save as an image" draws a 1080 × 1350 card with the bouquet, its name and who it's from, and saves it as a PNG. On phones it opens the share sheet, so you can post it straight to WhatsApp or Instagram. It's all done in the browser with a `<canvas>`, and the code is only downloaded when someone asks for a card.
- **Accessibility.** Every page was checked with axe-core in light and dark, with no problems left. Pink text uses a deeper rose (`--rose-ink`) so it's readable. Everything can be done with a keyboard, including picking flowers on the canvas ("Choose a piece to edit"). People who ask their device for reduced motion get still pages and skip the animations.

## Going live checklist

Work through this before you give the link to real people.

1. **All five SQL files have been run, in order:** `0001` → `0002` → `0003` → `0004` → `0005`. In **Database → Functions** you should see `send_bouquet`, `get_inbox`, `get_garden` and the others.
2. **Turn email confirmation back on:** **Authentication → Sign In / Providers → Email → Confirm email**. This proves each address belongs to the person signing up.
3. **Use a real email sender.** Supabase's built-in email is meant for testing and only sends a handful per hour. For real users, set up your own SMTP (for example Resend or Brevo, both of which have free tiers) under **Authentication → Emails → SMTP settings**.
4. **Point Supabase at the live site:** **Authentication → URL Configuration**. Set **Site URL** to your Vercel address, and keep both it and `http://localhost:5173/**` in **Redirect URLs**.
5. **Vercel has both variables** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) for Production and Preview, and you've redeployed since adding them.
6. **Run Supabase's advisors:** **Advisors → Security Advisor** and **Performance Advisor**. Every table already has Row Level Security on, so there should be no "RLS disabled" warnings. Read anything else they flag.
7. **Check no secret has leaked:** search your GitHub repo for `sb_secret`. It should find nothing. If it ever does, create a new secret key in Supabase and delete the old one.
8. **Do one full run-through on your phone:** sign up, make a bouquet, write the letter, send it to a second account, open it there, keep it, write a note, send a capsule for 15 minutes ahead, and open a private link while signed out. Try dark mode too.
9. **Know that free projects sleep.** Supabase can pause a free project that has had no activity for a while. If the site suddenly can't sign anyone in, open the dashboard and restore it.

**Demo data:** don't put pretend bouquets into your real project. If you want a demo to show people, make a second Supabase project called `petal-and-post-demo`, run the same SQL files there, fill it with sample accounts, and connect it to a separate Vercel project. That way demo data is clearly separate from real people's letters.

## 7. The roadmap

| Phase | What gets built |
|---|---|
| **1 ✓** | Homepage, navigation, look and feel, flower carousel, Garden page |
| **2 ✓** | Bouquet studio: drag, rotate, resize, colours, wrapping, ribbon, undo/redo, templates; homepage scroll story |
| **3 ✓** | Letter composer: paper, handwriting fonts, stamps, themes, live preview; light/dark themes |
| **4 ✓** | Supabase: tables, Row Level Security, sign up / sign in / sign out, usernames, profile, saving to your account |
| **5 ✓** | Sending: find a user, send, private share links, anonymous option |
| **6 ✓** | Inbox: envelopes, opening animation, unread badge, keep, reply |
| **7 ✓** | Forever Garden, favourites, private notes, threaded reply bouquets |
| **8 ✓** | Message capsules, the language of flowers and hidden messages, shareable image cards, accessibility pass, going-live checklist |
