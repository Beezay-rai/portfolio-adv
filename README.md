# Portfolio + CMS (Next.js 15, TypeScript, Supabase)

A public portfolio site and a private admin panel (`/admin`) to manage **work experience, education, projects and blog posts** (with cover images and inline images). Data lives in Supabase Postgres; images in Supabase Storage.

## Setup
1. Create a project at supabase.com.
2. SQL Editor → paste and run `supabase/schema.sql` (tables, RLS policies, `portfolio` storage bucket).
3. Authentication → Users → **Add user** (your email + password). Then Authentication → Sign In / Providers → **disable "Allow new users to sign up"** so only you can edit.
4. Copy `.env.example` to `.env.local` and fill in the Supabase Project URL + anon key (Project Settings → API). Set `NEXT_PUBLIC_SITE_URL` to your public site origin (use `http://localhost:3000` locally). Add the service-role key for server-side MFA recovery; never expose it with a `NEXT_PUBLIC_` prefix.
5. `npm install && npm run dev`
6. Visit `/admin`, sign in, add content. Edit your name/bio/links in `src/config/site.ts`.

For lost-authenticator recovery, configure the Supabase Auth **Magic Link** email template to include `{{ .Token }}` so it sends a numeric verification code, not just `{{ .ConfirmationURL }}` (which sends a link). In Supabase Auth → URL Configuration, set the Site URL and allowed redirect URLs to your deployed site. Set `NEXT_PUBLIC_SITE_URL` to that same deployed origin in your hosting environment; production recovery will not send an email if it is missing. After email verification, recovery removes the old authenticator and signs the user out; sign in again to enroll a replacement.

## Structure
```
supabase/schema.sql          DB schema, RLS, storage policies
src/
  middleware.ts              Protects /admin/*
  config/
    site.ts                  Name, bio, socials
    resources.ts             CMS field definitions (drives forms, lists, saving)
  types/database.ts          Row types
  lib/
    queries.ts               Public read queries
    utils.ts                 Helpers
    supabase/                client / server / public / middleware clients
  actions/                   Server actions: auth.ts, resource.ts (save, delete, upload)
  components/
    ui/                      Markdown, Cover, Tags
    site/                    Header, Footer, Timeline, cards
    admin/                   ResourceForm, FieldInput, uploader, delete button
  app/
    (site)/                  Public pages: home, projects, blog
    admin/login              Sign-in
    admin/(panel)/           Dashboard + [resource] list / new / [id] edit
```

## Adding a new content type
1. Add a table in SQL (+ RLS). 2. Add an entry in `src/config/resources.ts`. 3. Add a query and page for the public side. The admin UI appears automatically.

## Deploy
Push to GitHub → import in Vercel → add the environment variables from `.env.example`, using the deployed origin for `NEXT_PUBLIC_SITE_URL`.
