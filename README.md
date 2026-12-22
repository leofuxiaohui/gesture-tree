# Gesture Tree

A Christmas tree you steer with your hand. Wave an open palm and it scatters into a galaxy of stars; make a fist and it gathers back. Point at a gift and pinch to open it. It plays carols on a little music box band.

![The Gesture Tree turns, scatters into stars and gathers back](docs/demo.webp)

**[▶ Play it at agentclassroom.dev/art/gesture-tree](https://agentclassroom.dev/art/gesture-tree)**: free, no sign-in, nothing to install. Touch and a mouse work too; the camera is optional.

## See it

<table>
<tr><td width="50%" align="center" valign="top"><img src="docs/looks.webp" alt="The tree among cherry blossom and in the Village, then its eight shapes"><br><b>Make it yours</b>: three backgrounds and eight shapes</td><td width="50%" align="center" valign="top"><img src="docs/sky.webp" alt="Snow turned up to heavy, then a firework"><br><b>Snow and fireworks</b>, from the settings</td></tr>
<tr><td width="50%" align="center" valign="top"><img src="docs/gifts.webp" alt="A gift opens with its picture and caption, then the next one"><br><b>Open a gift</b>: a picture and a caption in each</td><td width="50%" align="center" valign="top"><img src="docs/phone.webp" alt="On a phone, the tree turns and scatters into stars" width="180"><br><b>On a phone</b>: drag, tap, scatter</td></tr>
</table>

## What you can do

- **Turn it** by dragging, or with two fingers in a V in front of the camera.
- **Scatter and gather** the lights: *Scatter stars*, or an open palm and a fist.
- **Open the gifts**: six under the tree, up to twelve, each with a picture and a caption.
- **Play carols**: six public-domain carols on a music box, piano and strings.
- **Make it yours**: three backgrounds (a galaxy, a snowy village with a real fir, and cherry blossom), 8 shapes, painted decorations, snow, fireworks, a shower of golden stars and your own greeting. Your settings stay in your browser.
- **Welcome the New Year**: from 26 December the tree counts down to it. Left open on New Year's Eve, it counts the last ten seconds in stars and sets off the fireworks.
- **Share it**: a link that holds your tree, or a saved picture.

## Hand gestures

The camera only turns on when you press **Hand gestures**, and the browser asks you first. Video never leaves your device: the hand model runs in your browser.

| Your hand | The tree |
|---|---|
| ✋ Open palm | Scatter into stars |
| ✊ Fist | Gather back into a tree |
| ✌️ Two fingers in a V, moving | Turn the tree, as fast as your hand moves |
| ☝️ Point | Aim at a gift |
| 🤏 Pinch | Open the gift you aim at, or close it |

## How it works

No framework and no build step: plain JavaScript modules, one canvas, and three.js only for the gift boxes.

```mermaid
flowchart LR
    page["index.html<br/>the page"] --> main["starlight.js<br/>wires it together"]
    main --> scene["starlight-scene.js<br/>tree and galaxy:<br/>one point cloud"]
    scene --> gpu["starlight-gpu.js<br/>106,000 points<br/>on the graphics card"]
    scene --> fir["starlight-fir.js<br/>the Village's fir:<br/>150,000 needles"]
    scene --> trims["starlight-trims.js<br/>where the baubles<br/>and stockings hang"]
    scene --> boxes["starlight-boxes.js<br/>3D gift boxes<br/>(three.js)"]
    scene --> snow["starlight-snow.js<br/>snowflakes, petals"]
    main --> music["starlight-music.js<br/>six carols"]
    music --> band["starlight-band.js<br/>music box, piano,<br/>strings"]
    band --> notes[("starlight-notes/<br/>recorded notes")]
    main --> mine["starlight-mine.js<br/>greeting, settings,<br/>share link, picture"]
    camera(["camera"]) --> hands["starlight-hands.js<br/>a worker runs<br/>MediaPipe"]
    hands -- "palm · fist · V · point · pinch" --> main
```

- **One point cloud, on the graphics card.** The tree and the galaxy are the same points: 103,000 on a laptop and 36,000 on a phone, plus the far stars, at 60 frames a second. A 2D canvas drew 12,000 at about 40. Scattering moves each point from its place on the tree to its place in the sky, and back; out there each one keeps circling at its own speed. Each frame a WebGL vertex shader turns the points in 3D and projects them (`starlight-gpu.js`). Without WebGL, `starlight-scene.js` draws 8,000 of them on the canvas instead.
- **A fir, needle by needle.** In the Village the tree is a real fir (`starlight-fir.js`): branches grow from the trunk, twigs from the branches, and 150,000 needles from the twigs (56,000 on a phone). Each needle is one triangle, drawn many times over with instancing, and lit from its place on the tree: dark near the trunk, warm beside the fairy lights. A device that can't keep up draws fewer, and one without a graphics card gets a tree of lights.
- **Decorations that spread.** `starlight-trims.js` hangs each bauble, stocking and gingerbread man as far as it can from the ones before it and from the gifts, so any number of them covers the whole tree.
- **Gifts in depth.** three.js draws each gift box once into its own tile of an off-screen sheet. The scene paints those tiles into the canvas, and the same tiles go into a depth mask on the graphics card, so a light behind a box is hidden and one in front glows over it. Without WebGL, the gifts stay flat paper parcels.
- **Hands in a worker.** `starlight-hands.js` doubles as its own Web Worker. Only after you allow the camera does it load [MediaPipe's gesture recognizer](https://ai.google.dev/edge/mediapipe/solutions/vision/gesture_recognizer) and send frames to it off the main thread. The model comes with the page, in `starlight-hand-model/` (10 MB), so nothing is asked of another site. A pinch isn't a built-in pose: it's the gap between thumb and index finger. A pose must hold for a moment before it acts, so a one-frame misread does nothing.
- **A small band.** Each carol is written as bars of chords and notes (`starlight-music.js`). The band plays the tune on music box bells, broken chords on piano and a soft string pad, with a little give in time and loudness (`starlight-band.js`).

## Run it yourself

It's a static page. Serve this folder with any static file server, then open the address it prints:

```bash
python -m http.server 8000      # then open http://localhost:8000
```

Opening `index.html` straight from disk won't work, because browsers block JavaScript modules there. The camera works on `localhost` or over https.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, as agentclassroom.dev serves it |
| `starlight*.js`, `starlight.css` | The tree (it began as the Starlight Tree, so its files keep that name) |
| `starlight-notes/` | Recorded instrument notes |
| `starlight-hand-model/` | MediaPipe's hand model and the code that runs it |
| `tree/` | The six gift pictures |
| `vendor/` | three.js |
| `site/` | The icons and sky pictures the page shares with the rest of the site |
| `docs/` | The clips in this README, recorded from the page as it plays |

## Credits and license

- Code (`*.js`, `*.css`, `index.html`): MIT, in [LICENSE](LICENSE).
- Pictures, words and music: CC BY-NC-SA 4.0, in [LICENSE-ART.md](LICENSE-ART.md), which also lists what others made: three.js (MIT), MediaPipe (Apache 2.0), the Great Vibes font (OFL) and the FluidR3 sound bank (CC BY 3.0).

## Part of Agent Classroom

The Gesture Tree is one of the art pieces at [agentclassroom.dev/art](https://agentclassroom.dev/art), next to a free hands-on course on building AI agents ([agent-classroom](https://github.com/leofuxiaohui/agent-classroom)). This repo is copied from the site's source each time the piece changes, so a pull request is applied there by hand. Issues are welcome.
