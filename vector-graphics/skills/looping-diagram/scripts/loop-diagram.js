/**
 * generateLoopDiagram — returns an SVG string for a circular loop diagram.
 *
 * Points are distributed evenly starting from the top:
 *   θ_k = -π/2 + k * (π/n),  k = 0 … 2n-1
 * Even k → label center, odd k → arrowhead center.
 *
 * Text direction (SVG textPath handles per-letter rotation automatically):
 *   Angle from top (clockwise) 90°–270° → CCW arc
 *   Otherwise (0°–90° and 270°–360°)    → CW arc
 */
let _loopDiagramCounter = 0;

function generateLoopDiagram({
  cx = 250,
  cy = 250,
  r = 140,
  strokeWidth = 60,
  labels = [],
  color = '#f7dfd6',
  shadowOffset = 7,
  shadowColor = 'rgba(0,0,0,0.2)',
  shadowBlur = 6,
  centerText = '',
  fontSize = 18,
  arrowSize = 80,
  width = 500,
  height = 500,
} = {}) {
  const uid = 'ld' + (++_loopDiagramCounter);
  const n = labels.length;
  if (n < 2) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"></svg>`;

  const { cos, sin, sqrt, PI, abs } = Math;
  const f = x => +x.toFixed(4);
  const escXml = s => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const dTheta = PI / n;
  const theta = k => -PI / 2 + k * dTheta;

  // x,y on the ring at angle t
  const px = t => cx + r * cos(t);
  const py = t => cy + r * sin(t);

  // clockwise tangent direction at t (SVG y-down: clockwise = increasing θ)
  const tx = t => -sin(t);
  const ty = t => cos(t);

  // outward radial direction at t
  const nx = t => cos(t);
  const ny = t => sin(t);

  // ----- arrowhead polygon points -----
  // Equilateral triangle: centroid at ring point, tip along clockwise tangent.
  // Centroid-to-tip  = s/√3
  // Centroid-to-base = s/(2√3)
  // Half-base width  = s/2
  function arrowPolygon(t) {
    const s = arrowSize;
    const tipD = s / sqrt(3);
    const baseD = s / (2 * sqrt(3));
    const half = s / 2;
    const tipX  = f(px(t) + tipD  * tx(t));
    const tipY  = f(py(t) + tipD  * ty(t));
    const blX   = f(px(t) - baseD * tx(t) + half * nx(t));
    const blY   = f(py(t) - baseD * ty(t) + half * ny(t));
    const brX   = f(px(t) - baseD * tx(t) - half * nx(t));
    const brY   = f(py(t) - baseD * ty(t) - half * ny(t));
    return `${tipX},${tipY} ${blX},${blY} ${brX},${brY}`;
  }

  // ----- arc path for textPath -----
  // Span is always 2·dθ = 2π/n < π (for n≥2), so large-arc-flag = 0.
  function textArcPath(i) {
    const labelTheta = theta(2 * i);
    const prevK     = ((2 * i - 1) + 2 * n) % (2 * n);
    const tPrev     = theta(prevK);
    const tNext     = theta(2 * i + 1);
    // Normalize θ to [0, 2π), then CCW if in (0°, 180°) i.e. angle-from-top in (90°, 270°)
    const norm = ((labelTheta % (2 * PI)) + 2 * PI) % (2 * PI);
    const isCCW = norm > 0 && norm < PI;

    if (isCCW) {
      // CCW (sweep=0): start at tNext, end at tPrev → path crosses the label center
      return `M ${f(px(tNext))} ${f(py(tNext))} A ${r} ${r} 0 0 0 ${f(px(tPrev))} ${f(py(tPrev))}`;
    } else {
      // CW (sweep=1): start at tPrev, end at tNext
      return `M ${f(px(tPrev))} ${f(py(tPrev))} A ${r} ${r} 0 0 1 ${f(px(tNext))} ${f(py(tNext))}`;
    }
  }

  // ----- assemble SVG -----
  // Drop shadows use native SVG <filter> primitives (not the CSS
  // `filter: drop-shadow()` function), because WebKit/Safari does not
  // reliably render the CSS filter function on SVG elements.
  const shadowFilter = (id, dx, dy, stdDev) =>
    `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="${f(stdDev)}" result="b"/>` +
      `<feOffset in="b" dx="${f(dx)}" dy="${f(dy)}" result="o"/>` +
      `<feFlood flood-color="${escXml(shadowColor)}" result="c"/>` +
      `<feComposite in="c" in2="o" operator="in" result="s"/>` +
      `<feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge>` +
    `</filter>`;

  let defs = '';
  for (let i = 0; i < n; i++) {
    defs += `<path id="${uid}-${i}" d="${textArcPath(i)}"/>`;
  }
  defs += shadowFilter(`${uid}-circle-sh`, 4, 6, shadowBlur * 0.5);

  let arrows = '';
  for (let i = 0; i < n; i++) {
    const t = theta(2 * i + 1);
    const sdx = shadowOffset * tx(t);
    const sdy = shadowOffset * ty(t);
    defs += shadowFilter(`${uid}-arrow-sh-${i}`, sdx, sdy, shadowBlur * 0.25);
    arrows += `<polygon points="${arrowPolygon(t, 0)}" fill="${escXml(color)}" filter="url(#${uid}-arrow-sh-${i})"/>`;
  }

  let texts = '';
  for (let i = 0; i < n; i++) {
    texts += `<text font-family="Arial,Helvetica,sans-serif" font-size="${fontSize}" fill="#000" dominant-baseline="central"><textPath href="#${uid}-${i}" startOffset="50%" text-anchor="middle">${escXml(labels[i])}</textPath></text>`;
  }

  const center = centerText
    ? `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-size="${f(fontSize * 1.6)}" fill="#000">${escXml(centerText)}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>${defs}</defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${escXml(color)}" stroke-width="${strokeWidth}" fill="none" filter="url(#${uid}-circle-sh)"/>
  ${arrows}
  ${texts}
  ${center}
</svg>`;
}

if (typeof module !== 'undefined') module.exports = { generateLoopDiagram };

// ---- Demo / test ----------------------------------------------------------------
// Uncomment to write test files when run with Node.js:
//
// const fs = require('fs');
//
// fs.writeFileSync('test-n3.svg', generateLoopDiagram({
//   labels: ['Generating code', 'Finding vulnerabilities', 'Generating fixes'],
//   centerText: 'FROM', width: 500, height: 500,
// }));
//
// fs.writeFileSync('test-n2.svg', generateLoopDiagram({
//   labels: ['Planning', 'Executing'], centerText: 'LOOP',
//   width: 500, height: 500,
// }));
//
// fs.writeFileSync('test-n4.svg', generateLoopDiagram({
//   labels: ['Step A', 'Step B', 'Step C', 'Step D'],
//   centerText: '4-way', width: 500, height: 500,
// }));

