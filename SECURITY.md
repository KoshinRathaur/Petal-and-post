# Security

## Reporting a problem

If you find a way to read or change someone else's bouquets, letters or account, please don't open a public issue. Use GitHub's **Report a vulnerability** button on the repository's **Security** tab instead, so it stays private until it's fixed.

Please include what you did, what you expected, and what happened instead.

## Keys and secrets

- The only Supabase key in the browser is the **publishable** key (`sb_publishable_…`). It is meant to be public; Row Level Security decides what it can reach.
- The **secret** key (`sb_secret_…`) is never used by this app and must never appear in the code, in a `VITE_` variable, or in a commit.
- `.env.local` holds your own settings and is ignored by Git.

If a secret key is ever committed by mistake, deleting the commit isn't enough, because it stays in the history. Create a new secret key in Supabase (**Project Settings → API Keys**), delete the old one, then remove it from the code.
