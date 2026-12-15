// Terrain cells: the hub's .bin files, Copernicus GeoTIFF tiles and SRTM .hgt files, all read into one
// Grid shape. A Grid covers one 1° cell; sample (r, c) sits at lat = north − r·dlat, lon = west + c·dlon.
const { T } = RH;

const pad = (n, w) => String(n).padStart(w, '0');
function cellName(lat, lon) {
  const la = Math.floor(lat), lo = Math.floor(lon);
  return (la >= 0 ? 'N' : 'S') + pad(Math.abs(la), 2) + (lo >= 0 ? 'E' : 'W') + pad(Math.abs(lo), 3);
}
// A user-facing reading error: message in the current language, text as an EN/RU pair for later language switches.
const fileError = (en, ru, uk) => Object.assign(new Error(T(L(en, ru, uk))), { text: L(en, ru, uk) });

// The text for any reading error: ours carry an EN/RU pair; anything else (a damaged stream, a browser limit) gets a plain one.
const fileErrorText = e => e && e.text ? e.text
  : L('This file could not be read: it may be damaged or cut short. Download it again.', 'Этот файл не удалось прочитать: возможно, он повреждён или обрезан. Скачайте его заново.', 'Цей файл не вдалося прочитати: можливо, він пошкоджений або обрізаний. Завантажте його знову.');

// Heights no terrain on Earth has (below the Dead Sea shore, above Everest) mean a damaged file. Holes (nodata, NaN) pass.
function checkHeights(h, nodata) {
  for (let i = 0; i < h.length; i++) {
    const v = h[i];
    if (v === nodata || v !== v) continue;
    if (v < -500 || v > 9000) throw fileError('The file is damaged: some heights are impossible. Download it again.', 'Файл повреждён: часть высот невозможна. Скачайте его заново.', 'Файл пошкоджений: частина висот неможлива. Завантажте його знову.');
  }
}

// h: Int16Array or Float32Array, row-major from the north; nodata: a value that marks a hole, or null.
// height(lat, lon, beyond): Copernicus tiles and the .bin cells have no south row or east column (the neighbour holds
// them), so past the last row or column beyond(lat, lon, south, east) gives the neighbour's sample there; without
// it, or when it gives null, the edge sample is held.
function makeGrid({ north, west, dlat, dlon, cols, rows, h, nodata = null }) {
  const cell = cellName(north - (rows - 1) * dlat + dlat / 2, west + dlon / 2);
  const south = Math.floor(north - (rows - 1) * dlat + dlat / 2), w0 = Math.floor(west + dlon / 2);
  function height(lat, lon, beyond) {
    if (!(lat >= south && lat <= south + 1 && lon >= w0 && lon <= w0 + 1)) return null;
    const fr = Math.min(Math.max((north - lat) / dlat, 0), rows), fc = Math.min(Math.max((lon - west) / dlon, 0), cols);
    const r0 = Math.min(Math.floor(fr), rows - 1), c0 = Math.min(Math.floor(fc), cols - 1), r1 = r0 + 1, c1 = c0 + 1;
    const wr = Math.min(fr - r0, 1), wc = Math.min(fc - c0, 1);
    let v = 0;
    for (const [r, c, w] of [[r0, c0, (1 - wr) * (1 - wc)], [r0, c1, (1 - wr) * wc], [r1, c0, wr * (1 - wc)], [r1, c1, wr * wc]]) {
      if (w <= 0) continue;
      const out = r > rows - 1 || c > cols - 1;
      let x = out && beyond ? beyond(north - r * dlat, west + c * dlon, r > rows - 1, c > cols - 1) : null;
      if (x === null || x === undefined) {
        x = h[Math.min(r, rows - 1) * cols + Math.min(c, cols - 1)];
        if (nodata !== null && x === nodata) return null;
      }
      v += w * x;
    }
    return v;
  }
  return { cell, south, west: w0, cols, rows, h, height };
}

function readTerrainBin(bytes) {
  if (bytes.length < 16 || String.fromCharCode(...bytes.subarray(0, 4)) !== 'RHT1') throw fileError('Not a terrain file.', 'Это не файл рельефа.', 'Це не файл рельєфу.');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const south = dv.getInt16(4, true), west = dv.getInt16(6, true), cols = dv.getUint16(8, true), rows = dv.getUint16(10, true);
  const raw = inflate(bytes.subarray(16));
  if (raw.length !== 2 * cols * rows) throw fileError('The terrain file is damaged.', 'Файл рельефа повреждён.', 'Файл рельєфу пошкоджений.');
  const rd = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), h = new Int16Array(cols * rows);
  for (let r = 0, i = 0; r < rows; r++) {
    let prev = 0;
    for (let c = 0; c < cols; c++, i++) { prev = ((prev + rd.getInt16(2 * i, true)) << 16) >> 16; h[i] = prev; }
  }
  return makeGrid({ north: south + 1, west, dlat: 1 / rows, dlon: 1 / cols, cols, rows, h });
}

