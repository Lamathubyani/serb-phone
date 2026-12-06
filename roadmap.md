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
