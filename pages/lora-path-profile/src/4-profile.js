// The path between two antennas over the terrain: Fresnel clearance, the diffraction loss of ITU-R P.526-16
// § 4.5 and the antenna raise that clears 60 % of the first Fresnel zone.
const EARTH_M = EARTH_KM * 1000;

// J(v), P.526 eq. (31); zero for v at or below −0.78.
const knifeEdge = v => v > -0.78 ? 6.9 + 20 * Math.log10(Math.sqrt((v - 0.1) ** 2 + 1) + v - 0.1) : 0;

// P.526 § 4.5.1, Bullington. d: km from A, h: m above sea level, first and last under the antennas; hts, hrs: antenna
// heights above sea level (m); lambda m; ae: effective Earth radius (km).
function bullington(d, h, hts, hrs, lambda, ae) {
  const n = d.length - 1, D = d[n], up = i => h[i] + 500 * d[i] * (D - d[i]) / ae;
  let stim = -Infinity, srim = -Infinity, vmax = -Infinity;
  for (let i = 1; i < n; i++) {
    stim = Math.max(stim, (up(i) - hts) / d[i]);
    srim = Math.max(srim, (up(i) - hrs) / (D - d[i]));
    vmax = Math.max(vmax, (up(i) - (hts * (D - d[i]) + hrs * d[i]) / D) * Math.sqrt(0.002 * D / (lambda * d[i] * (D - d[i]))));
  }
  let luc = knifeEdge(vmax);
  if (stim >= (hrs - hts) / D && stim + srim > 0) {  // trans-horizon: the knife edge sits at the Bullington point
    const db = (hrs - hts + srim * D) / (stim + srim);
    luc = knifeEdge((hts + stim * db - (hts * (D - db) + hrs * db) / D) * Math.sqrt(0.002 * D / (lambda * db * (D - db))));
  }
  return luc + (1 - Math.exp(-luc / 6)) * (10 + 0.02 * D);
}

// P.526 § 3.1.1: first-term loss over a smooth sphere (d km, h m, f MHz, ae km), vertical polarisation, average land.
function sphereFirstTerm(d, h1, h2, f, ae) {
  const eps = 22, sigma = 0.003, s = (18000 * sigma / f) ** 2;
  const K = 0.36 * (ae * f) ** (-1 / 3) * ((eps - 1) ** 2 + s) ** (-1 / 4) * Math.sqrt(eps ** 2 + s);
  const beta = (1 + 1.6 * K ** 2 + 0.67 * K ** 4) / (1 + 4.5 * K ** 2 + 1.53 * K ** 4);
  const X = 2.188 * beta * f ** (1 / 3) * ae ** (-2 / 3) * d;
  const FX = X >= 1.6 ? 11 + 10 * Math.log10(X) - 17.6 * X : -20 * Math.log10(X) - 5.6488 * X ** 1.425;
  const G = h => {
    const B = beta * 9.575e-3 * beta * f ** (2 / 3) * ae ** (-1 / 3) * h;
    return Math.max(B > 2 ? 17.6 * Math.sqrt(B - 1.1) - 5 * Math.log10(B - 1.1) - 8 : 20 * Math.log10(B + 0.1 * B ** 3), 2 + 20 * Math.log10(K));
  };
  return -(FX + G(h1) + G(h2));
}

// P.526 § 3.2: spherical-Earth diffraction loss for any distance (d km, antenna heights h1, h2 m above the sphere).
function sphereLoss(d, h1, h2, f, ae) {
  const dm = d * 1000, a = ae * 1000, lambda = 299.792458 / f;
  if (dm >= Math.sqrt(2 * a) * (Math.sqrt(h1) + Math.sqrt(h2))) return sphereFirstTerm(d, h1, h2, f, ae);
  const c = (h1 - h2) / (h1 + h2), mm = dm ** 2 / (4 * a * (h1 + h2));
  const b = 2 * Math.sqrt((mm + 1) / (3 * mm)) * Math.cos(Math.PI / 3 + Math.acos(Math.min(1, Math.max(-1, 1.5 * c * Math.sqrt(3 * mm / (mm + 1) ** 3)))) / 3);
  const d1 = dm / 2 * (1 + b), d2 = dm - d1;
  const hc = ((h1 - d1 ** 2 / (2 * a)) * d2 + (h2 - d2 ** 2 / (2 * a)) * d1) / dm;
  const hreq = 0.552 * Math.sqrt(d1 * d2 * lambda / dm);
  if (hc > hreq) return 0;
  const Ah = sphereFirstTerm(d, h1, h2, f, 0.5 * (dm / (Math.sqrt(h1) + Math.sqrt(h2))) ** 2 / 1000);
  return Ah < 0 ? 0 : (1 - hc / hreq) * Ah;
}

