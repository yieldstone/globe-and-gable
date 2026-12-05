<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Listings live in the `properties` table and are read through public server functions in `src/lib/properties.functions.ts` (publishable client, SSR-safe); sample agencies remain static while user agency profiles use `agency_profiles`, owner-scoped browser writes and public SSR reads. Prices are stored in USD and converted for display via `src/lib/currency.ts`, so currency switching never touches the data.
- Listing writes go from the browser Supabase client under the signed-in user's session; RLS enforces owner-only insert/update/delete, so no server function bypasses it.
- Listing photos sit in a private storage bucket; before signing or displaying an upload, validate its exact owner/listing/filename path with the shared photo-access helper so writable listing rows cannot expose another upload folder. Full URLs remain supported for seeded samples.
- The legacy `listings` / `listing_contacts` tables are deprecated and unused; never read or write them.
- Property filters live in URL search params on `/properties` (parsed by `parseFilters`) so searches are shareable; the home page keeps them in local state and hands them off on "View all".
- Mortgage math lives in `src/lib/mortgage.ts` (pure, unit-tested) so the calculator page stays presentational.
- Yieldstone ROI projections live in pure, unit-tested `src/lib/roi.ts`; the page, chart, comparison table and PDF must share that result and convert from USD only at presentation boundaries.
- Trust and promotional status comes only from the platform-managed `listing_status` table; listing owners have read-only access so they cannot self-verify or self-promote.
- Keep area storage in square meters and price storage in USD; convert only at display and form boundaries so switching units or currency never rewrites listing data.
- Sort with `sortProperties` on both home and search; its Featured-first priority must apply before any secondary sort.
- Property-level financial estimates reuse pure mortgage and rental ROI functions; ROI uses user-entered rental income and operating costs rather than invented market returns.
- Seller-phone auto-reads must match the verified caller to the listing owner in the database query; other visitors unlock contact only after a saved inquiry, so sign-in alone cannot harvest seller phones. WhatsApp uses public agency numbers or authorized seller contact, falling back to inquiry for missing/non-international numbers.
- Keep app-wide auth and currency context identities stable across hot reloads so newly evaluated consumers still match already-mounted providers.
- Centralize temporary publishing access in `src/lib/founding-access.ts`; listing and agency submission must not depend on paid plans or grant trust badges automatically.
- The marketplace ships with no sample listings; pages show the off-market portfolio (agency submit + investor `access_requests`, insert-only for the public) whenever there are zero listings.
- Landing teasers are illustrative frontend content, never database listings; label sample images and yields so they cannot imply available inventory or guaranteed returns.
- Full ROI PDF downloads capture validated name/email in private `access_requests` before export; calculations stay ungated and reuse the existing financial result.
