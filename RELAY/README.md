# RELAY

A browser-based flood relief exercise for families and volunteers. All hub names and inventories are fictional. This site cannot dispatch aid or make reservations.

## Try it

Choose Shelter, Supplies, Transport or all three on the opening screen. Try six people in Sylhet with all services and step-free access. The group can stay at River School in the simulation, but one kit and six transport seats are missing. Change the requirements to see the alternatives. Confirm and download a text copy of the practice plan.

The planner works without sign-in or a model key. The language and day/night controls remember preferences locally. Optional AI chat uses the browser runtime and the visitor's selected provider. Use fictional details only. No server-side model credentials are bundled.

## Run and test

From this directory, serve the static files with `python3 -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/). Use Node 22.12 or newer to run `node tests/check.mjs`. The checks cover 504 combinations of area, group size, service selection and access needs, plus invalid requests, bridge actions, photo metadata and preview presence.

Deploy the contents of this directory as the site root. Keep the rest of WEB separate. There is no bundling step. The headers in [vercel.json](vercel.json) permit cross-origin discovery of the public network files.

## Agents

The [manifest](agent-manifest.json) points to the [resolved network](relay.network.json). Its coordinator delegates to a capacity checker. [planner.js](planner.js) supplies the same comparison logic to the form and the network. It keeps the party in one hub, maximises the number of fully satisfied needs and breaks ties by total shortfall. [site-actions.js](site-actions.js) can open a comparison for local review. The [public bridge](bridge/bridge-actions.js) exposes only synthetic inventory and comparisons. The visitor alone chooses whether to download a plan.

The browser runtime is the [Open Agentic Web reference implementation](https://github.com/cognizant-ai-labs/agentic-web) distributed with the agentify-website tools. See [runtime notes](runtime/README.md) and the [license](runtime/LICENSE.txt). The [network source](relay.hocon) is included for maintenance. Rebuild the resolved network with the matching reference tools after editing its source.

## Images and licensing

[photos.json](photos.json) lists the individual photographer, source page, license, original URL, file size and pixel dimensions of all 55 photographs. The 52 Wikimedia Commons files have locally resized WebP previews in assets/field. The previews retain the applicable source licenses. The three regional previews in assets/regions use the [Unsplash License](https://unsplash.com/license).

- [Maitheli Maitra, Sundarbans](https://unsplash.com/photos/green-trees-on-green-grass-field-during-daytime-nZ2cEh8Qzcg)
- [Amit Chowdhury, Sylhet](https://unsplash.com/photos/person-riding-on-boat-on-river-during-daytime-MfALV-gFEFk)
- [Sebastian Pena Lambarri, Dudh Koshi](https://unsplash.com/photos/flowing-body-of-water-near-trees-RtlYGOJUo60)

The journal's 4K designation applies to the source photographs, each at least 3840 × 2160. A full-resolution request connects to the image host only when the visitor chooses it. If the original cannot load, the local preview remains visible. The three opening illustrations were AI-generated and are separate from the documentary photographs. They depict fictional scenes. The map uses Natural Earth land geometry via world-atlas. Font and map license files are in assets.

## Protected review builds

Run `node scripts/build-preview.mjs ../relay-preview` with a new destination and use that directory for an authenticated Vercel preview. Vercel requires the visitor’s existing session for the manifest, network and link files. The script adjusts those reads in the review copy only. Cross-origin requests still omit cookies. The reviewed pages remain access-controlled. Run public agent discovery checks against a public deployment of the original files.
