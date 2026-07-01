# gofigure

A Claude Code skill that generates **hand-drawn / sketch-style diagrams** — boxes, arrows, lines, circles and text — using the [gofigure](https://github.com/eoftedal/gofigure) library, complete with its animated "draw-on" reveal.

Good for flowcharts, pipelines, block/architecture diagrams, state machines, and any boxes-and-arrows figure you want in a loose whiteboard/marker look. Diagrams typically build up **one step per click**.

## Example

```
sketch a pipeline: Client -> Server -> Database, marker style
```

Produces a reusable gofigure snippet in the native idiom — each **step** is a **chain** that animates in order, revealed on click:

```js
const figure = gofigure.create('canvas', 780, 240, { preset: 'marker' });

const steps = [
  figure.box(40, 80, 150, 80).centeredText(115, 120, 'Client'),

  figure.arrow(190, 120, 320, 120, { arrowheads: 'end' })
        .box(320, 80, 150, 80).centeredText(395, 120, 'Server'),

  figure.arrow(470, 120, 600, 120, { arrowheads: 'end' })
        .box(600, 80, 150, 80).centeredText(675, 120, 'Database'),
];
figure.bindClick(steps);   // click the canvas to draw the next step
```

…plus a self-contained `pipeline.html` you can open in a browser (Chrome recommended) and click through.

## Usage

Ask Claude to draw or sketch a diagram and describe the boxes and how they connect. You can specify the look (`marker`, `chalk`, or `clean`), sizes, and whether it should build on click, animate all at once, or draw some parts up front.

**Basic:**
```
draw a flowchart: Idea -> Design -> Build -> Ship
```

**With style and a loop-back:**
```
sketch my review loop: Draft, Review, Revise, Approve — chalk style,
with a "changes needed" arrow from Review back to Draft
```

**All at once instead of click-through:**
```
boxes and arrows for the request lifecycle, drawn all at once
```

## What you get

- **A reusable snippet** (`.js`) — the gofigure drawing code. Drop it into your own page by loading the three bundled scripts (`gofigure.browser.js`, `cufon.js`, `Vegur.js`) and a `<div id="canvas">`.
- **A self-contained preview** (`.html`) — everything inlined, works offline.

## How it works

gofigure renders SVG into a DOM element and animates it with jQuery/Raphaël, so the artifact is JavaScript, not a static file. A **step** is one animatable unit; chaining primitives (`.arrow(...).box(...).centeredText(...)`) adds parts that draw in call order, and `bindClick(steps)` reveals one step per click.

This skill bundles the whole runtime under `scripts/lib/` — including the cufón Vegur font, which isn't published to npm — so previews work fully offline. `scripts/make-preview.js` inlines the libs plus a snippet into one portable HTML file.

See [SKILL.md](SKILL.md) for the full API and authoring guidance.
