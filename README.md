# TradeVault — Netlify-ready

## 1. Deploy
1. Create a GitHub repository and upload the complete contents of this folder.
2. In Netlify: Add new project → Import from GitHub → select repository → Deploy.
3. In Netlify: Site configuration → Environment variables → Add:
   `ALPHA_VANTAGE_API_KEY` = your private Alpha Vantage key.
4. Trigger a new deploy after adding the variable.

## 2. Calendar
The frontend calls only `/.netlify/functions/calendar`.
The Netlify function calls Alpha Vantage from the server, so the API key never appears in the browser or GitHub.

## 3. Store user data securely
1. Create a Supabase project.
2. SQL Editor → paste and run `supabase-schema.sql`.
3. In Authentication → Providers, enable Email. Configure your production site URL before launch.
4. Create a private storage bucket named `trade-screenshots` if screenshots are enabled later.

## 4. Production requirements before selling subscriptions
- Replace localStorage trade code with Supabase Auth + database writes before real users.
- Put all payment logic in a verified backend webhook; never unlock Pro only in browser JavaScript.
- Create privacy policy, terms, imprint/legal notice and risk disclaimer.
- Add a custom domain when ready (the hosting can remain Netlify Free; domains are sold separately).

## Important
This folder prepares hosting, calendar API secrecy, and a database schema. It does not expose a payment key or insert any secrets into source files.