// P.526 § 4.5.2, the complete method ("delta-Bullington"): Bullington over the real profile, minus Bullington over
// the smooth surface fitted to it, plus the spherical-Earth loss for the antenna heights above that surface.
function diffractionLoss(d, h, hts, hrs, f, ae) {
  const n = d.length - 1, D = d[n], lambda = 299.792458 / f;
  let v1 = 0, v2 = 0, hobs = -Infinity, aobt = -Infinity, aobr = -Infinity;
  for (let i = 1; i <= n; i++) {
    v1 += (d[i] - d[i - 1]) * (h[i] + h[i - 1]);
    v2 += (d[i] - d[i - 1]) * (h[i] * (2 * d[i] + d[i - 1]) + h[i - 1] * (d[i] + 2 * d[i - 1]));
  }
  for (let i = 1; i < n; i++) {
    const hobi = h[i] - (hts * (D - d[i]) + hrs * d[i]) / D;
    hobs = Math.max(hobs, hobi); aobt = Math.max(aobt, hobi / d[i]); aobr = Math.max(aobr, hobi / (D - d[i]));
  }
  let hst = (2 * v1 * D - v2) / D ** 2, hsr = (v2 - v1 * D) / D ** 2;
  if (hobs > 0) { hst -= hobs * aobt / (aobt + aobr); hsr -= hobs * aobr / (aobt + aobr); }
  const h1 = hts - Math.min(hst, h[0]), h2 = hrs - Math.min(hsr, h[n]);
  const lba = bullington(d, h, hts, hrs, lambda, ae), lbs = bullington(d, d.map(() => 0), h1, h2, lambda, ae);
  return lba + Math.max(sphereLoss(D, h1, h2, f, ae) - lbs, 0);
}

// Sample count along the profile: one every 45 m, at most 2000 intervals.
const profileSteps = D => Math.min(2000, Math.max(1, Math.ceil(D / 0.045)));
// The ground the verdict leaves out beside each antenna, km: about one step of the 90 m terrain model.
const NEAR_KM = 0.1;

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

// The cells to the south, east and south-east whose first row or column the profile's samples interpolate with: those
// within 1/600° of a cell's south or east edge, past its last row (1/1200°) or column (up to 1/800° in GLO-90 here).
// The page fetches the built-in ones; any other is not asked for, and the edge sample is then held.
function edgeCells(a, b) {
  const D = gcDistance(a, b), n = profileSteps(D), m = 1 / 600, out = [];
  for (let i = 0; i <= n; i++) {
    const p = gcPoint(a, b, i / n), s = Math.floor(p.lat), w = Math.floor(p.lon);
    const south = p.lat - s < m, east = w + 1 - p.lon < m;
    for (const [is, dlat, dlon] of [[south, -0.5, 0.5], [east, 0.5, 1.5], [south && east, -0.5, 1.5]]) {
      const c = cellName(s + dlat, w + dlon);
      if (is && !out.includes(c)) out.push(c);
    }
  }
  return out;
}

