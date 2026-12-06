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

- **Static Local Data Source (`src/data/lost-phone-data.json` + `src/data/serbData.ts`):** Load all phone content exclusively from local JSON with empty-state defaults and no backend, auth, analytics, or external CDNs.
- **iPhone Experience Shell (`src/components/iphone/` + `src/components/apps/`):** Keep the hardware frame, wallpaper, lock/home screens, and 5 app modules (WhatsApp, Discord, Notes, Photos, Files) separate from data so each simulated app stays modular.
- **Responsive Mobile Full-Screen vs Desktop Frame:** Render full-screen without hardware frame or side buttons below 600px; share safe-area-aware status chrome and Dynamic Island across mobile and desktop so app headers never overlap it.
- **Phone appearance tokens:** Keep wallpaper, hardware, glass, widget, and illustrated app-icon colors in the global semantic theme (`src/styles.css`), so the simulated screens stay visually consistent.
- **Shared phone routing:** Render the same PhoneExperience shell from the index and Discord destination routes so deep links retain phone framing and existing app hooks.
- **Locked file session:** Parse only public display fields in fileExperience; keep file-open persistence, attempt counting, and notification scheduling independent of app mounts so navigation does not restart them.
- **System-shell presentation:** Keep decorative icons separate from the five functional app modules, derive unread badges from parsed chat messages, and retain the home underneath app-motion layers for reversible icon-origin transitions.
- **WhatsApp session:** Keep read-chat state, one-shot JSON after-unlock call timers/history, guarded vibration and call banners in a browser-hydrated external store shared by Home, WhatsApp and the phone shell; storage failures fall back to memory so navigation never restarts the call.
- **Message-time display:** Format JSON message and notification times through one browser-safe helper, preserving non-time labels and keeping the live lock clock separate.

- **Discord navigation:** Parse categories, channel kinds and unread flags into the browser-safe Discord data model; keep list/chat presentation state local while channel selection updates the existing phone route. Voice selections never navigate.
- **WhatsApp profiles and ordering:** Reuse the profile view for contacts and groups, expose only parsed member roles and media flags, and sort a copy of chats by pinned status and data date/time so live call messages move without mutating story data.

- **Files display:** Parse ordered folder/file metadata separately from the locked-file session so presentation changes never alter passcode or reveal rules.
- **Notes body presentation:** Split the body at its first newline for title styling while the full detail container retains byte-for-byte body text; original JSON titles remain lookup keys.
- **Photo presentation:** Filter missing image URLs before indexing/counting, keep the grid mounted beneath the viewer, and derive close motion from its selected cell so notification indices and swipe navigation share one display order.
- **Phone motion:** Use shared fade/zoom keyframes and version-guarded app animations; retain dismissed banners briefly for exit motion without changing session timers or navigation rules.
- **Icon artwork:** Render home, dock and notification glyphs through shared inline SVG artwork with isolated artwork tokens; keep bounds, labels, badges and interactions in the existing callers.
