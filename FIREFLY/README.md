# FIREFLY

A classroom that runs on a teacher’s laptop and opens in a phone browser over shared local Wi-Fi. The first lesson asks students to predict where water goes when a puddle disappears.

**Status** — Design plan for Syntax Hacks 2026. No app or deployment yet. This is an independent project alongside RELAY.

## First classroom session

1. A teacher starts the local host and opens Host a class on the laptop. The host screen shows a QR code and a readable local URL.
2. Students on the same network scan the code with their camera app or type the URL. They choose an alias. A new firefly lights up for each connected device. A text roster and count mirror the scene.
3. The teacher opens a water cycle lesson, pauses before evaporation and asks everyone to predict the next step. Students answer privately. The shared screen shows only how many have responded.
4. The teacher reveals the class distribution and explanation, then runs a short quiz. Students can revisit missed questions. The teacher can export a local report.

## Proposed routes

| Path | Screen | Main action |
| --- | --- | --- |
| / | Forest entrance | Host, join, or try a demo. Choose English, বাংলা or हिन्दी. |
| /host | Teacher desk | Pick a lesson, create a room, or resume a saved session. |
| /join | Student entrance | Enter the room code and choose an alias. |
| /room/:code | Live classroom | Join by QR or local URL. Show a firefly for each connected learner. |
| /library | Lesson library | Browse locally packaged lessons and import or export a lesson pack. |
| /lesson/:id | Lesson | Explore a diagram, predict the next step and reveal the explanation. |
| /quiz/:id | Quiz | Answer privately, then review the reasoning. |
| /results/:code | Results | See personal feedback or the teacher’s class summary, based on role. |
| /demo | Public walkthrough | Try both roles with clearly labelled simulated classmates. |

A room code locates a session on a known host. It cannot locate a laptop on its own. The QR encodes the full local join URL. The public demo runs independently of the local host and never connects to a private classroom.

## Implementation plan

- **client/** — Responsive browser interface, accessible controls, 2D forest and bundled assets.
- **server/** — Local Node.js host serving the client and synchronizing rooms over WebSockets. Keep teacher permissions separate from the student invite.
- **content/** — Lesson files, translations, quiz explanations, image credits and local media.
- **tests/** — Test two real devices, reconnects, duplicate answers, role boundaries, keyboard controls, reduced motion and a disconnected internet uplink.

The classroom needs a shared network that allows device-to-device traffic. Bundle all dependencies and lesson assets before class. No paid APIs, external fonts or cloud login during a session. Keep records on the host and offer export and deletion.

## Motion Lab selections

| Guide number | Technique | Placement |
| --- | --- | --- |
| 17 | Text as an image window | Forest light inside the FIREFLY title. |
| 10 | Cinematic multilayer parallax | Separate canopy, mist and distant trees on the entrance page. |
| 05 | Magnetic elastic buttons | Subtle pointer response inside fixed host and join controls. |
| 21 | Particle disintegration and reassembly | A cluster of light gathers into one firefly on arrival. |
| 20 | Hover-based editorial gallery | Lesson previews on hover or focus, inline on touch. |
| 01 | Ink stroke image reveal | Brush away cloud cover to inspect a diagram. Include a reveal button. |
| 11 | Scroll-controlled frame sequence | Scrub the water cycle forward and backward, with step controls. |
| 12 | Sticky stacking cards | Review missed questions and explanations in sequence. |

No animation gates a learning task. Respect reduced motion, preserve native scrolling and provide a static low-power mode.

## First build milestone

Prove the complete loop with one laptop and two phones, with internet disconnected. Both phones must join, answer a question, reconnect without duplicate votes and receive the explanation. Then verify the teacher can export the results.
