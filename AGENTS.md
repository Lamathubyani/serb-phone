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
- **Live weather (owner request, Dec 2026):** The Weather app is the one exception to local-only data: it reads Open-Meteo (`src/lib/liveWeather.ts`, free, no key, called from the browser, cached 10 minutes) and falls back to the sample values in `phoneContent.ts` when it cannot reach it, saying so on screen.
- **iPhone Experience Shell (`src/components/iphone/` + `src/components/apps/`):** Keep the hardware frame, wallpaper, lock/home screens, and 5 app modules (WhatsApp, Discord, Notes, Photos, Files) separate from data so each simulated app stays modular.
- **Framed phone on every screen:** Always draw the iPhone in its frame (owner request, Dec 2026), scaled uniformly to the stage measured by `src/lib/stageInsets.ts` (visible viewport minus bars pinned over the page, plus device safe areas as stage padding). The side button turns the screen off and on; the volume buttons step the Music media volume with an iOS-style pill.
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
- **System apps (`src/components/apps/system/`):** Every home, dock and Spotlight icon opens a real app built on the shared `kit.tsx` primitives. Their content lives in `src/data/phoneContent.ts`; story apps keep reading `lost-phone-data.json`. Cross-app links go through `PhoneLaunchTarget.focus`.
- **Session stores (`src/lib/phoneStore.ts`):** Visitor changes (settings, sent messages, new notes, mail flags, alarms, events, camera shots) live in small external stores, persisted to sessionStorage where safe. They never write to story data, so unread badges, the call and the locked file behave exactly as before.
- **Content preservation:** `src/test/full-functionality.test.tsx` compares current data with `src/test/fixtures/original-lost-phone-data.json` after applying `APPROVED_EDITS` (batch numbers removed at the owner's request). Add to that list only for an edit the owner asked for; never edit the fixture.
- **Names and batches:** Only سعود، معاذ، فيصل، لمى، لمياء، فدوى appear as people («أمي» is kept as a relationship). No batch numbers anywhere; say «من مختلف الدفعات» or «جميع الدفعات». Discord keeps announcement channels only. Tests enforce all three.
- **WhatsApp look:** Visuals follow the lostphonesa.com reference (true-black iOS WhatsApp): colors live in the `--whatsapp-*` tokens and `.wa-*` classes in `src/styles.css`. Content still comes only from `lost-phone-data.json`; restyles never touch it.
- **Glitch in the Phone (`src/components/apps/system/GlitchApp.tsx`, `src/lib/glitchGame.ts`):** Four-stage puzzle app on the home grid. Answers are constants in `glitchGame.ts`, each tied to a clue shown earlier; `src/test/glitch-game.test.tsx` plays it end to end.
