// Closed triangle meshes for the case generator, and the binary STL file a slicer reads.
// A part is a list of shells; a shell is a list of triangles [a, b, c], points [x, y, z] in mm,
// wound counter-clockwise seen from outside, every edge shared with exactly one other triangle.

const EPS = 1e-9;
const same = (p, q) => Math.abs(p[0] - q[0]) < EPS && Math.abs(p[1] - q[1]) < EPS;
const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

// A hole through a panel: a convex outline symmetric about both axes through its centre, listed
// counter-clockwise from its rightmost point, with the points straight right, up, left and down of the
// centre in it (axis[0..3]). It owns a cell: its bounding box plus a margin, which must lie inside the
// panel and clear of other holes' cells.
function makeHole(cx, cy, hw, hh, quarter, margin) {
  const pts = [], axis = [];
  const sx = [1, -1, -1, 1], sy = [1, 1, -1, -1];
  for (let q = 0; q < 4; q++) {
    // Quadrant q runs from the axis point at angle 90°·q towards the next one.
    const start = q % 2 === 0 ? [cx + sx[q] * hw, cy] : [cx, cy + sy[q] * hh];
    const end = q % 2 === 0 ? [cx, cy + sy[q] * hh] : [cx + sx[q] * hw, cy];
    axis.push(pts.length);
    pts.push(start);
    for (const p of quarter(q, sx[q], sy[q])) if (!same(p, start) && !same(p, end) && !same(p, pts[pts.length - 1])) pts.push(p);
  }
  return { cx, cy, pts, axis, cell: [cx - hw - margin, cy - hh - margin, cx + hw + margin, cy + hh + margin] };
}
// A round hole of radius r, as a polygon of 4·k sides about 0.8 mm long.
function holeCircle(cx, cy, r, margin) {
  const k = Math.max(4, Math.ceil(2 * Math.PI * r / 0.8 / 4)), n = 4 * k;
  return makeHole(cx, cy, r, r, q => {
    const out = [];
    for (let i = 1; i < k; i++) { const a = 2 * Math.PI * (q * k + i) / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }, margin);
}
// A rectangle of half-sizes hw × hh with corners rounded to radius r (0 for square corners).
function holeRound(cx, cy, hw, hh, r, margin) {
  r = Math.max(0, Math.min(r, hw, hh));
  const k = r > 0 ? Math.max(2, Math.ceil(Math.PI * r / 2 / 0.8)) : 0;
  return makeHole(cx, cy, hw, hh, (q, sx, sy) => {
    const ox = cx + sx * (hw - r), oy = cy + sy * (hh - r), a0 = q * Math.PI / 2;
    if (!k) return [[cx + sx * hw, cy + sy * hh]];
    const out = [];
    for (let i = 0; i <= k; i++) { const a = a0 + (Math.PI / 2) * i / k; out.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]); }
    return out;
  }, margin);
}

