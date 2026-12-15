// Cases for scripts/test_profile_p526.sh: the page's profile() on synthetic and real terrain, one JSON line each,
// with the profile the diffraction loss is taken over (the two ends, ground under the antennas, and the samples
// the verdict uses) and the loss the page gives. The Python in the .sh recomputes every loss from ITU-R P.526-16.
const F = freqOf(DEFAULTS);
const terrain = (a, b) => {
  const ts = makeTerrainSet(SEA_CELLS);
  for (const c of cellsForPath(a, b)) if (BUILTIN_CELLS.has(c)) ts.add(readTerrainBin(readFile('pages/lora-path-profile/static/terrain/' + c + '.bin', 'binary')));
  return (lat, lon) => ts.height(lat, lon);
};
function dump(name, kind, p, heightAt) {
  const r = profile({ f: F, k: 4 / 3, ...p }, heightAt);
  // The first 100 m beside each antenna are left out, except next to an end with trees or roofs entered.
  const s = r.samples, n = s.length - 1, edge = Math.min(0.1, r.D / 4), ea = p.ca > 0 ? 0 : edge, eb = p.cb > 0 ? 0 : edge;
  const used = s.filter((x, i) => i === 0 || i === n || (x.d >= ea && x.d <= r.D - eb));
  if (used.length !== s.filter((x, i) => i === 0 || i === n || x.used).length) throw new Error(name + ': the page uses other samples');
  print(JSON.stringify({ name, kind, d: used.map(x => x.d), h: used.map(x => x.g), ha: p.ha, hb: p.hb, ca: p.ca || 0, cb: p.cb || 0, f: p.f || F, k: p.k || 4 / 3, loss: r.loss }));
}
const LA = { lat: 49.5, lon: 34.0 }, LB = { lat: 49.5, lon: 34.83 };   // 60 km of lowland east of Poltava
const PA = { lat: 50, lon: 30 }, PB = { lat: 50, lon: 30.7 };          // 50 km
// A one-sample ridge at the sample nearest to d0 km from A, h0 m high, on ground at 0 m.
const spike = (a, b, d0, h0) => {
  const D = gcDistance(a, b), step = D / profileSteps(D), at = Math.round(d0 / step) * step;
  return (lat, lon) => Math.abs(gcDistance(a, { lat, lon }) - at) < step / 2 ? h0 : 0;
};

dump('smooth Earth, 60 km beyond the radio horizon', 'smooth', { a: LA, b: LB, ha: 10, hb: 10 }, () => 0);
dump('smooth Earth 100 m up, 50 km, line of sight inside the Fresnel zone', 'smooth', { a: PA, b: PB, ha: 60, hb: 60 }, () => 100);
dump('smooth Earth, 50 km, 868 MHz, k = 2/3', 'smooth', { a: PA, b: PB, ha: 30, hb: 30, f: 868, k: 2 / 3 }, () => 0);
dump('single ridge 80 m high, 20 km from A on a 50 km path', 'ridge', { a: PA, b: PB, ha: 10, hb: 10 }, spike(PA, PB, 20, 80));
dump('single ridge that leaves the line of sight open', 'ridge', { a: PA, b: PB, ha: 60, hb: 60 }, spike(PA, PB, 25, 15));
dump('two ridges', 'terrain', { a: PA, b: PB, ha: 10, hb: 10 }, (lat, lon) => spike(PA, PB, 12, 70)(lat, lon) || spike(PA, PB, 35, 90)(lat, lon));
dump('clear path', 'clear', { a: PA, b: PB, ha: 90, hb: 90 }, () => 100);
dump('lowland, 60 km, 10 m masts (built-in terrain)', 'lowland', { a: LA, b: LB, ha: 10, hb: 10 }, terrain(LA, LB));
dump('lowland at k = 2/3', 'terrain', { a: LA, b: LB, ha: 10, hb: 10, k: 2 / 3 }, terrain(LA, LB));
const HA = parseCoord(DEFAULTS.a), HB = parseCoord(DEFAULTS.b);
dump('the example path from Hoverla (built-in terrain)', 'terrain', { a: HA, b: HB, ha: 10, hb: 10 }, terrain(HA, HB));
dump('the example path with 2 m masts', 'terrain', { a: HA, b: HB, ha: 2, hb: 2 }, terrain(HA, HB));
dump('lowland in a forest: 20 m trees at A, 10 m mast', 'clutter', { a: LA, b: LB, ha: 10, hb: 10, ca: 20 }, terrain(LA, LB));
dump('forest everywhere, 20 m trees at both ends', 'clutter', { a: PA, b: PB, ha: 10, hb: 10, ca: 20, cb: 20 }, () => 120);
