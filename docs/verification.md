# Verification, December 26, 2026: headlines, alignment and the 3D workflow

Checked on a production build served locally. Chromium unless it says otherwise.

- Headlines: every sentence sits on one line, inside the screen, in 23 window sizes from 320 x 568 to 2560 x 1300. A line only ends where a sentence ends.
- One headline size for all sections (the hero is larger), one reading size, five font sizes at most.
- AI workflow: the story and its twelve captions run the same down and back up, the film plays only at the end, one step's words show at a time, the button opens the film, and the keyboard reaches it. Photographed at 1920 x 970, 1440 x 860, 1366 x 650, 1024 x 768, 820 x 1180, 844 x 390, 393 x 660 and 320 x 568.
- Without motion or without WebGL four still pictures take the scene's place and every caption still matches its step. With reduced motion all step texts are visible.
- Scrolling through the workflow on a machine without a graphics card: 16.7 ms median, 33 ms at the 95th percentile, single frames up to 117 ms, about 1 ms of script per frame. The 3D code (three.js, about 146 KB compressed) is fetched only when the section is near, and nothing is drawn once it is off screen.
- Words on glass: at least 5.2 to 1. Hero intro over the moving light: at least 5.9 to 1 at 393 x 714 and 6.4 to 1 at 844 x 390. On a phone the light has at least the upper third of the screen to itself, a tap changes its colors (also through the words), and both buttons sit above the menu (393 x 714, 320 x 568). On a phone held sideways the whole hero sits above the menu (844 x 390, 667 x 375, 932 x 430).
- WebKitGTK 2.52, the engine family of Safari: the 3D scene runs and looks right at 1440 x 962.
- The suites for the menu, film cards, player, brands, services and reduced motion pass again.

Still not tested: real phones, Safari itself, Firefox, a real graphics card, and the contact form end to end.

# Verification, December 24, 2026

The redesign with Anton and Inter, glass, the film cards and HP, checked on a production build served locally, then published on December 25, 2026. Chromium unless it says otherwise.

## Passed

- `npm run build` compiles with no warnings.
- Hero: the `TubesBackground` code is byte-identical to `main`. With software WebGL the tubes run and the console is clean, on desktop and at 393 px.
- Work: the headline is whole and clear of the cards at 1920 x 1080, 1440 x 900, 1280 x 720, 1024 x 768, 900 x 1100 and 870 x 700. Dragging, arrow keys and swiping turn the ring, hovering a clip scrubs it, a click opens the film with sound, and the deck slides under the menu when you scroll on.
- Player: every film is whole and touches nothing in 12 windows from 1920 x 970 to 860 x 860, and on phones at 430 x 760, 393 x 852, 393 x 714, 393 x 660, 390 x 664, 360 x 640, 320 x 568, 844 x 390 and 667 x 375. Escape closes it and focus returns to the button.
- Phone menu: folds while reading on, keeps the current name in the middle, opens when you scroll back or tap it, at 393 x 660, 320 x 568 and 844 x 390. On a phone held sideways it sits in the corner, clear of the film bar (932 x 430, 852 x 340, 844 x 390, 667 x 375).
- Brands, Services, the workflow steps, copy address, the form and the footer mark all do what they should. Services links land exactly on the right films.
- Words on glass: at least 5 to 1 contrast against whatever passes behind them, measured down the whole page at 1440 x 900 and 393 x 714.
- Hero intro over the moving light: at least 5.5 to 1 on phones (393 x 714, 320 x 568), 4.9 to 1 on a phone held sideways, 12 to 1 on tablet and desktop, sampled at 7 to 16 moments each.
- Reduced motion: no smooth scroll, no tubes, nothing plays by itself, and the player still works. Reduced transparency and higher contrast get solid surfaces.
- No sideways scroll at 320, 390 and 1440 px, five font sizes at most, a visible focus ring everywhere, and no button text wraps.
- Speed, scrolling the whole page in 14 seconds on a machine without a graphics card, tubes off: phone 16.7 ms median and 17 ms worst. Computer 16.7 ms median, with single frames up to 67 ms where large glass cards pass over the films. Without glass every frame is 17 ms. When frames stay slow the page switches to the simpler glass by itself.
- WebKitGTK 2.52, the engine family of Safari: type, glass, cards, film wall and player look right at 1440 x 1000 and 393 x 714.

## Not tested

- Real iPhone, iPad and Android devices, Safari itself, and Firefox.
- Frame rate with the tubes and the glass on a real graphics card.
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
