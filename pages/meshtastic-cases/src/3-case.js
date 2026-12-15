// The generated case: an open box printed floor down, and a lid printed plate down whose lip pushes
// into the box. x runs along the board from the USB end, y across it, z up; all in mm.
const SLOT = { hw: 6.5, hh: 3.5 };     // USB-C slot 13 × 7 mm: room for the moulding of a cable's plug
const SMA = { r: 3.25, z: 6.5, room: 12, nut: 8 / Math.sqrt(3) }; // Ø6.5 mm for an SMA jack; its 8 mm nut, corner to centre
const DIV = 1.6;                       // the wall between board and battery
const LIP = { t: 1.6, h: 3 };          // the lid's lip: wall thickness and height

// p: l, w, h (board), bat (null or l, w, h), cl (play around parts), wall, floor, tape (foam tape under the
// parts), top (room above parts),
// usb { on, off (across, from the board's middle), z (centre above the floor) }, sma, win (null or x, y, w, h
// from the board's USB end and lower edge), fit (play per side between lip and walls).
function caseModel(p) {
  const errors = [];
  const bat = p.bat, F = p.floor, W = p.wall;
  const boardW = p.w + 2 * p.cl;
  const inner = {
    l: Math.max(p.l, bat ? bat.l : 0) + 2 * p.cl + (p.sma ? SMA.room : 0),
    w: boardW + (bat ? DIV + bat.w + 2 * p.cl : 0),
    h: (p.tape || 0) + Math.max(p.h, bat ? bat.h : 0) + p.top,
  };
  // An SMA jack's nut sits against the far wall, under the lip: grow a low box until it fits.
  if (p.sma) inner.h = Math.max(inner.h, Math.ceil((SMA.z + SMA.nut + 0.5) * 10) / 10);
  const H = F + inner.h + LIP.h;
  const outer = { l: inner.l + 2 * W, w: inner.w + 2 * W, h: H };
  const mid = W + p.cl + p.w / 2;
  const at = { lip: { l: inner.l - 2 * p.fit, w: inner.w - 2 * p.fit, z0: F + inner.h } };

  // Holes in an end wall: the panel runs across the box (u = y − W) and up from the floor (v = z − F).
  const wallHole = (name, hole, u, v, hw, hh) => {
    const m = 0.5;
    if (v - hh - m < 0) errors.push(L(`The ${name.en} runs into the floor: raise it.`, `${name.ru} упирается в дно: сместите выше.`, `${name.uk} впирається в дно: підніміть його.`));
    else if (v + hh + m > inner.h) errors.push(L(`The ${name.en} runs up into the lid’s lip (${fmt(inner.h, 1)} mm above the floor): lower it or add room above the board.`, `${name.ru} заходит под ободок крышки (${fmt(inner.h, 1)} мм над дном): сместите ниже или добавьте место над платой.`, `${name.uk} заходить під обідок кришки (${fmt(inner.h, 1)} мм над дном): опустіть його або додайте місце над платою.`));
    else if (u - hw - m < 0 || u + hw + m > inner.w) errors.push(L(`The ${name.en} runs into a side wall: move it across.`, `${name.ru} упирается в боковую стенку: сместите поперёк.`, `${name.uk} впирається в бічну стінку: зсуньте його впоперек.`));
    else return [hole(u, v, m)];
    return [];
  };
  const usbName = L('USB slot', 'Прорезь под USB', 'Проріз під USB'), smaName = L('SMA hole', 'Отверстие под SMA', 'Отвір під SMA');
  let usbHoles = [], smaHoles = [];
  if (p.usb && p.usb.on) {
    at.usb = { y: mid + p.usb.off, z: F + p.usb.z };
    usbHoles = wallHole(usbName, (u, v, m) => holeRound(u, v, SLOT.hw, SLOT.hh, SLOT.hh, m), at.usb.y - W, p.usb.z, SLOT.hw, SLOT.hh);
  }
  if (p.sma) {
    at.sma = { y: mid, z: F + SMA.z };
    smaHoles = wallHole(smaName, (u, v, m) => holeCircle(u, v, SMA.r, m), mid - W, SMA.z, SMA.r, SMA.r);
  }
  // The screen window, in the lid as printed: upside down, so across is mirrored.
  let winHoles = [];
  if (p.win) {
    const x = W + p.cl + p.win.x + p.win.w / 2, y = W + p.cl + p.win.y + p.win.h / 2;
    at.win = { x, y: outer.w - y };
    const lo = W + p.fit + LIP.t, m = 0.5;
    if (p.win.x + p.win.w > p.l || p.win.y + p.win.h > p.w) errors.push(L('The window reaches past the board: check its position and size.', 'Окно выходит за плату: проверьте его положение и размер.', 'Вікно виходить за плату: перевірте його положення й розмір.'));
    else if (x - p.win.w / 2 - m < lo || x + p.win.w / 2 + m > outer.l - lo || at.win.y - p.win.h / 2 - m < lo || at.win.y + p.win.h / 2 + m > outer.w - lo)
      errors.push(L(`The window reaches under the lid’s lip, which runs ${fmt(lo, 1)} mm in from the edge: make it smaller.`, `Окно заходит под ободок крышки, а он идёт в ${fmt(lo, 1)} мм от края: уменьшите окно.`, `Вікно заходить під обідок кришки, а він іде за ${fmt(lo, 1)} мм від краю: зменшіть вікно.`));
    else winHoles = [holeRound(x, at.win.y, p.win.w / 2, p.win.h / 2, 1, m)];
  }
  const divH = Math.min(6, inner.h - 2);
  if (bat && divH < 1) errors.push(L('There is too little room inside for the divider between the board and the battery: add room above the parts.', 'Внутри слишком мало места для перегородки между платой и аккумулятором: добавьте место над деталями.', 'Усередині замало місця для перегородки між платою й акумулятором: додайте місце над деталями.'));
  if (errors.length) return { errors, inner, outer, at, base: [], lid: [] };

  const base = [
    box(0, 0, 0, outer.l, outer.w, F),
    box(0, 0, F, outer.l, W, H),
    box(0, outer.w - W, F, outer.l, outer.w, H),
    slab(inner.w, H - F, W, usbHoles, (u, v, w) => [w, W + u, F + v]),
    slab(inner.w, H - F, W, smaHoles, (u, v, w) => [outer.l - W + w, W + u, F + v]),
  ];
  if (bat) {
    const y0 = W + boardW;
    at.divider = { y0, y1: y0 + DIV, h: divH };
    base.push(box(W, y0, F, outer.l - W, y0 + DIV, F + divH));
  }
  const lip = at.lip, ring = [lip.l / 2, lip.w / 2];
  const lid = [
    slab(outer.l, outer.w, F, winHoles),
    slab(lip.l, lip.w, LIP.h, [holeRound(ring[0], ring[1], ring[0] - LIP.t, ring[1] - LIP.t, 0, LIP.t)], (u, v, w) => [W + p.fit + u, W + p.fit + v, F + w]),
  ];
  return { errors, inner, outer, at, base, lid, lidH: F + LIP.h };
}
