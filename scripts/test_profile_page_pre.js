// Browser pieces the path profile page needs beyond jsc_dom_stub.js: fetch for built-in terrain and a fmt that
// keeps decimals, so tick labels can be checked.
var fetch = url => {
  let bytes = null;
  try { bytes = readFile('pages/lora-path-profile/static/' + url, 'binary'); } catch (e) { /* not built in */ }
  return Promise.resolve(bytes ? { ok: true, status: 200, arrayBuffer: () => Promise.resolve(bytes.buffer) } : { ok: false, status: 404 });
};
RH.fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n) ? n.toFixed(d) : '—');
