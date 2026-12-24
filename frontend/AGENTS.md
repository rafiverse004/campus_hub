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

## CampusHub architecture
- Frontend only: no Lovable Cloud, Supabase, database or auth service. Why: the user will connect their own PHP + MySQL API later.
- Mock data lives in `src/data/*`; all demo state and every data-changing action lives in `src/store/app-store.tsx`, each action annotated with the API endpoint that will replace it. Pages read and write only through `useAppStore()`. Why: swapping in the real API touches one file.
- Shared UI is in `src/components/campus/` (StudentCard, ConnectButton, StatusBadge, ConfirmDialog, EmptyState, Panel). Reuse these instead of restyling per page. Why: visual consistency across pages.
- Signed-in student pages sit under the pathless layout `src/routes/_student.tsx`; `/admin` is separate.
- Pure rules (student ID format, recommendation matching) live in `src/lib/` with tests in `src/test/rules.test.ts`.
