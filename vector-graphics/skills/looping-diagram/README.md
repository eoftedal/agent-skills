# looping-diagram

A Claude Code skill that generates circular loop diagrams as SVG files. Useful for visualizing repeating workflows, cycles, and processes.

## Example

![DevOps loop diagram](example.svg)

```
make me a loop diagram for a DevOps cycle: Plan, Build, Test, Deploy — use blue
```

## Usage

Ask Claude to create a loop diagram and describe your steps. You can optionally specify colours and size.

**Basic:**
```
create a loop diagram with steps: Research, Write, Review, Publish
```

**With colour and center label:**
```
loop diagram for my cooking process: Prep, Cook, Plate, Serve — green, with "Kitchen" in the middle
```

**Custom size:**
```
make a large loop diagram (800px) showing: Ideate, Prototype, Test, Iterate, Launch
```

**Custom shadow:**
```
loop diagram: Plan, Execute, Reflect — hard dark shadow, no blur
```

## Parameters

| Option | Default | Description |
|--------|---------|-------------|
| Labels | — | Text for each arrow segment (2 or more) |
| Center text | none | Optional label in the middle of the ring |
| Colour | warm pink (`#f7dfd6`) | Any CSS colour name or hex value |
| Shadow colour | `rgba(0,0,0,0.2)` | Any CSS colour or rgba string |
| Shadow blur | `6` px | `0` = hard-edged, higher = softer/more diffuse |
| Size | 500 × 500 px | Canvas width and height |

## Output

Claude saves the diagram as an SVG file in your working directory. SVG files can be opened in any browser, imported into Figma, Keynote, or Illustrator, or embedded directly in HTML and Markdown.
