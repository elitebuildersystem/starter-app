# Elite Builders

These changes add the Elite Builders apps to your app:

- an **Apps menu** that lists the apps each person's plan includes,
- an **/apps page** that opens the chosen app, with a Help button in its corner,
- a **server route** that opens an app for the signed-in person. Your secret key stays on the server.

## What changed

- `package.json` (changed)
- `supabase/functions/rack/handler.ts` (new)
- `supabase/functions/rack/index.ts` (new)
- `supabase/functions/rack/.env.example` (new)
- `src/rack/RackShell.tsx` (new)
- `src/rack/RackAppsPage.tsx` (new)
- `src/rack/RackAppsMenu.tsx` (new)
- `src/App.tsx` (changed)
- `supabase/config.toml` (changed)
- `.env.example` (changed)

## To finish

1. Set two secrets on your Supabase project (Supabase > Edge Functions > Secrets, or the CLI):
   RACK_SECRET_KEY = your rk_test_ key from the Elite Builders Portal
   RACK_PAGE_ORIGINS = your app's address, for example https://my-app.lovable.app
2. Deploy the function: supabase functions deploy rack (Lovable deploys it for you).
3. In the Elite Builders Portal, open Plans, and give the plan "everyone" the apps your users should see.
4. Check it: npx @elitebuilders/cli verify (every row should be green).

## Put the menu in your own nav

Add `<RackAppsMenu />` (from `src/rack/RackAppsMenu`) to your header or sidebar.

The full guide: https://docs.elitebuildersystem.com/rack/
