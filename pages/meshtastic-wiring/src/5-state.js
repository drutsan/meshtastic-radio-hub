// ---- state in the URL hash, and the plain-text wire list ----
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

// '#b=<build>&m=<module>&x=<extra,extra>' -> {b, m, x:Set}. Anything unknown falls back to a default.
function parseHash(h) {
  const q = {};
  for (const part of String(h || '').replace(/^#/, '').split('&')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    try { q[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1)); } catch (e) { /* garbled: ignore */ }
  }
  const b = own(BUILDS, q.b) ? q.b : DEFAULT_BUILD;
  const mods = BUILDS[b].modules;
  const m = mods.includes(q.m) ? q.m : mods[0];
  const avail = availableExtras(b);
  return { b, m, x: new Set((q.x || '').split(',').filter(id => avail.includes(id))) };
}
const toHash = s => `#b=${s.b}&m=${s.m}${s.x.size ? '&x=' + [...s.x].join(',') : ''}`;

// One line on how to get the firmware for a build.
function firmwareLine(buildId) {
  const b = BUILDS[buildId];
  if (b.pi) return L(`meshtasticd config: ${b.pi}`, `Конфиг meshtasticd: ${b.pi}`);
  const e = ENVS[b.env];
  if (e.flasher) return L(`Web flasher: ${e.display || b.env}`, `Веб-флешер: ${e.display || b.env}`);
  return L(`Build with PlatformIO: pio run -e ${b.env} -t upload`, `Сборка в PlatformIO: pio run -e ${b.env} -t upload`);
}

const wireLine = w => w.kind === 'jumper'
  ? `${T(L('On the module', 'На модуле'))}: ${w.from} ↔ ${w.to}`
  : `${w.sig}: ${T(w.from)} → ${w.to}${w.pad ? ` (${T(L('pad', 'вывод'))} ${w.pad})` : ''}${w.optional ? ` — ${T(L('optional', 'не обязательно'))}` : ''}`;

function wireText(buildId, moduleId, extras) {
  const b = BUILDS[buildId], mod = MODULES[moduleId];
  const mark = { bad: '[!!]', warn: '[!]', info: '[i]' };
  return [
    `Meshtastic · ${T(b.name)} + ${mod.name}`,
    T(firmwareLine(buildId)),
    '',
    ...wires(buildId, moduleId, extras).map((w, i) => `${i + 1}. ${wireLine(w)}`),
    '',
    ...checks(buildId, moduleId, extras).map(c => `${mark[c.level]} ${T(c.text)}`),
  ].join('\n');
}