const TIFF_TYPES = { 1: [1, 'getUint8'], 2: [1, 'getUint8'], 3: [2, 'getUint16'], 4: [4, 'getUint32'], 8: [2, 'getInt16'], 9: [4, 'getInt32'], 11: [4, 'getFloat32'], 12: [8, 'getFloat64'] };
function readGeoTiff(bytes) {
  const bad = (en, ru, uk) => fileError('Not a supported GeoTIFF: ' + en, 'Этот GeoTIFF не подходит: ' + ru, 'Цей GeoTIFF не підходить: ' + uk);
  if (bytes.length < 8) throw bad('the file is too short.', 'файл слишком короткий.', 'файл занадто короткий.');
  const le = bytes[0] === 0x49 && bytes[1] === 0x49;
  if (!le && !(bytes[0] === 0x4d && bytes[1] === 0x4d)) throw bad('not a TIFF file.', 'это не TIFF.', 'це не TIFF.');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint16(2, le) !== 42) throw bad('BigTIFF is not supported.', 'BigTIFF не поддерживается.', 'BigTIFF не підтримується.');
  const truncated = () => bad('the file is cut short (download it again).', 'файл обрезан (скачайте его заново).', 'файл обрізаний (завантажте його знову).');
  const ifd = dv.getUint32(4, le);
  if (ifd + 2 > bytes.length) throw truncated();
  const n = dv.getUint16(ifd, le);
  if (ifd + 2 + 12 * n > bytes.length) throw truncated();
  const tags = {};
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + 12 * i, tag = dv.getUint16(e, le), type = dv.getUint16(e + 2, le), count = dv.getUint32(e + 4, le);
    if (!TIFF_TYPES[type]) continue;
    const [size, get] = TIFF_TYPES[type];
    let at = e + 8;
    if (size * count > 4) at = dv.getUint32(e + 8, le);
    if (at + size * count > bytes.length) throw truncated();
    const vals = [];
    for (let k = 0; k < count; k++) vals.push(size === 1 ? dv[get](at + k) : dv[get](at + k * size, le));
    tags[tag] = type === 2 ? String.fromCharCode(...vals).replace(/\0+$/, '') : vals;
  }
  const one = (tag, dflt) => tags[tag] ? tags[tag][0] : dflt;
  if (!tags[322]) throw bad('only tiled files (such as Copernicus tiles) are supported.', 'поддерживаются только тайловые файлы (как у Copernicus).', 'підтримуються лише тайлові файли (як у Copernicus).');
  const cols = one(256), rows = one(257), bitsPer = one(258), comp = one(259, 1), pred = one(317, 1), fmt = one(339, 1);
  const tw = one(322), th = one(323), offs = tags[324], counts = tags[325];
  if (one(277, 1) !== 1) throw bad('more than one band.', 'больше одного канала.', 'більше одного каналу.');
  const float = fmt === 3 && bitsPer === 32, int16 = fmt === 2 && bitsPer === 16;
  if (!float && !int16) throw bad('heights must be float32 or int16.', 'высоты должны быть float32 или int16.', 'висоти мають бути float32 або int16.');
  if (![1, 8, 32946].includes(comp)) throw bad('unsupported compression.', 'неподдерживаемое сжатие.', 'непідтримуване стиснення.');
  if (![1, 2, 3].includes(pred) || (pred === 3 && !float) || (pred === 2 && !int16)) throw bad('unsupported predictor.', 'неподдерживаемый предиктор.', 'непідтримуваний предиктор.');
  const scale = tags[33550], tie = tags[33922];
  if (!scale || !tie || tie.length < 6) throw bad('no georeferencing.', 'нет географической привязки.', 'немає географічної прив’язки.');
  const across = Math.ceil(cols / tw), down = Math.ceil(rows / th);
  if (!offs || !counts || offs.length < across * down || counts.length < across * down) throw truncated();
  const keys = tags[34735] || [];
  let rasterType = 1;
  for (let k = 4; k + 3 < keys.length; k += 4) if (keys[k] === 1025 && keys[k + 1] === 0) rasterType = keys[k + 3];
  const dlon = scale[0], dlat = scale[1];
  let west = tie[3] - tie[0] * dlon, north = tie[4] + tie[1] * dlat;
  if (rasterType !== 2) { west += dlon / 2; north -= dlat / 2; }  // PixelIsArea: samples sit at pixel centres
  const size = float ? 4 : 2, rowBytes = tw * size, h = float ? new Float32Array(cols * rows) : new Int16Array(cols * rows);
  const four = new DataView(new ArrayBuffer(4));
  for (let t = 0; t < across * down; t++) {
    if (offs[t] + counts[t] > bytes.length) throw truncated();
    let raw = bytes.subarray(offs[t], offs[t] + counts[t]);
    if (comp !== 1) raw = inflate(raw);
    if (raw.length < rowBytes * th) throw truncated();
    const ty = Math.floor(t / across), tx = t % across;
    for (let y = 0; y < th; y++) {
      const r = ty * th + y;
      if (r >= rows) break;
      const row = raw.slice(y * rowBytes, (y + 1) * rowBytes), rv = new DataView(row.buffer);
      if (pred === 3) for (let j = 1; j < row.length; j++) row[j] = (row[j] + row[j - 1]) & 255;
      let prev = 0;
      for (let x = 0; x < tw; x++) {
        const c = tx * tw + x;
        if (c >= cols) break;
        let v;
        if (pred === 3) { for (let k = 0; k < 4; k++) four.setUint8(k, row[k * tw + x]); v = four.getFloat32(0, false); }
        else if (float) v = rv.getFloat32(x * 4, le);
        else { v = rv.getInt16(x * 2, le); if (pred === 2) { v = ((prev + v) << 16) >> 16; prev = v; } }
        h[r * cols + c] = v;
      }
    }
  }
  const nd = tags[42113] ? parseFloat(tags[42113]) : null, nodata = Number.isFinite(nd) ? (float ? Math.fround(nd) : nd) : null;
  checkHeights(h, nodata);
  return makeGrid({ north, west, dlat, dlon, cols, rows, h, nodata });
}

