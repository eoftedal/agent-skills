#!/usr/bin/env node
/**
 * make-preview.js — wrap a gofigure figure snippet into a self-contained,
 * offline HTML page you can open in a browser (Chrome recommended).
 *
 * The snippet is the reusable artifact: plain gofigure code that calls
 * `gofigure.create(...)` and draws a figure. This tool inlines the vendored
 * runtime (gofigure.browser.js plus the cufón Vegur font) and your snippet
 * into one portable file — no network, no build step.
 *
 * Usage:
 *   node make-preview.js <figure.js> [out.html]
 *   node make-preview.js figure.js               # -> figure.html
 *   node make-preview.js figure.js preview.html
 *
 * The snippet should create its canvas on the element id `canvas`, e.g.
 *   const figure = gofigure.create('canvas', 780, 450, { preset: 'marker' });
 * (any id works — this tool reads it back from the snippet). It must trigger
 * drawing itself via `figure.bindClick(steps)` or `.animate()`.
 */
const fs = require('fs');
const path = require('path');

function readLib(name) {
  return fs.readFileSync(path.join(__dirname, 'lib', name), 'utf8');
}

/** Neutralise any literal `</script>` so inlined code can't close the tag early. */
function inlineScript(code) {
  return '<script>\n' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>';
}

function build(snippet) {
  // The canvas container id defaults to 'canvas'; honour whatever the snippet used.
  const m = snippet.match(/gofigure\.create\(\s*['"]([^'"]+)['"]/);
  const containerId = m ? m[1] : 'canvas';

  const libs = [
    // Self-contained bundle: jQuery + Raphaël + gofigure. Defines window.gofigure and window.Raphael.
    readLib('gofigure.browser.js'),
    // cufón + the Vegur font register against the global Raphaël exposed above (order matters).
    readLib('cufon.js'),
    readLib('Vegur.js'),
  ].map(inlineScript).join('\n');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>gofigure preview</title>
<style>
  body { font-family: Arial, sans-serif; margin: 0; padding: 24px;
         color: #333; background: #f4f2ec; }
  p.hint { margin: 0 0 16px; color: #777; font-size: 13px; }
  #${containerId} { background: #fafaf8; border-radius: 6px;
                    box-shadow: 0 1px 4px rgba(0,0,0,0.12); display: inline-block; }
</style>
${libs}
</head>
<body>
  <p class="hint">gofigure preview — best viewed in Chrome. If the figure waits on clicks, click the canvas.</p>
  <div id="${containerId}"></div>
${inlineScript(snippet)}
</body>
</html>
`;
}

function main() {
  const [input, output] = process.argv.slice(2);
  if (!input) {
    console.error('Usage: node make-preview.js <figure.js> [out.html]');
    process.exit(1);
  }
  const snippet = fs.readFileSync(input, 'utf8');
  const out = output || input.replace(/\.[^.]+$/, '') + '.html';
  fs.writeFileSync(out, build(snippet));
  console.log('Wrote self-contained preview: ' + out);
}

if (require.main === module) main();
module.exports = { build };