// The flat face of a panel lx × ly with holes, as 2D triangles counter-clockwise, plus its outline.
// Grid lines run through the panel's edges and every hole cell's edges. Cells of the grid outside the
// holes are two triangles each. A hole's cell is filled by fans: each corner of the cell to the outline
// points in its quarter, each axis point to the grid points along its side of the cell.
function face(lx, ly, holes) {
  const uniq = a => [...new Set(a.map(v => +v.toFixed(9)))].sort((p, q) => p - q);
  const xs = uniq([0, lx, ...holes.flatMap(h => [h.cell[0], h.cell[2]])]);
  const ys = uniq([0, ly, ...holes.flatMap(h => [h.cell[1], h.cell[3]])]);
  for (const h of holes) h.cell = h.cell.map((v, i) => (i % 2 ? ys : xs).find(g => Math.abs(g - v) < 1e-6));
  const tris = [];
  const add = (a, b, c) => { const s = cross2(a, b, c); if (Math.abs(s) < 1e-12) return; tris.push(s > 0 ? [a, b, c] : [a, c, b]); };
  const owner = (x, y) => holes.find(h => x > h.cell[0] && x < h.cell[2] && y > h.cell[1] && y < h.cell[3]);
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
    if (owner((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)) continue;
    const a = [xs[i], ys[j]], b = [xs[i + 1], ys[j]], c = [xs[i + 1], ys[j + 1]], d = [xs[i], ys[j + 1]];
    add(a, b, c); add(a, c, d);
  }
  for (const h of holes) {
    const [x0, y0, x1, y1] = h.cell, P = h.pts, n = P.length;
    const corners = [[x1, y1], [x0, y1], [x0, y0], [x1, y0]];
    for (let q = 0; q < 4; q++) {
      const from = h.axis[q], to = q < 3 ? h.axis[q + 1] : n;
      for (let i = from; i < to; i++) add(corners[q], P[i], P[(i + 1) % n]);
    }
    // Side fans: right side from the right axis point, top from the top one, and so on.
    const side = (pt, fixed, along, lo, hi, vertical) => {
      const g = (vertical ? ys : xs).filter(v => v >= lo - 1e-9 && v <= hi + 1e-9);
      for (let i = 0; i + 1 < g.length; i++) add(pt, vertical ? [fixed, g[i]] : [g[i], fixed], vertical ? [fixed, g[i + 1]] : [g[i + 1], fixed]);
    };
    side(P[h.axis[0]], x1, 'y', y0, y1, true);
    side(P[h.axis[1]], y1, 'x', x0, x1, false);
    side(P[h.axis[2]], x0, 'y', y0, y1, true);
    side(P[h.axis[3]], y0, 'x', x0, x1, false);
  }
  // The outline, counter-clockwise, through every grid point on the panel's edge.
  const outline = [...xs.map(x => [x, 0]), ...ys.slice(1).map(y => [lx, y]), ...xs.slice(0, -1).reverse().map(x => [x, ly]), ...ys.slice(1, -1).reverse().map(y => [0, y])];
  return { tris, outline };
}

// A solid panel lx × ly × t with holes through it, lying on z = 0. map(u, v, w) places it.
function slab(lx, ly, t, holes, map = (u, v, w) => [u, v, w]) {
  for (const h of holes) {
    const [x0, y0, x1, y1] = h.cell;
    if (x0 < -1e-9 || y0 < -1e-9 || x1 > lx + 1e-9 || y1 > ly + 1e-9) throw new Error('hole outside the panel');
    for (const g of holes) if (g !== h && x0 < g.cell[2] - 1e-9 && g.cell[0] < x1 - 1e-9 && y0 < g.cell[3] - 1e-9 && g.cell[1] < y1 - 1e-9) throw new Error('holes too close');
  }
  const { tris, outline } = face(lx, ly, holes);
  const out = [];
  const P = (p, w) => map(p[0], p[1], w);
  for (const [a, b, c] of tris) { out.push([P(a, t), P(b, t), P(c, t)]); out.push([P(a, 0), P(c, 0), P(b, 0)]); }
  const wall = (loop, inward) => {
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      const [a, b] = inward ? [q, p] : [p, q];
      out.push([P(a, 0), P(b, 0), P(b, t)]); out.push([P(a, 0), P(b, t), P(a, t)]);
    }
  };
  wall(outline, false);
  for (const h of holes) wall(h.pts, true);
  return orient(out);
}
const box = (x0, y0, z0, x1, y1, z1) => slab(x1 - x0, y1 - y0, z1 - z0, [], (u, v, w) => [x0 + u, y0 + v, z0 + w]);
// A mapping may mirror the panel; turn the shell outward again if it did.
function orient(tris) {
  if (volume(tris) < 0) for (const tr of tris) [tr[1], tr[2]] = [tr[2], tr[1]];
  return tris;
}
const volume = tris => tris.reduce((s, [a, b, c]) => s + (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6, 0);

// Binary STL: an 80-byte header, the triangle count, then per triangle its normal, three corners and two spare bytes.
function stl(shells) {
  const tris = shells.flat(), buf = new ArrayBuffer(84 + 50 * tris.length), dv = new DataView(buf), b = new Uint8Array(buf);
  const head = 'radio hub case generator; units mm';
  for (let i = 0; i < head.length; i++) b[i] = head.charCodeAt(i);
  dv.setUint32(80, tris.length, true);
  let o = 84;
  for (const [a, p, c] of tris) {
    const u = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len = Math.hypot(...n) || 1;
    for (const x of [n[0] / len, n[1] / len, n[2] / len, ...a, ...p, ...c]) { dv.setFloat32(o, x, true); o += 4; }
    o += 2;
  }
  return b;
}
