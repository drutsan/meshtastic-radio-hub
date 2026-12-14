// The path between two antennas over the terrain: Fresnel clearance, a single knife-edge loss estimate
// (ITU-R P.526) and the antenna raise that clears 60 % of the first Fresnel zone.
const EARTH_M = EARTH_KM * 1000;

const knifeEdge = v => v > -0.78 ? 6.9 + 20 * Math.log10(Math.sqrt((v - 0.1) ** 2 + 1) + v - 0.1) : 0;

// Sample count along the profile: one every 45 m, at most 2000 intervals.
const profileSteps = D => Math.min(2000, Math.max(1, Math.ceil(D / 0.045)));

// Every cell the path crosses, in path order: a sample every 45 m, plus the points profile() samples,
// which sit further apart on paths over 90 km and can land in a cell corner the 45 m walk steps over.
function cellsForPath(a, b) {
  const D = gcDistance(a, b), fine = Math.min(20000, Math.max(1, Math.ceil(D / 0.045))), n = profileSteps(D);
  const ts = [];
  for (let i = 0; i <= fine; i++) ts.push(i / fine);
  for (let i = 0; i <= n; i++) ts.push(i / n);
  ts.sort((x, y) => x - y);
  const cells = [];
  for (const t of ts) {
    const p = gcPoint(a, b, t), c = cellName(p.lat, p.lon);
    if (!cells.includes(c)) cells.push(c);
  }
  return cells;
}

// p: { a, b, ha, hb (m above ground), f (MHz), k }; heightAt(lat, lon) -> metres or null.
function profile(p, heightAt) {
  const D = gcDistance(p.a, p.b);
  if (!(D >= 0.1)) return { error: 'close' };
  const n = profileSteps(D), step = D / n;
  const pts = [], missing = [];
  for (let i = 0; i <= n; i++) {
    const pt = gcPoint(p.a, p.b, i / n), g = heightAt(pt.lat, pt.lon);
    if (g === null || g === undefined || !isFinite(g)) {
      const c = cellName(pt.lat, pt.lon);
      if (!missing.includes(c)) missing.push(c);
    }
    pts.push(g);
  }
  if (missing.length) return { missing };
  const Dm = D * 1000, fGHz = p.f / 1000, lambda = 299.792458 / p.f;
  const HA = pts[0] + p.ha, HB = pts[n] + p.hb;
  const base = pts.map((g, i) => {
    const d = i * step, d1 = d, d2 = Math.max(D - d, 0);
    const bulge = (d1 * 1000) * (d2 * 1000) / (2 * p.k * EARTH_M);
    const r1 = 17.32 * Math.sqrt(d1 * d2 / (fGHz * D));
    return { d, g, bulge, r1 };
  });
  // The verdict leaves out the ground right beside each antenna (its own DEM cell): 1 % of the path,
  // but never more than 150 m, so a ridge a kilometre or two from a mast on a long path still counts.
  const edge = Math.min(0.01 * D, 0.15);
  const inside = s => s.d >= edge && s.d <= D - edge;
  const lineAt = (s, ha, hb) => ha + (hb - ha) * s.d / D;
  const minClr = (ha, hb) => base.reduce((m, s) => inside(s) ? Math.min(m, (lineAt(s, ha, hb) - s.g - s.bulge) / s.r1) : m, Infinity);
  const samples = base.map(s => {
    const line = lineAt(s, HA, HB);
    return { ...s, line, clr: (line - s.g - s.bulge) / Math.max(s.r1, 0.01) };
  });
  let worst = null, blocked = false;
  for (const s of samples) {
    if (!inside(s)) continue;
    if (s.line - s.g - s.bulge < 0) blocked = true;
    if (!worst || s.clr < worst.clr) worst = { d: s.d, clr: s.clr, over: s.g + s.bulge - s.line, d1: s.d, d2: D - s.d };
  }
  const verdict = blocked ? 'blocked' : worst.clr < 0.6 ? 'partial' : 'clear';
  const v = worst.over * Math.sqrt(2 * Dm / (lambda * worst.d1 * 1000 * worst.d2 * 1000));
  const raise = side => {
    const clr = h => side === 'a' ? minClr(HA + h, HB) : minClr(HA, HB + h);
    if (clr(0) >= 0.6) return 0;
    if (clr(200) < 0.6) return null;
    let lo = 0, hi = 200;
    while (hi - lo > 0.05) { const mid = (lo + hi) / 2; if (clr(mid) >= 0.6) hi = mid; else lo = mid; }
    return Math.ceil(hi * 10) / 10;
  };
  const tilt = Dm / (2 * p.k * EARTH_M);
  // The other end sits (HB − HA) − Dm²/(2kR) above this end's horizontal plane, Dm away: the angle is the arctangent of that slope.
  const elev = [deg(Math.atan((HB - HA) / Dm - tilt)), deg(Math.atan((HA - HB) / Dm - tilt))];
  return {
    D, step, samples, verdict, loss: knifeEdge(v), raiseA: raise('a'), raiseB: raise('b'), elev, HA, HB,
    worst: { d: worst.d, clr: worst.clr, over: worst.over },
    az: [bearing(p.a, p.b), bearing(p.b, p.a)],
    ground: [pts[0], pts[n]],
    loc: [toLocator(p.a.lat, p.a.lon), toLocator(p.b.lat, p.b.lon)],
  };
}
