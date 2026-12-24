# TAT Media portfolio

React portfolio for [tatmedia.xyz](https://www.tatmedia.xyz/). GitHub Pages publishes the **repository root on `main`**. Both editable source and the production output are committed.

## Build and publish

```sh
cd frontend
npm ci --legacy-peer-deps
npm run build
cd ..
node scripts/publish-build.mjs
```

Review the result, then commit and push. The publishing script preserves `CNAME`, copies the built assets and media, and refreshes the 404 fallback. Do not edit root `index.html` or hashed assets directly.

## Content

Words and facts live in `frontend/src/data`, apart from a few headings inside the components:

| File | Holds |
| --- | --- |
| `site.js` | Contact details, menu, brands and follower counts, experience, services |
| `films.js`, `selectedWork.json` | The thirteen films, their categories and the archive links |
| `workflow.js` | The AI workflow: four steps, tools, example hooks, DaVinci Resolve pages |

Where the numbers and tool names come from is in `docs/content-sources.md`.

## Portfolio media

The 13 supplied samples are delivered as local H.264/AAC MP4s. Originals stay outside the repository. Each film has these files in `frontend/public/media/work`:

| File | Used for |
| --- | --- |
| `{id}.mp4` | The full film, 720 pixels wide. Loads when a visitor opens it or stops on a moment in the timeline |
| `{id}.jpg` | Poster |
| `{id}-preview.mp4` | Six silent seconds that start on the poster frame |
| `{id}-scrub.webp` | A sheet of frames, so scrubbing never waits for video |
| `{id}-strip.webp`, `{id}-strip-m.webp` | The pictures inside each timeline clip, wide and phone |

To add or replace films (requires Python 3 and FFmpeg), edit the mapping in the first script, then run both:

```sh
python3 scripts/prepare-portfolio-media.py '/path/to/sample videos'
python3 scripts/prepare-timeline-media.py
```

The first writes `selectedWork.json`. The second writes `timeline.json`: exact length, frame sheet layout and the waveform measured from the film's own sound. `--data-only` refreshes just that file.

## Interactions

- **Logo:** the TAT mark with a play triangle in the A is one component (`components/ui/Logo.jsx`), and it moves one way everywhere: the triangle turns and lands on play. It opens the page, turns in the menu at every new chapter, keeps turning while a film loads, and closes the page at full width. The play buttons share the same triangle and turn.
- **Opening:** the triangle in the logo grows and opens onto the hero. It waits for the fonts, at most 0.7 seconds.
- **Hero:** the interactive tubes are the original animation, loaded from jsDelivr. Visitors who prefer reduced motion do not load it.
- **Menu:** floating glass. The bubble marks the chapter you are in, and dragging it scrubs the page. Below 900 pixels it is a bar at the bottom that folds up to the current chapter while you read on, and opens when you scroll back or tap it.
- **Work:** every film is a card in one ring, with the film that is up in the middle. Drag, swipe or use the arrow keys to turn the ring. Underneath, every category is a track and every film a clip: moving across a clip scrubs it, resting on it plays the film from that second without sound, and a click opens it with sound. Below 860 pixels the tracks become tabs and the strip is swiped under a fixed playhead. The idle previews have a pause button, and stop offscreen, in a hidden tab and while a film is open.
- **AI workflow:** four steps beside one stage that redraws itself for the step being read.
- **Brands:** scrolling, hovering or the keyboard picks a brand and the phone swipes to its profile. Below 960 pixels it is a row to swipe.
- **Services:** glass cards over a wall of stills from the films. The card you are on lights the films that belong to it.
- **Contact form:** creates an email draft. It does **not** claim a message was sent, and there is no server or delivery service behind it.

With reduced motion turned on, nothing plays or moves by itself and every section still shows the same information.

## Design

Black and white are the base. Cyan (`#5ee0f5`) marks what plays, what to press and what is selected. Orange (`#ff6a3d`) is only ever the playhead. Headlines are Anton, everything else is Inter, both served from the site itself (SIL Open Font License, texts next to the files). Colours, type sizes and spacing are set once at the top of `frontend/src/styles/site.css`; the Work and AI workflow sections have their own stylesheets next to it.

The glass is `frontend/src/styles/glass.css` plus `frontend/src/lib/glass.js`. It is for controls and for cards with moving pictures behind them, never glass on glass, and only the main button is tinted. Every browser gets the blur and the lit edge. Chromium on a computer also bends the picture at the edge, and drops that by itself when frames get slow. Visitors who ask for less transparency or more contrast get solid surfaces.
