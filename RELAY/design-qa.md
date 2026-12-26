# RELAY wireframe review

26 December 2026 · Preview branch

## Visual comparison

| Sketch | Browser result |
| --- | --- |
| 1–4 | Home has a nine-piece opening collage and a separate service list. The next frames retain two, six and eight pieces respectively. The remaining space carries the relevant service link. Checked normal motion and reduced motion. |
| 5 | The day or night pointer is placed over a blank sky. A click or tap reveals the illustrated riverbank. |
| 6–7 | The field journal retains photographer credits and optional full-size files. Ask Relay opens the browser assistant. |
| 8–9 | The map opens on the world. Choosing a practice region zooms to it. Geolocation is optional and requires a deliberate tap. |
| 10–11 | Illustrated shelters lead to selectable beds. Occupied beds are crossed out and disabled. The downloaded practice plan retained B01 and B03 in the test case. |
| 12–13 | About pairs the project purpose with a photo arrangement and a second section explaining the planner. |

## Issues found and corrected

- The floating shortcut obscured part of the shelter link. It now appears only below the collage in Home.
- The service list ran beyond small landscape screens. A compact two-column treatment now fits the tested landscape sizes.
- The map pin previously used a fraction of the viewport height. It now follows the projection aspect ratio and the map width.
- The fourth stage initially filled the opening in the bottom right. It now has a transport link in that space.

## Checks

Chromium layout measurements covered 18 viewport sizes from 320 × 568 to 2560 × 1440, including phone landscape, in English, Bengali and Hindi. The first screen fit without horizontal scrolling. Inspected desktop and mobile screenshots, the four transitions, night mode, the map, buildings, selection and About.

All 63 local journal previews decoded. The planner passed 504 input combinations and invalid-request checks. The browser smoke test exercised all four service choices, sample coordinates for Koshi, manual region selection, bed availability, a plan download, journal navigation and assistant startup. The reference Stage 1 check passed with scripted model responses. Live provider responses and physical GPS hardware were outside these checks.

The 4K viewer decoded all eight local images at 3840 × 2160. Checked the mask switch, gallery close, transparent buttons, 2D reveals and the six-person example in Chromium. The scripted reference run preceded these visual changes.

The full-screen landscape sequence sits above the paper layout. The opening selection omits the portrait and uses the Dudh Koshi river photograph in its place. The centre is now photographic. Six equal sides and total polygon coverage are checked in tests/check.mjs.

final result: passed
