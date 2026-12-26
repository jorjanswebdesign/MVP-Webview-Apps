# WebView Builder
Landing page, Supabase auth and dashboard (Vite, plain JS). Needs Node 20+.
APK building and payments are NOT implemented: apps are saved as drafts.

## Setup
1. Create a Supabase project. Run `supabase/schema.sql` in the SQL Editor.
2. Copy `.env.example` to `.env`; fill in the Project URL and anon/publishable key.
3. `npm install`, then `npm run dev` (http://localhost:5173).

## Google sign-in
1. Google Cloud Console > Google Auth Platform: set up the consent screen (add test users while in Testing).
2. Clients > Create client > Web application.
   - Authorized JavaScript origins: `http://localhost:5173` and your Vercel URL
   - Authorized redirect URI: `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
3. Supabase > Authentication > Sign In / Providers > Google: enable, paste Client ID and Secret.
4. Authentication > URL Configuration: Site URL = your Vercel URL. Add redirect URLs
   `http://localhost:5173/dashboard` and `https://YOUR-APP.vercel.app/dashboard`.

## Deploy on Vercel
Import the GitHub repo (framework: Vite). Add env vars `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`, then deploy. Redeploy after changing them.

## Push (PowerShell, new empty repo)
```powershell
git init
git add .
git commit -m "Add WebView Builder landing page and auth"
git branch -M main
git remote add origin https://github.com/YOUR-USER/webview-builder.git
git push -u origin main
```