function readHgt(bytes, fileName) {
  const m = /([NS])(\d{2})([EW])(\d{3})[^/\\]*$/i.exec(fileName || '');
  const n = bytes.length === 1201 * 1201 * 2 ? 1201 : bytes.length === 3601 * 3601 * 2 ? 3601 : 0;
  if (!m || !n) throw fileError('Not an SRTM .hgt file: the name must say the cell (like N49E024.hgt) and the size must be 1201 or 3601 samples square.',
    'Это не файл SRTM .hgt: в имени должна быть клетка (например N49E024.hgt), а размер — 1201 или 3601 точка по стороне.',
    'Це не файл SRTM .hgt: у назві має бути клітинка (наприклад N49E024.hgt), а розмір — 1201 або 3601 точка по кожній стороні.');
  const south = (m[1].toUpperCase() === 'N' ? 1 : -1) * +m[2], west = (m[3].toUpperCase() === 'E' ? 1 : -1) * +m[4];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), h = new Int16Array(n * n);
  for (let i = 0; i < n * n; i++) h[i] = dv.getInt16(2 * i, false);
  checkHeights(h, -32768);
  return makeGrid({ north: south + 1, west, dlat: 1 / (n - 1), dlon: 1 / (n - 1), cols: n, rows: n, h, nodata: -32768 });
}

function readTerrainFile(fileName, bytes) {
  const head = String.fromCharCode(...bytes.subarray(0, 4));
  if (head === 'RHT1') return readTerrainBin(bytes);
  if (head === 'II*\0' || head === 'MM\0*') return readGeoTiff(bytes);
  if (/\.hgt$/i.test(fileName)) return readHgt(bytes, fileName);
  throw fileError('Unsupported file. Use a Copernicus .tif tile or an SRTM .hgt file.',
    'Этот файл не подходит. Нужен тайл Copernicus .tif или файл SRTM .hgt.',
    'Цей файл не підходить. Потрібен тайл Copernicus .tif або файл SRTM .hgt.');
}

// All the cells a profile can read: loaded grids, plus open-sea cells that count as 0 m (built-in ones,
// and cells the user marks as open sea when Copernicus has no tile for them).
function makeTerrainSet(seaCells) {
  const grids = new Map(), userSea = new Set();
  const sea = cell => seaCells.has(cell) || userSea.has(cell);
  return {
    add(grid) { grids.set(grid.cell, grid); },
    addSea(cell) { userSea.add(cell); },
    has: cell => grids.has(cell) || sea(cell),
    height(lat, lon) {
      const c = cellName(lat, lon), g = grids.get(c);
      if (!g) return sea(c) ? 0 : null;
      // Past the last row or column: the first row or column of the cell to the south, east or south-east.
      return g.height(lat, lon, (la, lo, s, e) => {
        const n = cellName(g.south + (s ? -0.5 : 0.5), g.west + (e ? 1.5 : 0.5)), g2 = grids.get(n);
        if (!g2) return sea(n) ? 0 : null;
        return g2.height(Math.min(Math.max(la, g2.south), g2.south + 1), Math.min(Math.max(lo, g2.west), g2.west + 1));
      });
    },
  };
}
