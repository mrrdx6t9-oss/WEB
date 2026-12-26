# RELAY

A browser-based flood relief exercise for families and volunteers. All hub names and inventories are fictional. This site cannot dispatch aid or make reservations.

## Try it

Choose Shelter, Supplies, Transport or all three on the opening screen. Try six people in Sylhet with all services and step-free access. The group can stay at River School in the simulation, but one kit and six transport seats are missing. Change the requirements to see the alternatives. Confirm and download a text copy of the practice plan.

The planner works without sign-in or a model key. The language and day/night controls remember preferences locally. Optional AI chat uses the browser runtime and the visitor's selected provider. Use fictional details only. No server-side model credentials are bundled.

## Following the sketch

Use the three options in the header to move between columns.

- Home covers scenes 1–7. Scroll, use the arrows or choose a progress mark. The cutouts change as you scroll. Each opening service works independently of the animation. In the fifth scene, place the sun or moon to reveal the riverbank. The journal and browser assistant follow.
- Map covers scenes 8–11. Choose a region or deliberately tap **Use my location**. With permission, the page compares coordinates locally against three practice regions. The app does not store the coordinates or send them to the assistant. Choose one of the two illustrated shelters per region and pick available beds. The selected bed numbers appear on the downloaded plan. Editing the general requirements starts a fresh hub comparison.
- About covers scenes 12–13. It explains how the practice planner works, links to sources and lets visitors start a group request.

## Run and test

From this directory, serve the static files with `python3 -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/). Use Node 22.12 or newer to run `node tests/check.mjs`. The checks cover 504 combinations of area, group size, service selection and access needs, plus invalid requests, bridge actions, photo metadata and preview presence.

Deploy the contents of this directory as the site root. Keep the rest of WEB separate. There is no bundling step. The headers in [vercel.json](vercel.json) permit cross-origin discovery of the public network files.

## Agents

The [manifest](agent-manifest.json) points to the [resolved network](relay.network.json). Its coordinator delegates to a capacity checker. [planner.js](planner.js) supplies the same comparison logic to the form and the network. It keeps the party in one hub, maximises the number of fully satisfied needs and breaks ties by total shortfall. [site-actions.js](site-actions.js) can open a comparison for local review. The [public bridge](bridge/bridge-actions.js) exposes only synthetic inventory and comparisons. The visitor alone chooses whether to download a plan.

The browser runtime is the [Open Agentic Web reference implementation](https://github.com/cognizant-ai-labs/agentic-web) distributed with the agentify-website tools. See [runtime notes](runtime/README.md) and the [license](runtime/LICENSE.txt). The [network source](relay.hocon) is included for maintenance. Rebuild the resolved network with the matching reference tools after editing its source.

## Images and licensing

[photos.json](photos.json) lists the individual photographer, source page, license, original URL, file size and pixel dimensions of all 63 photographs. The 52 Wikimedia Commons files have locally resized WebP previews in assets/field. The previews retain the applicable source licenses. The eight additional images in assets/field and the three regional previews in assets/regions use the [Unsplash License](https://unsplash.com/license).

- [Maitheli Maitra, Sundarbans](https://unsplash.com/photos/green-trees-on-green-grass-field-during-daytime-nZ2cEh8Qzcg)
- [Amit Chowdhury, Sylhet](https://unsplash.com/photos/person-riding-on-boat-on-river-during-daytime-MfALV-gFEFk)
- [Sebastian Pena Lambarri, Dudh Koshi](https://unsplash.com/photos/flowing-body-of-water-near-trees-RtlYGOJUo60)

The journal's 4K designation applies to the source photographs, each at least 3840 × 2160. A full-resolution request connects to the image host only when the visitor chooses it. If the original cannot load, the local preview remains visible. The six generated images in assets/edition show a fictional volunteer, a relief handover, a newspaper detail, two practice facilities and a riverbank illustration. They are separate from the credited journal photographs, as are the original generated scenes in assets. The vector map uses Natural Earth country boundaries via world-atlas. Typefaces are Manrope, Instrument Serif, DM Sans and IBM Plex Mono. Icon paths are from Phosphor. See assets for the font, icon and map licenses.

## Protected review builds

Run `node scripts/build-preview.mjs ../relay-preview` with a new destination and use that directory for an authenticated Vercel preview. Vercel requires the visitor’s existing session for the manifest, network and link files. The script adjusts those reads in the review copy only. Cross-origin requests still omit cookies. The reviewed pages remain access-controlled. Run public agent discovery checks against a public deployment of the original files.

## Photo motion and example

Home opens with eight river and floodplain landscapes. The photo strip, arrow buttons and swipe gestures all select a scene. Pause and resume the slideshow using the playback control. Automatic playback is off by default with reduced motion or data saving enabled. View cutouts opens the interlocking collage. The central hexagon is constructed in screen pixels and remains regular at different aspect ratios. The expand button shows the chosen image at full size. Use the arrow keys, buttons or swipe to navigate. The Cutouts switch toggles geometric masks. This view uses eight local 3840 × 2160 WebP crops of Unsplash photographs 55–62. The journal retains links to the uncropped originals. Large displays can use these local files in the collage. Small screens get smaller previews first. No 3D renderer is required.

In About, select How it works and try the group of six in Sylhet. Compare hubs with step-free access enabled. River School has enough beds, but the group lacks one kit and six transport seats. The form allows changing the inputs before any plan is saved.
