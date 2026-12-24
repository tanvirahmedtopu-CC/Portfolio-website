# Verification, December 24, 2026

The redesign, checked on a production build served locally. It has not been pushed or deployed. Everything below ran in headless Chromium.

## Passed

- `npm run build` compiles with no warnings.
- Hero: the `TubesBackground` code is byte-identical to `main`. With software WebGL the tubes run, clicks change their colors, and the console is clean, on desktop and at 390 px.
- The work screen (heading, player, all three tracks) fits in one window at 1920 x 970, 1440 x 900, 1440 x 789, 1440 x 741, 1536 x 730, 1536 x 682, 1366 x 650, 1366 x 602, 1200 x 609 and 1280 x 600.
- An opened film shows whole, vertical and landscape, at those sizes and at 390 x 844, 390 x 664, 360 x 640, 320 x 568 and 844 x 390.
- Timeline: hovering scrubs, resting plays on from that second, a click opens the film with sound. Next, previous, pause and close work, focus returns to the button, and the page scrolls again.
- Phone strip: a swipe scrubs, letting go plays on from there, a tap opens the film with sound, and the page stays put.
- Brands: scrolling, hovering and clicking each pick the right profile. The phone's top stays below the menu for all ten.
- Menu links land with the heading in view on desktop, on phone and with reduced motion.
- Services links open the right category. Copy address copies. An empty form marks name, email and message. A full one opens an email draft with the right text.
- Keyboard: 55 stops, each visible with a focus ring.
- Reduced motion: no smooth scroll, no tubes, nothing plays by itself, and the player still works.
- No sideways scroll at 320, 390 and 1440 px, five font sizes at most, and no button text wraps.
- Scrolling top to bottom in 18 seconds with the tubes off: 16.7 ms median frame, 17 ms worst, no long tasks, layout shift 0.008.

## Not tested

- Real iPhone, iPad and Android devices, Safari and Firefox.
- Frame rate with the tubes on a real graphics card. The test machine draws WebGL in software.
- Sending the contact form end to end. It opens an email draft in the visitor's own app and has no server.

---

# Verification, September 28, 2026 (previous design)

- Production `npm run build` passes. Non-blocking Browserslist database age notice remains.
- Gzipped main JavaScript: 150.34 kB (previous deployed build approximately 403 kB).
- Desktop reviewed at 1440 × 900; responsive layout reviewed at 390 × 844. No mobile page overflow.
- Category filter returned the expected three AI films, and All work restored twelve films.
- Full video playback confirmed with `readyState: 4`, no media error and sound enabled. Mobile player also confirmed playing.
- Escape closes the player and restores focus to its film button.
- Desktop page scrolling moves the phone rail through the later brand profiles. All ten profile screenshots loaded. Mobile uses native horizontal overflow instead of the pinned layout.
- All three AI workflow selectors display their corresponding tools.
- 36 local media assets checked for existence; 24 MP4s checked as H.264, 8-bit 4:2:0. Full files under 50 MB each. All silent previews together: 3.28 MB.
- Generated deployment manifest paths exist; all 36 deployed media files match their source copies.
- `git diff --check` passes.

Reduced motion and Save-Data fallbacks are implemented. Physical-device Safari and Android testing was not performed. The contact form opens an email draft and preserves its content; it does not provide server-side delivery.

## Compact stack revision

- Replaced the twelve-card page grid with three folder stacks and on-demand collection windows.
- Desktop hover checked: rear covers fan left/right and front preview lifts and plays.
- Short-form collection opens all four films; playback confirmed.
- Escape from film returns to collection and focuses that film. A second Escape closes and restores focus to the originating stack.
- Production build passes after removing obsolete gallery CSS.
- Mobile at 390 px: no page overflow; the three stacks use one horizontal shelf. AI collection opens three films in a two-column dialog. Full video confirmed playing at readyState 4.
