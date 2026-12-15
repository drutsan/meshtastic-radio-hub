// Coordinates as people paste them, Maidenhead locators, and great-circle maths on a sphere (R = 6371 km).
const EARTH_KM = 6371;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const inRange = p => p && isFinite(p.lat) && isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 ? p : null;

function fromLocator(loc) {
  const s = String(loc).trim().toUpperCase();
  if (!/^[A-R]{2}\d{2}(?:[A-X]{2}(?:\d{2})?)?$/.test(s)) return null;
  const c = i => s.charCodeAt(i) - 65, d = i => +s[i];
  let lon = c(0) * 20 - 180 + d(2) * 2, lat = c(1) * 10 - 90 + d(3);
  let w = 2, h = 1;
  if (s.length >= 6) { lon += c(4) * 5 / 60; lat += c(5) * 2.5 / 60; w = 5 / 60; h = 2.5 / 60; }
  if (s.length === 8) { lon += d(6) * 0.5 / 60; lat += d(7) * 0.25 / 60; w = 0.5 / 60; h = 0.25 / 60; }
  return { lat: lat + h / 2, lon: lon + w / 2 };
}

function toLocator(lat, lon, chars = 6) {
  let x = Math.min(Math.max(lon + 180, 0), 359.999999), y = Math.min(Math.max(lat + 90, 0), 179.999999);
  const A = n => String.fromCharCode(65 + n);
  let s = A(Math.floor(x / 20)) + A(Math.floor(y / 10));
  x %= 20; y %= 10;
  s += Math.floor(x / 2) + '' + Math.floor(y);
  x %= 2; y %= 1;
  if (chars >= 6) { s += (A(Math.floor(x * 12)) + A(Math.floor(y * 24))).toLowerCase(); x %= 1 / 12; y %= 1 / 24; }
  if (chars >= 8) s += Math.floor(x * 120) + '' + Math.floor(y * 240);
  return s;
}

