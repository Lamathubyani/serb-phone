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

## Architecture Decisions

- **iPhone Experience Shell (`src/components/iphone/` + `src/components/apps/`):** Keep the hardware frame, wallpaper, lock/home screens, and 14 app modules separate from story data (`src/data/sarabData.ts`) so each simulated app stays modular and easy to evolve independently.
- **Private Storage + Signed URL Read Function (`src/lib/sarab-gallery.functions.ts`):** Serve public SARAB gallery rows via a TanStack Start `createServerFn` that generates short-lived signed URLs for `sarab-gallery` private bucket objects, keeping visitor reads seamless while respecting the workspace's private-bucket security policy.
- **Role-Gated Gallery Ownership (`public.user_roles`):** Gate gallery uploads, reordering, cover selection, and deletions behind `public.has_role(..., 'admin')` in both table and storage RLS policies, with verified-email owner assignment via an `auth.users` trigger.

- **Fixed-format device scaling:** Keep the inner chassis non-shrinking and scale it as a single unit inside its measured wrapper, so flex layout never scales the hardware twice.
- **Phone appearance tokens:** Keep wallpaper, hardware, glass, widget, and illustrated app-icon colors in the global semantic theme, so the simulated screens stay visually consistent.