// p: { a, b, ha, hb (m above ground), ca, cb (trees or roofs at each end, m; optional), f (MHz), k };
// heightAt(lat, lon) -> metres of the surface model or null.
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
  // The terrain is a surface model: at an end among trees or roofs the ground is their height below it.
  const ca = p.ca || 0, cb = p.cb || 0, surface = [pts[0], pts[n]];
  pts[0] -= ca; pts[n] -= cb;
  const Dm = D * 1000, fGHz = p.f / 1000;
  const HA = pts[0] + p.ha, HB = pts[n] + p.hb;
  const base = pts.map((g, i) => {
    const d = i * step, d1 = d, d2 = Math.max(D - d, 0);
    const bulge = (d1 * 1000) * (d2 * 1000) / (2 * p.k * EARTH_M);
    const r1 = 17.32 * Math.sqrt(d1 * d2 / (fGHz * D));
    return { d, g, bulge, r1 };
  });
  // The verdict leaves out the ground right beside each antenna, its own spot in the terrain model: the first 100 m
  // (a quarter of a path shorter than 400 m, so its middle still counts). The strip does not grow with the path, so a
  // bank next to a mast counts the same on a short path and a long one.
  // At an end with trees or roofs entered that ground counts, since the antenna stands below them and they block it,
  // but no higher than the surface at the antenna itself: a bank beside the mast counts no more than without trees.
  const edge = Math.min(NEAR_KM, D / 4), nearA = s => s.d < edge, nearB = s => s.d > D - edge;
  // The trees or roofs entered at an end are named when the worst point is that close, or the first sample beside it.
  const beside = Math.max(edge, 1.5 * step);
  for (const [i, s] of base.entries()) {
    if (i === 0 || i === n) continue;
    if (ca > 0 && nearA(s)) s.g = Math.min(s.g, surface[0]);
    if (cb > 0 && nearB(s)) s.g = Math.min(s.g, surface[1]);
  }
  const inside = (s, i) => i > 0 && i < n && (ca > 0 || !nearA(s)) && (cb > 0 || !nearB(s));
  const lineAt = (s, ha, hb) => ha + (hb - ha) * s.d / D;
  const minClr = (ha, hb) => base.reduce((m, s, i) => inside(s, i) ? Math.min(m, (lineAt(s, ha, hb) - s.g - s.bulge) / s.r1) : m, Infinity);
  // used: the sample counts in the verdict, the loss and the red marks of the drawing.
  const samples = base.map((s, i) => {
    const line = lineAt(s, HA, HB);
    return { ...s, line, clr: (line - s.g - s.bulge) / Math.max(s.r1, 0.01), used: inside(s, i) };
  });
  let worst = null, blocked = false;
  for (const s of samples) {
    if (!s.used) continue;
    if (s.line - s.g - s.bulge < 0) blocked = true;
    if (!worst || s.clr < worst.clr) worst = { d: s.d, clr: s.clr, over: s.g + s.bulge - s.line, near: ca > 0 && s.d < beside ? 'A' : cb > 0 && s.d > D - beside ? 'B' : '' };
  }
  // The ends where ground left out rises above the line of sight: the page says so rather than hide it.
  const hidden = ['A', 'B'].filter(e => samples.some((s, i) => i > 0 && i < n && !s.used && (e === 'A' ? nearA(s) : nearB(s)) && s.line - s.g - s.bulge < 0));
  const verdict = blocked ? 'blocked' : worst.clr < 0.6 ? 'partial' : 'clear';
  // The diffraction loss is taken over the same ground as the verdict: the two ends and the samples inside.
  const used = samples.filter((s, i) => i === 0 || i === n || s.used);
  const loss = diffractionLoss(used.map(s => s.d), used.map(s => s.g), HA, HB, p.f, p.k * EARTH_KM);
  // The extra height that clears 60 % of the zone, searched up to 200 m; clr(h) grows with h.
  const raise = clr => {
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
    D, step, samples, verdict, loss, elev, HA, HB, edge, hidden,
    // At one end with the other unchanged, and the same at both ends: beside a low antenna only that end helps.
    raiseA: raise(h => minClr(HA + h, HB)), raiseB: raise(h => minClr(HA, HB + h)), raiseBoth: raise(h => minClr(HA + h, HB + h)),
    worst: { d: worst.d, clr: worst.clr, over: worst.over, near: worst.near },
    az: [bearing(p.a, p.b), bearing(p.b, p.a)],
    ground: [pts[0], pts[n]], surface,
    loc: [toLocator(p.a.lat, p.a.lon), toLocator(p.b.lat, p.b.lon)],
  };
}