// Coordinates with hemisphere letters or degree, minute and second marks.
function parseDms(s) {
  const toks = s.match(/[NSEW]|-|\d+(?:\.\d+)?|[°º'′’"″”]/g) || [];
  const before = toks.length > 0 && /[NSEW]/.test(toks[0]);
  const coords = [];
  let cur = { parts: [], marks: [], hemi: null, neg: false };
  const push = () => { if (cur.parts.length || cur.hemi) coords.push(cur); cur = { parts: [], marks: [], hemi: null, neg: false }; };
  for (const t of toks) {
    if (/[NSEW]/.test(t)) {
      if (before) { if (cur.parts.length) push(); cur.hemi = t; }
      else { cur.hemi = t; push(); }
    } else if (t === '-') {
      if (cur.parts.length) push();
      cur.neg = true;
    } else if (/\d/.test(t)) {
      const n = cur.parts.length, lastMark = cur.marks[n - 1];
      // A fraction ends a coordinate: 50.383' are the last minutes, 49.8397° the whole degrees.
      const continues = n && Number.isInteger(cur.parts[n - 1]) && (n === 1 ? lastMark === '°' : n === 2 ? lastMark === "'" || (lastMark === null && cur.marks[0] === '°') : false);
      if (n && !continues) push();
      cur.parts.push(+t);
      cur.marks.push(null);
    } else if (cur.parts.length) {
      const mark = /[°º]/.test(t) ? '°' : /['′’]/.test(t) ? "'" : '"';
      // A degree mark always opens a coordinate: in 49°50' 24°1' the 24 is not seconds.
      if (mark === '°' && cur.parts.length > 1) {
        const last = cur.parts.pop();
        cur.marks.pop();
        push();
        cur.parts.push(last);
        cur.marks.push(null);
      }
      cur.marks[cur.parts.length - 1] = mark;
    }
  }
  push();
  if (coords.length !== 2) return null;
  const val = c => {
    const [d, m = 0, sec = 0] = c.parts;
    if (c.parts.length === 0 || c.parts.length > 3 || m >= 60 || sec >= 60) return NaN;
    return (c.neg || c.hemi === 'S' || c.hemi === 'W' ? -1 : 1) * (d + m / 60 + sec / 3600);
  };
  const ns = c => c.hemi === 'N' || c.hemi === 'S', ew = c => c.hemi === 'E' || c.hemi === 'W';
  let [la, lo] = coords;
  if (ew(la) || ns(lo)) [la, lo] = [lo, la];
  if ((la.hemi && !ns(la)) || (lo.hemi && !ew(lo))) return null;
  return inRange({ lat: val(la), lon: val(lo) });
}

// Short map links (Google, Yandex) hide the coordinates behind a redirect this page will not follow.
const shortMapLink = s => /goo\.gl\/|maps\.app\b|yandex\.[a-z]+\/maps\/-\/|\bya\.cc\//i.test(String(s || ''));
// A Google directions link: its route points sit in the path or in a data blob, and its @ is only the map view.
const directionsLink = s => /\/maps\/dir\//i.test(String(s || ''));

function parseCoord(text) {
  let s = String(text || '').trim();
  if (!s) return null;
  try { s = decodeURIComponent(s); } catch (e) { /* keep as typed */ }
  s = s.replace(/\u2212/g, '-');
  const num = '(-?\\d+(?:\\.\\d+)?)';
  const geo = new RegExp('^geo:\\s*' + num + '\\s*,\\s*' + num, 'i').exec(s);
  if (geo) return inRange({ lat: +geo[1], lon: +geo[2] });
  if (/https?:|maps|yandex|google|goo\.gl/i.test(s)) {
    s = s.replace(/\+/g, ' ');   // in a query '+' is a space: q=49.8397,+24.0297
    let m = new RegExp('!3d' + num + '!4d' + num).exec(s);
    if (m) return inRange({ lat: +m[1], lon: +m[2] });
    if (/yandex/i.test(s)) {
      for (const key of ['pt', 'whatshere\\[point\\]', 'll']) {
        m = new RegExp('[?&]' + key + '=' + num + ',' + num).exec(s);
        if (m) return inRange({ lat: +m[2], lon: +m[1] });
      }
      return null;
    }
    m = new RegExp('[?&](?:q|query|ll|center|daddr|destination)=\\s*(?:loc:)?' + num + ',\\s*' + num).exec(s) || (directionsLink(s) ? null : new RegExp('@' + num + ',' + num).exec(s));
    return m ? inRange({ lat: +m[1], lon: +m[2] }) : null;
  }
  const loc = fromLocator(s);
  if (loc) return loc;
  // Labels people paste with the numbers: "Широта: 49.8397, Долгота: 24.0297", "lat 49.8397 lon 24.0297".
  s = s.replace(/(^|[\s,;])(latitude|longitude|lat|lon|lng|long|широта|долгота|довгота)\.?\s*[:=]?/gi, '$1 ');
  // Hemisphere words in Russian and Ukrainian, and single Cyrillic letters, become N S E W.
  s = s.replace(/пн\.?\s*ш\.?/gi, 'N').replace(/пд\.?\s*ш\.?/gi, 'S').replace(/сх\.?\s*д\.?/gi, 'E').replace(/зх\.?\s*д\.?/gi, 'W')
    .replace(/с\.?\s*ш\.?/gi, 'N').replace(/ю\.?\s*ш\.?/gi, 'S').replace(/в\.?\s*д\.?/gi, 'E').replace(/з\.?\s*д\.?/gi, 'W')
    .replace(/(^|[\s\d°'′"″])([СсЮюВвЗз])(?=$|[\s,;])/g, (_, a, b) => a + ({ с: 'N', ю: 'S', в: 'E', з: 'W' })[b.toLowerCase()]);
  const up = s.toUpperCase();
  if (/[A-ZА-ЯЁІЇЄҐ]/i.test(up.replace(/[NSEW]/g, ''))) return null;
  const hasMarks = /[NSEW°º'′’"″”]/.test(up);
  if (hasMarks) return parseDms(up.replace(/(\d),(\d)/g, '$1.$2'));
  let parts;
  if (s.includes(';')) parts = s.split(';').map(p => p.trim().replace(/^(-?\d+),(\d+)$/, '$1.$2'));
  else if (!s.includes('.') && (s.match(/,/g) || []).length === 1 && !/\s/.test(s)) parts = s.split(',');
  else parts = (s.includes('.') ? s : s.replace(/(\d),(\d)/g, '$1.$2')).split(/[\s,]+/);
  parts = parts.map(p => p.trim()).filter(Boolean);
  if (parts.length !== 2 || !parts.every(p => /^-?\d+(?:\.\d+)?$/.test(p))) return null;
  return inRange({ lat: +parts[0], lon: +parts[1] });
}

function gcDistance(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

function bearing(a, b) {
  const p1 = rad(a.lat), p2 = rad(b.lat), dl = rad(b.lon - a.lon);
  const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

// The point a fraction f of the way along the great circle from a to b.
function gcPoint(a, b, f) {
  if (f <= 0) return { lat: a.lat, lon: a.lon };
  if (f >= 1) return { lat: b.lat, lon: b.lon };  // exact ends: rounding must not move a point across a cell edge
  const w = gcDistance(a, b) / EARTH_KM;
  if (w < 1e-12) return { lat: a.lat, lon: a.lon };
  const v = p => [Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)), Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)), Math.sin(rad(p.lat))];
  const A = v(a), B = v(b), ka = Math.sin((1 - f) * w) / Math.sin(w), kb = Math.sin(f * w) / Math.sin(w);
  const [x, y, z] = A.map((c, i) => ka * c + kb * B[i]);
  return { lat: deg(Math.atan2(z, Math.hypot(x, y))), lon: deg(Math.atan2(y, x)) };
}
