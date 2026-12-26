# smartoai.apis

A Next.js directory for the complete `public-apis` dataset, with a private,
per-user API key system backed by Supabase.

## What ships

- Every API category and MCP server parsed from the foundation `README.md`, plus a reviewed key-free supplement with official provider links and anonymous-access caveats.
- Ranked browser search and a matching JSON search API, with access, auth,
  category, HTTPS, CORS, API/MCP and result-limit filters.
- Public access catalogs for key-free, credential-required, OAuth, other-auth,
  free-mention and explicit billing-mention entries; no shared credentials.
- A dependency-free CSS 3D landing visual, native scroll-driven page reveals
  and a scroll progress bar across the shared shell, with reduced-motion support.
- Authenticated key creation, one-time reveal, copy and revocation.
- Unique random keys (`sai_` + 256 random bits), globally unique hashes and
  prefixes, ownership enforced by `auth.uid()` and row-level security.
- `/api/account` verifies an active key and returns its owning user/key metadata.
- No third-party AI-provider gallery.

## Run

```sh
npm install
npm run dev
```

`npm run data` regenerates `src/data/directory.json` and
`public/data/directory.json` from `README.md` and the source-controlled
`src/data/keyfree-supplement.json`. `npm run build` runs the same step before
the production build. Generated datasets stay ignored; no credentials are
included in either source file.

## Supabase

Copy `.env.example` to `.env.local` and provide the project URL, publishable
key and server-only secret. Apply `supabase/migrations/20261221000000_user_api_keys.sql`
to the project. The browser uses authenticated RPCs for key management; the
server-only verification function is granted to `service_role` only.

Raw API keys are returned once and are never stored. The database stores only
SHA-256 hashes and non-sensitive metadata.

## Attribution

The foundation repository is <https://github.com/daks6036-cpu/public-apis>,
MIT licensed. See `/attribution` for the full notice.
