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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Demo data lives in the browser only: `src/lib/reop-store.ts` (a `useSyncExternalStore` store over localStorage, seed as the server snapshot). No backend, sign-in or server functions for app data. Why: the prototype must demo every role with one click and reset cleanly.
- Business rules (post, approve, reject, verify, what is published, the XML feed, JSON-LD) are pure functions in `src/lib/reop-data.ts`, tested in `src/test/reop-rules.test.ts`; routes call them through `reopActions`. Why: every view must agree on what "published" means.
- Dates shown to users go through `formatDate` (fixed UTC). Why: locale formatting differs between server and browser and breaks hydration.
- Directory filters live in the URL search of `/`. Why: filtered views stay shareable.
