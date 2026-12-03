# Toob shared comments setup

The player pages use Supabase for new comments, replies to shared comments, and video/comment reactions. Existing seeded comments and comments saved before this integration remain local and are not automatically uploaded.

## 1. Create the Supabase project

1. Create a project at [supabase.com](https://supabase.com/).
2. In **Authentication → Sign In / Providers**, enable **Anonymous Sign-Ins**. Visitors will not see a login screen; Supabase uses an anonymous identity so one visitor cannot modify another visitor's reactions.
3. Open **SQL Editor**, paste the contents of `setup.sql`, and run it.
4. In the project API settings, copy the **Project URL** and the **publishable key** (or legacy **anon** key). Do not use the `service_role` key.

The schema lets anyone read public comments and reactions. Anonymous visitors may post comments up to 2,000 characters, with display names up to 40 characters. Guest identities are not accounts users can recover; clearing browser data may create a new identity.

## 2. Configure the browser client

Edit the repository-root `supabase-config.js` and replace its two placeholders with the Project URL and publishable/anon key. This key is designed to be public, but the service-role key must never be placed in frontend code. Keep row-level security enabled.

The player pages load the Supabase client, `supabase-config.js`, and `shared-comments.js` before `aprojects.js`. Once the SQL and anonymous sign-ins are configured, new comments and replies to shared comments are visible to other visitors. Replies to pre-existing seeded comments remain local because those comments do not have shared database IDs.

Each browser stores its own anonymous Supabase identity. A visitor can choose a display name in their local profile, but names are not verified; clearing that browser's data creates a different guest identity. Do not copy existing local comments to Supabase automatically.

## 3. Enable YouTube channel avatars

1. In Google Cloud, enable **YouTube Data API v3** and create an API key. Restrict the key to that API. Do not put this key in any site file.
2. Install and authenticate the Supabase CLI, then link this folder to your Supabase project:
   ```powershell
   supabase login
   supabase link --project-ref YOUR_PROJECT_ID
   ```
3. Store the API key as a Supabase secret and deploy the Edge Function:
   ```powershell
   supabase secrets set YOUTUBE_API_KEY=YOUR_YOUTUBE_API_KEY
   supabase functions deploy channel-avatar
   ```
4. Add any new YouTube video IDs to the allowlist in `supabase/functions/channel-avatar/index.ts`. This prevents the public function from using your YouTube API quota to look up arbitrary videos.
5. Add your Fish avatar image at `images/fish.jpg`. YouTube videos use their channel avatars; Fish uses this local image.

If the function or browser config is not set up yet, videos show the existing default avatar and the browser console explains what is missing.

## 4. Publish the static site with GitHub Pages

The repository remote is `ntrable/tuner`, the current branch is `main`, and the repository-root `index.html` already forwards to Toob.

1. Commit and push the site files to the repository's `main` branch. Do not push any service-role key or other secret.
2. On GitHub, open **ntrable/tuner → Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Once GitHub Pages finishes deploying, the expected site URL is `https://ntrable.github.io/tuner/`.
5. Test the HTTPS site, not a `file://` URL. Supabase browser requests and YouTube embeds need a hosted origin.

GitHub Pages publishes the committed version of the repository. The Toob move and other local changes currently present in this workspace are not automatically published; review and commit them before enabling deployment.

## Important guest-posting limits

Display names are user-chosen and are not verified. Anyone can post public text and reactions, so do not collect private information. Anonymous identities and row-level security limit reaction edits to the visitor's own anonymous identity, but this is not a substitute for moderation or server-side rate limiting.
