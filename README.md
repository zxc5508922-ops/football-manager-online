# Football Manager Online (prototype)

This is a static Vercel-ready website using the existing Supabase project.

## Deploy to Vercel
1. Create/sign in to a GitHub account and create a new repository.
2. Upload `index.html` and `app.js` from this folder to the repository root.
3. Sign in to Vercel with GitHub, choose **Add New → Project**, and import that repository.
4. Framework Preset: **Other**. Build Command: leave blank. Output Directory: `.`. Deploy.
5. Open the generated `https://....vercel.app` URL.

Supabase URL and publishable key are configured in `app.js`. The publishable key is intended for browser use; database security depends on the existing Supabase RLS policies.

## Current scope
- Email/password sign-up and login
- Create/join room by code
- Ready state and realtime lobby updates
- This is only an online lobby prototype. It does not yet implement the 90-minute match engine, tactical simulation, transfers, or full player database.
