# Sholagraphics Portfolio

A responsive dark + gold creative portfolio with a Supabase-powered admin dashboard, project likes and view counters.

## Included
- `index.html` — public portfolio
- `admin.html` — private sign-in and content dashboard
- `app.js`, `admin.js`, `styles.css`, `admin.css`
- `supabase-setup.sql` — database, security policies, counters and image storage setup
- `config.example.js` — configuration template

## 1. Create the free database
1. Create a project at https://supabase.com/ (choose the Free plan).
2. In Project Settings → API, copy the Project URL and anon/public key.
3. In the Supabase SQL Editor, run the complete `supabase-setup.sql` script.
4. In Authentication → Users, add your own administrator user with your email and a strong password. Disable public sign-ups in Authentication settings so nobody can create an account.
5. Copy `config.example.js` to a new file named `config.js`. Put your project URL and anon/public key in it. Do not use a service-role key.
6. Add `<script src="config.js"></script>` before `app.js` in `index.html`. (The admin page already loads it.)

## 2. Test locally
Serve this folder with a local static server (for example VS Code Live Server). Open `index.html`; open `admin.html` to sign in and publish your first project. Opening files directly with `file://` may prevent some browser features from working.

## 3. Publish free with Cloudflare Pages
1. Create a GitHub account if you do not already have one.
2. Create a new repository and upload the website files, including your private `config.js` (the anon key is designed for public browser use when RLS is correctly configured; never include a service-role key).
3. In Cloudflare, open Workers & Pages → Create → Pages → Connect to Git.
4. Select your repository. Framework preset: None. Build command: leave blank. Build output directory: `/` (or the repository root, depending on the setup screen).
5. Deploy. Cloudflare gives you a free `*.pages.dev` address.
6. Test the public site and `/admin.html`.

## Security and behaviour
- Public visitors can only read published projects.
- Only authenticated users can create, edit and delete projects. Keep account sign-ups disabled and only create your own admin user.
- Likes are limited to one per browser using local storage; this is a convenience, not strong anti-fraud protection. Clearing browser storage or changing devices can allow another like.
- Views are counted once per browser tab session for each project. This is not a unique-person analytics system; refreshes in the same session do not repeatedly add views.
- The counter functions update totals atomically in the database.
- The public Supabase anon key is not a secret. Database security relies on the included Row Level Security policies. Never put the Supabase service-role key in frontend files.
- Supabase Free projects may pause after inactivity and have quotas/limits. Cloudflare and Supabase free-plan terms can change.

## Contact details
Update the email and WhatsApp links in `index.html` to your real contact details before publishing.
