# SARAB Interactive iPhone Roadmap

- [x] Set up Lovable Cloud database (`sarab_photos`, `user_roles`), private storage bucket (`sarab-gallery`), and upload real SARAB photographs + original logo assets
- [x] Grant verified gallery owner (`admin`) role automatically to `Crane.13for@gmail.com`
- [x] Configure design system, RTL Arabic typography, favicon, and gallery server functions
- [x] Build core SARAB data, iPhone hardware frame, SARAB dark wallpaper, Lock Screen, Home Screen, App Switcher, swipe gestures, and external iOS notification banner
- [x] Build flagship apps: Discord (6 channels + Cohort 8 discussion), WhatsApp (`أمي ❤️`, `فريق سرب 🐝`), Photos (`ذكريات سرب 🐝` + lightbox zoom/swipe + owner gallery manager), Notes (4 notes + hidden discovery)
- [x] Build remaining 10 apps: Calendar, Reminders, Camera, Clock, Music, Files, Settings, Weather, Maps, Mail + Final SARAB Reveal
- [x] Add unit tests, verify build logs and live browser flows across desktop and mobile, and commit changes

## Final UI refinements

- [x] Refine the physical iPhone frame to a 393 × 852 screen with complete, responsive scaling
- [x] Replace the final reveal with the exact supplied Arabic message and preserved line break
- [x] Redesign Notes with iCloud folders, searchable note lists, personal Arabic content, and Apple-style toolbars
- [x] Use SF Pro / SF Arabic system typography throughout the iPhone
- [x] Verify desktop/mobile layouts, Arabic content, Notes, gestures, and existing apps in the live preview

## Final private note replacement

- [x] Replace the old final note and promotional reveal with Saud's new private Apple Notes entry
- [x] Verify the exact Arabic text, removal of every old-note fragment, and the final reveal flow

## Reference-based visual redesign

- [x] Match the reference lock screen, wallpaper, Notes widget, app grid, and dock without rebuilding the apps
- [x] Refine hardware, Arabic clock, native Notes presentation, and transitions
- [x] Preserve the final private note with the brief's exact punctuation
- [x] Verify all 14 apps, notifications, Notes, gestures, and desktop/mobile corners

## Notes & Photos JSON wiring

- [x] Wire Notes and Photos apps to `src/data/lost-phone-data.json` with byte-for-byte text and no internal metadata
- [x] Map Faisal's Tuwaiqthon prize + Patent post as consecutive tiles for `PHOTO_2` and Saud's Latency talk for `PHOTO_3`; remove unused talk image; skip missing `PHOTO_1` and `PHOTO_4`
- [ ] Upload `PHOTO_1` and `PHOTO_4` images once provided by the user

## Locked Files flow
- [x] Build data-exact locked file, keypad, reveal, and persistent opening
- [x] Connect pinned WhatsApp hint, Discord destination, app tracking, notification targets, and reset
- [x] Verify all flows, existing tests, and unchanged populated JSON

## Discord app
- [x] Wire Discord servers, channels, topics, pinned messages, and lock/unlock announce flow to `lost-phone-data.json`
- [x] Replace `/discord/:server/:channel` stub with dark mobile Discord UI and connect Home icon to `/discord/serb/welcome`
- [x] Add Discord tests and verify end-to-end desktop/mobile flows

## Realism pass 1 — system shell
- [x] 1. Shared mirrored status bar, low battery and Dynamic Island
- [x] 2. Frosted notification stacks and interactive lock-screen unlock
- [x] 3. Decorative home grid, live icons, page dots, search and dock
- [x] 4. Data-derived unread badges
- [x] 5. Icon-origin open/close motion and home gesture
- [x] 6. Regression tests and checks at all three requested mobile sizes

## Lock wallpaper and Lost Mode title
- [x] Use the supplied Serb wallpaper on lock and home without the old wallpaper text
- [x] Render the JSON lock title in a compact frosted Lost Mode card
- [x] Verify fixed clock/card positioning, scrolling notifications, and both requested mobile sizes
- [x] Add regression coverage and keep all 28 tests passing

## Lock-only wallpaper — Prompt 1c
- [x] 1. Use the supplied lock-only wallpaper and preserve the home wallpaper
- [x] 2. Remove the hard-edged readability rectangle without dimming the logo
- [x] 3. Verify logo clearance and fixed clock/card at 390×844 and 375×667
- [x] 4. Verify distinct wallpaper sources and run all existing tests (28 passed)

## Realism pass 2 — WhatsApp and incoming call
- [x] 0. Blur only the Home wallpaper
- [x] 1. Shared JSON message-time display
- [x] 2. WhatsApp list, filters, tabs and unread previews
- [x] 3. Bottom/unread opening, grouped bubbles, header and decorative composer
- [x] 4. One-shot Lama call, banner, chat message and call history
- [x] 5. Profile/status Settings tab
- [x] 6. Regression tests (34 passing) and checks at 375×667 and 390×844

## Realism pass 3
- [x] 1. Move one-shot call to JSON after-unlock timing, vibration and ringing shake
- [x] 2. Discord LTR rail, categories, channel kinds, list/chat navigation and decorative chrome
- [x] 2. Use the newly supplied serb-server-icon.png and holberton-server-icon.png in the rail and topic-message avatars
- [x] 3. WhatsApp contact and group profiles
- [x] 4. Latest-message ordering and singular unread divider
- [x] 5. Regression tests and checks at 375×667 and 390×844

