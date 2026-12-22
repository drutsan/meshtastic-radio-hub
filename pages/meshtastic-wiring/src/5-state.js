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
// buildFlags: what the build lacks for this module (the DIO2 switch, the M33S cap, TCXO_OPTIONAL for an SX1268); pioCommand adds them to the upload command.
const buildFlags = (buildId, moduleId) => moduleId ? [BUILDS[buildId].dio2Flag && DIO2_FLAG, needsM33Flag(buildId, moduleId) && M33S_FLAG, needsTcxoFlag(buildId, moduleId) && TCXO_FLAG].filter(Boolean) : [];
const pioCommand = (buildId, moduleId) => { const f = buildFlags(buildId, moduleId); return `${f.length ? `PLATFORMIO_BUILD_FLAGS="${f.join(' ')}" ` : ''}pio run -e ${BUILDS[buildId].env} -t upload`; };
function firmwareLine(buildId, moduleId) {
  const b = BUILDS[buildId];
  if (b.pi) return L(`meshtasticd config: ${b.pi}`, `Конфиг meshtasticd: ${b.pi}`, `Конфіг meshtasticd: ${b.pi}`);
  const e = ENVS[b.env];
  if (e.flasher && !buildFlags(buildId, moduleId).length) return L(`Web flasher: ${e.display || b.env}`, `Веб-флешер: ${e.display || b.env}`, `Вебфлешер: ${e.display || b.env}`);
  return L(`Build with PlatformIO: ${pioCommand(buildId, moduleId)}`, `Сборка в PlatformIO: ${pioCommand(buildId, moduleId)}`, `Збірка в PlatformIO: ${pioCommand(buildId, moduleId)}`);
}

function piConfigText(b, mod) {
  let txt = PICONF[b.pi].text;
  const edits = [];
  if (mod.chip !== 'SX1262') { txt = txt.replace(/Module:\s*sx1262/, `Module: ${mod.chip.toLowerCase()}`); edits.push('module'); }
  if (mod.max8 && !/^\s*SX126X_MAX_POWER:/m.test(txt)) {
    txt = /#\s*SX126X_MAX_POWER:\s*8/.test(txt) ? txt.replace(/#\s*(SX126X_MAX_POWER:\s*8)/, '$1') : txt.replace(/(\n(\s+)Module:[^\n]*)/, `$1\n$2SX126X_MAX_POWER: 8`);
    edits.push('power');
  }
  return { txt, edited: edits.length > 0 };
}
// The shell steps for a Pi build: copy the config, edit it when the module needs that, and only then restart.
function piSteps(buildId, moduleId) {
  const b = BUILDS[buildId], { txt, edited } = piConfigText(b, MODULES[moduleId]);
  const restart = 'sudo systemctl restart meshtasticd';
  const copy = `sudo raspi-config nonint do_spi 0\nsudo cp /etc/meshtasticd/available.d/${b.pi} /etc/meshtasticd/config.d/`;
  if (!edited) return { edited, txt, copy: `${copy}\n${restart}` };
  return { edited, txt, copy, edit: `sudo nano /etc/meshtasticd/config.d/${b.pi}`, lora: txt.slice(txt.search(/(^|\n)Lora:/)).trim(), restart };
}

const wireLine = w => w.kind === 'jumper'
  ? `${T(L('On the module', 'На модуле', 'На модулі'))}: ${w.from} ↔ ${w.to}`
  : `${w.sig}: ${T(w.from)} → ${w.to}${w.pad ? ` (${T(L('pad', 'вывод', 'вивід'))} ${w.pad})` : ''}${w.optional ? ` — ${T(L('optional', 'не обязательно', 'не обов’язково'))}` : ''}`;

function wireText(buildId, moduleId, extras) {
  const b = BUILDS[buildId], mod = MODULES[moduleId];
  const mark = { bad: '[!!]', warn: '[!]', info: '[i]' };
  return [
    `Meshtastic · ${T(b.name).split(' + ')[0]} + ${mod.name}`,
    T(firmwareLine(buildId, moduleId)),
    '',
    ...wires(buildId, moduleId, extras).map((w, i) => `${i + 1}. ${wireLine(w)}`),
    '',
    ...[...checks(buildId, moduleId, extras), ...(MCUS[b.mcu].notes || []).map(n => ({ level: 'info', text: n }))].map(c => `${mark[c.level]} ${T(c.text)}`),
  ].join('\n');
}