## Realism pass 4
- [x] 1. Files ordered browser, folder view, metadata and tabs
- [x] 2. Passcode keypad polish and guarded wrong-code vibration without logic changes
- [x] 3. Notes pinned section, body previews and exact note typography
- [x] 4. Photos actual-image count, square grid and swipe-down shrinking viewer
- [x] 5. Regression tests and checks at 375×667 and 390×844

## Realism pass 5
- [x] 1. Mobile browser metadata and touch/drag safety
- [x] 2. Immediate press feedback across functional and decorative controls
- [x] 3. Reversible app motion, directional push views, banner exits and reduced-motion fades
- [x] 4. RTL folder title and document corner badge
- [x] 5. Wallpaper/server-icon preloads and stable lazy photo tiles
- [x] 6. Four-size visitor-path QA, repeat visit and all regression tests (57 passing)

### Final QA results
- [x] PASS — 360×800, 375×667, 390×844 and 430×932: clock/card clearance, app header clearance, fully visible keypad and no horizontal clipping; reviewed screenshots of lock, call, chats, Files, Notes, Photos and announce.
- [x] PASS — fresh reset, tap unlock, two-second call, decline, banner, Home, Files, locked document, hint, first wrong code, 0041, reveal, announce and exact clipboard URL at all four sizes.
- [x] PASS — second visit without reset: no call, file directly reveals, announce remains unlocked.
- [x] PASS — desktop 735×582 remains centered and framed; rapid repeated Home taps fully close the app.
- [x] PASS — reduced-motion app opening uses opacity-only keyframes; note push view fades without translation.
- [x] PASS — wallpaper and icon cache warming, lazy/async/non-draggable photos, stable dark tiles, no browser console errors or warnings in the complete runs.
- [x] PASS — all 57 tests and preview build; story JSON, routes, storage keys and session/passcode/call/announce logic unchanged.
- Native Safari/Chrome browser bars and physical-device rubber-band behavior are configured but were not tested on physical devices; browser QA used Chromium emulation.

## Pass 5b — icon artwork only
- [x] 1. Shared inline SVG artwork and isolated color tokens; retain all icon bounds, labels, order and flows
- [x] 2. Label/order regression tests and all existing tests (59 passing)
- [x] 3. Visual checks at 375×667 and 390×844, including reused notification/banner artwork; existing icon sizes and labels unchanged, no browser errors or warnings

## SARAB content refinement & full functionality
- [x] Keep every original WhatsApp chat, note, lock notification, Discord announce and locked-file reveal byte-for-byte (guarded by `src/test/fixtures/original-lost-phone-data.json`)
- [x] Add SARAB story content: «سرب · كل الدفعات 🐝» group (batches 6, 7, 8), «نوف · الدفعة 7» chat, 3 notes, 2 Files folders with documents, Discord channel history — none of it spoils the «لا تفتح» reveal
- [x] Activate every home, dock and search icon: Settings, Clock, Calendar, Weather, Maps, Calculator, Camera, Mail, App Store, Phone, Safari, Messages, Music, Search
- [x] Activate dead controls in story apps: WhatsApp composer/calls/updates/communities/new chat, Notes compose/folders/trash, Files docs/recents/shared/sort/share, Discord history/composer/voice/status, Photos captures/favorites, lock-screen flashlight and camera
- [x] Settings change the phone for real: airplane, Wi‑Fi, low power, Do Not Disturb, brightness, reduced motion, haptics, reset
- [x] 93 tests, typecheck, production build, and browser walkthrough at desktop and 390×844

## Names, Discord & batch references
- [x] Only the six approved people remain (سعود، معاذ، فيصل، لمى، لمياء، فدوى); added characters reassigned to them
- [x] Discord: announcement channels only (سرب: «الإعلان»; Holberton: two announcement channels), seven new curiosity-driven announcements in Saudi Arabic, file-gated part rewritten
- [x] Every batch number removed from visible content, including six original lines (approved edits listed in the content test)
- [x] 96 tests, typecheck, build, browser check of lock, Discord, the file reveal, WhatsApp, Mail and Contacts

## WhatsApp redesign & Glitch in the Phone
- [x] WhatsApp restyled after lostphonesa.com: true-black screens, frosted bars, 16.5px bubbles with tails, tinted avatars, bordered filter chips, white icons, info cards; data file byte-identical
- [x] New «Glitch» app: signal tuning, Caesar cipher, phrase + lock, symbol restore, clue drawer, hints, progress, completion and restart
- [x] 99 tests, typecheck, build, browser playthrough at 390×844 and desktop

## Lock screen realism & SARAB notification
- [x] iOS lock layout: padlock under the island, 21px date line, 100px clock, 50px blurred flashlight/camera shortcuts, «اسحب للأعلى للفتح» hint
- [x] iOS status bar glyphs (cellular bars, Wi‑Fi fan, battery with red low-charge fill) on every screen
- [x] SARAB notification arrives 2.6s after the lock screen loads, drops in, glows once, and opens Glitch when tapped
- [x] Font stack asks for Apple Color Emoji first; Apple's emoji images are not bundled (Apple-licensed artwork)
