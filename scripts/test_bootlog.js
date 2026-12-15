// Headless tests for the boot log doctor (pages/meshtastic-boot-log-doctor/app.js). Run: sh scripts/test_bootlog.sh (JavaScriptCore).
// The test logs are built from the firmware's own format strings; each block names the file it was taken from.
// Line layout (src/RedirectablePrint.cpp, v2.7.26 and develop): level ("INFO " etc., DebugConfiguration.h), a space,
// "| ??:??:?? <uptime> " before the clock is set, then the message. With colour on, the level and the message are
// wrapped in "\u001b[3Xm" ... "\u001b[0m", and the reset after a message lands at the start of the next line.
var MutationObserver = class { observe() {} };
const BODY = readFile('pages/meshtastic-boot-log-doctor/body.html');
const IL = [...BODY.matchAll(/<(\w+)\b([^>]*)>/g)].filter(m => /\sdata-il="/.test(m[2])).map(m => {
  const attr = k => (m[2].match(new RegExp('\\s' + k + '="([^"]*)"')) || [])[1];
  const set = {};
  return { id: attr('id'), dataset: { il: attr('data-il') }, set, setAttribute(k, v) { set[k] = v; } };
});
var document = { documentElement: {}, querySelector: s => RH.$(s), querySelectorAll: s => (s === '[data-il]' ? IL : []) };
let langHook = null;
RH.onLang = f => { langHook = f; };
RH.$('#q').value = ''; // the code search box starts empty
// RH.fmt as in shell/hub.js: the decimal comma in ru and uk.
const LOCALE = { en: 'en-US', uk: 'uk-UA', ru: 'ru-RU' };
RH.fmt = (n, d = 0) => (typeof n === 'number' && isFinite(n)) ? n.toLocaleString(LOCALE[RH.lang], { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
// #samples as a small DOM: setting innerHTML replaces its buttons with new ones, insertAdjacentHTML adds to them.
const SAMPLE_BOX = (() => {
  let kids = [];
  const make = html => [...html.matchAll(/<button\b([^>]*)>([^<]*)<\/button>/g)].map(m => {
    const attrs = {};
    for (const a of m[1].matchAll(/([\w-]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    return { dataset: { s: attrs['data-s'] }, attrs, textContent: m[2], setAttribute(k, v) { this.attrs[k] = String(v); } };
  });
  return {
    set innerHTML(h) { kids = make(h); }, get innerHTML() { return ''; },
    insertAdjacentHTML(where, h) { kids.push(...make(h)); },
    querySelectorAll: sel => (/^button/.test(sel) ? kids.slice() : []),
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    addEventListener(type, fn) { (LISTENERS['#samples ' + type] ||= []).push(fn); },
    get buttons() { return kids; },
  };
})();
ELEMENTS.set('#samples', SAMPLE_BOX);
load('pages/meshtastic-boot-log-doctor/app.js');

let fails = 0;
function t(name, fn) {
  try { fn(); print('ok   ' + name); } catch (e) { fails++; print('FAIL ' + name + ': ' + e.message); }
}
function eq(a, b) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(A + ' != ' + B); }
function ok(v, msg) { if (!v) throw new Error(msg || 'expected true'); }
const D = text => { const P = parse(text); return { P, F: diagnose(P) }; };
const list = F => F.map(f => f.sev + ': ' + f.title.en).join(' | ');
const find = (F, re) => F.find(f => re.test(f.title.en));
const probes = P => P.at.map(a => (a.name || a.fam) + ' ' + (a.code != null ? a.code : a.done ? 'ok' : 'failed'));
const log = (...lines) => lines.join('\n');
const setLang = l => { RH.lang = l; langHook(); };

// ---- 2.8.3 / develop (the files are identical at v2.8.3.65961e2 and develop) ----
// src/mesh/SX126xInterface.cpp:171 "SX126x init result %d"; :175-177 "Frequency set to %f", "Bandwidth set to %f",
// "Power output set to %d"; :263 "SX126x re-init failed %s%d" with radioLibErr = "RadioLib err=" (RadioLibInterface.h);
// :361-366 "SX126x rejected modem params, chip state lost? Full re-init", "SX126x unrecoverable %s%d, radio down until reboot",
// "SX126x recovered after re-init". src/mesh/RadioInterface.cpp initLoRa(): "No SX1262 radio", "SX1262 init success",
// "No SX1268 radio", "No STM32WL radio". src/mesh/NodeDB.cpp: "NOTE! Record critical error %d at %s:%lu".
// src/main.cpp:369 "S:B:%d,%s,%s,%s"; src/sleep.cpp:176 "Booted, wake cause %d (boot count %d), reset_reason=%s".
const SX1268_28 = log(
  'INFO  | ??:??:?? 0 SX126x init result -2',
  'WARN  | ??:??:?? 0 No SX1262 radio',
  'INFO  | ??:??:?? 0 SX126x init result -707',
  'WARN  | ??:??:?? 0 No SX1268 radio',
  'ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1246');

// ---- 1. colour codes that lost their ESC ----
// As pasted on GitHub (issue #11513): "^[[0m^[[32mINFO  ^[[0m| 08:21:48 134 [Screen] ^[[32mTurn on screen".
const colour = esc => SX1268_28.split('\n').map(l => {
  const m = l.match(/^(\w+ +)\| (\S+ \S+) (.*)$/), c = { INFO: 32, WARN: 33, ERROR: 31 }[m[1].trim()];
  return `${esc}[0m${esc}[${c}m${m[1]}${esc}[0m| ${m[2]} ${esc}[${c}m${m[3]}`;
}).join('\n');
for (const [name, esc] of [['ESC', '\x1b'], ['caret ^[', '^['], ['symbol ␛', '␛'], ['bare', '']]) {
  t('colour codes with ' + name + ' are stripped', () => {
    const { P, F } = D(colour(esc));
    eq(probes(P), ['SX1262 -2', 'SX1268 -707']);
    ok(find(F, /SX1268 was started without its TCXO/), list(F));
  });
}
t('stripping colour codes keeps thread tags such as [mqtt]', () => {
  eq(parse('^[[0m^[[32mINFO  ^[[0m| 08:21:57 143 [mqtt] ^[[32mSubscribe to msh/EU_433/2/e/LongFast/+').lines[0],
    'INFO  | 08:21:57 143 [mqtt] Subscribe to msh/EU_433/2/e/LongFast/+');
  eq(parse('[0;32m[    65][I][esp32-hal-i2c-ng.c:112] i2cInit(): Initializing I2C Master[0m').lines[0],
    '[    65][I][esp32-hal-i2c-ng.c:112] i2cInit(): Initializing I2C Master');
});

// ---- 2. a second boot is not a fault by itself ----
// ESP32-S3 ROM banners, as in the page's own samples and issue #11513: "rst:0x1 (POWERON),boot:0x8 (SPI_FAST_FLASH_BOOT)",
// "rst:0xc (RTC_SW_CPU_RST),boot:0x8 (SPI_FAST_FLASH_BOOT)" (esp_restart), "rst:0xf (BROWN_OUT_RST)", "rst:0x7 (TG0WDT_SYS_RST)".
// sleep.cpp:149-176 maps TG0WDT_SYS_RESET to "taskWatchdog". src/modules/AdminModule.cpp:1858 (develop, :1358 in v2.7.26)
// "Reboot in %d seconds"; src/Power.cpp:1046 "Rebooting". ESP-IDF panic handler: "Guru Meditation Error: Core %d panic'ed (%s).",
// "Backtrace:", "Rebooting...".
const boot = (rst, why) => [
  ...(rst ? ['ESP-ROM:esp32s3-20210327', `rst:${rst},boot:0x8 (SPI_FAST_FLASH_BOOT)`] : []),
  ...(why ? [`INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=${why}`] : []),
  'INFO  | ??:??:?? 0 S:B:43,2.8.3.65961e2,heltec-v3,meshtastic/firmware',
  'INFO  | ??:??:?? 0 SX126x init result 0',
  'INFO  | ??:??:?? 0 SX1262 init success'];
const SAVE = ['INFO  | ??:??:?? 31 Save /prefs/config.proto', 'INFO  | ??:??:?? 31 Reboot in 5 seconds', 'INFO  | ??:??:?? 36 Rebooting'];
const PANIC = ["Guru Meditation Error: Core  1 panic'ed (LoadProhibited). Exception was unhandled.",
  'Backtrace: 0x42023f1d:0x3fcebd40 0x4201a0c2:0x3fcebd60', 'Rebooting...'];
const faults = F => F.filter(f => f.sev === 'fault');
const bootF = F => find(F, /started|twice/);

t('a reboot after saving settings is not a fault', () => {
  const { F } = D(log(...boot('0x1 (POWERON)', 'reset'), ...SAVE, ...boot('0xc (RTC_SW_CPU_RST)', 'reset')));
  ok(faults(F).length === 0, list(F));
  ok(!bootF(F) || bootF(F).sev === 'ok', list(F));
});
t('a reset button press or the power-on after flashing is not a fault', () => {
  const { F } = D(log(...boot('0x1 (POWERON)', 'reset'), ...boot('0x1 (POWERON)', 'reset')));
  ok(faults(F).length === 0, list(F));
});
t('a second boot on nRF52 or RP2040 (S:B: only) is not a fault', () => {
  const nrf = 'INFO  | ??:??:?? 0 S:B:9,2.7.26.54e0d8d,rak4631,meshtastic/firmware';
  const { P, F } = D(log(nrf, 'INFO  | ??:??:?? 0 SX126x init result 0', 'INFO  | ??:??:?? 0 SX1262 init success', nrf));
  eq(P.starts.length, 2);
  ok(faults(F).length === 0, list(F));
});
t('firmware 2.5 and 2.6 print S:B:%d,%s, and the version is still read', () => {
  // src/main.cpp:327 in v2.5.23 and v2.6.9: LOG_INFO("S:B:%d,%s", HW_VENDOR, optstr(APP_VERSION))
  const { P } = D('INFO  | ??:??:?? 0 S:B:43,2.6.9.f223b8a');
  eq([P.fx.fw, P.fx.env, P.starts.length], ['2.6.9.f223b8a', undefined, 1]);
});
t('a log with old Mac line ends (CR only) is split into lines', () => {
  const { P } = D('INFO  | ??:??:?? 0 S:B:43,2.8.3.65961e2,heltec-v3,meshtastic/firmware\rINFO  | ??:??:?? 0 SX126x init result 0\rINFO  | ??:??:?? 0 SX1262 init success');
  eq(P.lines.length, 3); eq(P.fx.env, 'heltec-v3');
});
t('three boots are a fault, on nRF52 and RP2040 too', () => {
  const pico = 'INFO  | ??:??:?? 0 S:B:47,2.7.26.54e0d8d,pico,meshtastic/firmware';
  const { F } = D(log(pico, pico, pico));
  const f = bootF(F); ok(f && f.sev === 'fault' && /3 times/.test(f.title.en), list(F));
  ok(!/seen: \./.test(f.means.en), f.means.en);
  ok(bootF(D(log(...boot('0x1 (POWERON)', 'reset'), ...boot('0x1 (POWERON)', 'reset'), ...boot('0x1 (POWERON)', 'reset'))).F).sev === 'fault');
});
t('a watchdog reset is a fault', () => {
  const { F } = D(log(...boot('0x1 (POWERON)', 'reset'), ...boot('0x7 (TG0WDT_SYS_RST)', 'taskWatchdog')));
  const f = bootF(F); ok(f && f.sev === 'fault', list(F)); ok(/taskWatchdog/.test(f.means.en));
  ok(bootF(D(log(...boot('0x1 (POWERON)', null), ...boot('0x7 (TG0WDT_SYS_RST)', null))).F).sev === 'fault');
});
t('a panic reset is a fault', () => {
  const { F } = D(log(...boot('0x1 (POWERON)', 'reset'), ...PANIC, ...boot('0xc (RTC_SW_CPU_RST)', 'reset')));
  ok(find(F, /crashed/), list(F));
  const f = bootF(F); ok(f && f.sev === 'fault', list(F));
});
t('a brownout reset is a fault', () => {
  const { F } = D(log(...boot('0x1 (POWERON)', 'reset'), ...boot('0xf (BROWN_OUT_RST)', 'brownout')));
  ok(find(F, /low supply voltage/).sev === 'fault', list(F));
});
t('the brownout sample still reports a brownout loop', () => {
  loadSample('brown');
  ok(/low supply voltage/.test(String(RH.$('#verdict').textContent)), String(RH.$('#verdict').textContent));
  ok(/started 3 times/.test(String(RH.$('#findings').innerHTML)));
  // The facts come from the last start that probed the radio: it logs its frequency too.
  ok(/869\.525 MHz/.test(String(RH.$('#facts').innerHTML)), String(RH.$('#facts').innerHTML));
});

// ---- 3. "re-init failed" at boot belongs to the probe ----
t('re-init failed after init result 0 is the probe result, not a radio that went down', () => {
  const { P, F } = D(log(
    'INFO  | ??:??:?? 0 Start meshradio init',
    'INFO  | ??:??:?? 0 SX126x init result 0',
    'INFO  | ??:??:?? 0 Frequency set to 869.525000',
    'INFO  | ??:??:?? 0 Bandwidth set to 250.000000',
    'INFO  | ??:??:?? 0 Power output set to 22',
    'ERROR | ??:??:?? 0 SX126x re-init failed RadioLib err=-706',
    'WARN  | ??:??:?? 0 No SX1262 radio',
    'INFO  | ??:??:?? 0 SX126x init result -2',
    'WARN  | ??:??:?? 0 No SX1268 radio',
    'ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1246'));
  eq(probes(P), ['SX1262 -706', 'SX1268 -2']);
  ok(!find(F, /went down/), list(F));
  const f = find(F, /did not understand the SPI commands/); ok(f && f.sev === 'fault', list(F));
  ok(f.ev.includes(5), JSON.stringify(f.ev));
});
t('re-init failed after a failed begin keeps the begin code', () => {
  // develop src/mesh/RF95Interface.cpp:209 "RF95 init result %d", :221 "RF95 re-init failed %s%d", RadioInterface.cpp "No RF95 radio"
  const { P, F } = D(log(
    'INFO  | ??:??:?? 0 RF95 init result -13',
    'INFO  | ??:??:?? 0 Frequency set to 869.525000',
    'ERROR | ??:??:?? 0 RF95 re-init failed RadioLib err=-13',
    'WARN  | ??:??:?? 0 No RF95 radio'));
  eq(probes(P), ['RF95 -13']);
  ok(!find(F, /went down/), list(F));
});
t('a failed recovery after start-up is "went down", not another probe', () => {
  const { P, F } = D(log(...boot(null, 'reset'),
    'ERROR | 12:00:00 100 NOTE! Record critical error 7 at src/mesh/SX126xInterface.cpp:360',
    'ERROR | 12:00:00 100 SX126x rejected modem params, chip state lost? Full re-init',
    'INFO  | 12:00:00 100 SX126x init result 0',
    'ERROR | 12:00:00 100 SX126x re-init failed RadioLib err=-706',
    'ERROR | 12:00:00 100 SX126x unrecoverable RadioLib err=-707, radio down until reboot'));
  eq(probes(P), ['SX1262 0']); ok(P.at[0].done, 'the start-up probe stays a success');
  const f = find(F, /went down/); ok(f && f.sev === 'fault', list(F));
  ok(!find(F, /SPI commands|returned/), list(F));
});
t('a recovery that works adds no probe and no fault', () => {
  const { P, F } = D(log(...boot(null, 'reset'),
    'ERROR | 12:00:00 100 SX126x rejected modem params, chip state lost? Full re-init',
    'INFO  | 12:00:00 100 SX126x init result 0',
    'INFO  | 12:00:00 100 SX126x recovered after re-init'));
  eq(probes(P), ['SX1262 0']); ok(P.at[0].done, 'the start-up probe stays a success');
  ok(!find(F, /went down/), list(F));
});

// ---- 4. the -707 advice ----
t('-707 puts the TCXO module without voltage first, and says why', () => {
  const { F } = D(log('INFO  | ??:??:?? 0 SX126x init result -707', 'WARN  | ??:??:?? 0 No SX1262 radio'));
  const f = find(F, /oscillator/); ok(f, list(F));
  ok(/RadioLib 7\.5/.test(f.means.en) && /2\.7\.18/.test(f.means.en), f.means.en);
  ok(/TCXO that got no voltage or the wrong one/.test(f.means.en), f.means.en);
  ok(!/must leave it undefined/.test(f.todo[0].en), f.todo[0].en);
  renderRef();
  ok(/RadioLib 7\.5/.test(String(RH.$('#rl').innerHTML)), 'reference table');
});

// ---- 5. STM32WL, and no probe lines at all ----
t('STM32WLx init result is a probe (RAK3172, issue #8569)', () => {
  // v2.7.26 and develop src/mesh/STM32WLE5JCInterface.cpp: "STM32WLx init result %d"; RadioInterface.cpp "No STM32WL radio"
  const { P, F } = D(log(
    'INFO  | ??:??:?? 0 STM32WLx init result -707',
    'INFO  | ??:??:?? 0 Frequency set to 869.525000',
    'INFO  | ??:??:?? 0 Bandwidth set to 250.000000',
    'INFO  | ??:??:?? 0 Power output set to 22',
    'WARN  | ??:??:?? 0 No STM32WL radio',
    'ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1036'));
  eq(probes(P), ['STM32WL -707']);
  const f = find(F, /oscillator/); ok(f && f.sev === 'fault', list(F));
});
t('critical error 3 without probe lines says the capture started too late', () => {
  const { F } = D(log('ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1246'));
  ok(find(F, /No radio start-up lines/), list(F));
  ok(!/findings above/.test(find(F, /Critical error 3/).means.en), find(F, /Critical error 3/).means.en);
});
t('other findings do not hide the missing probe lines', () => {
  const { F } = D(log('rst:0xf (BROWN_OUT_RST),boot:0x8 (SPI_FAST_FLASH_BOOT)'));
  ok(find(F, /low supply voltage/) && find(F, /No radio start-up lines/), list(F));
});

// ---- 6. the 2.7.x oscillator lines ----
// v2.7.26 src/mesh/SX126xInterface.cpp:80-82: "SX126X_DIO3_TCXO_VOLTAGE not defined, not using DIO3 as TCXO reference voltage",
// "SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at %f V"; :103 "SX126x init result %d";
// RadioInterface.cpp "No SX1262 radio", "No SX1268 radio", "SX1262 init success"; main.cpp:1036 records NO_RADIO.
const SX1268_27 = log(
  'DEBUG | ??:??:?? 1 SX126xInterface(cs=10, irq=4, rst=5, busy=6)',
  'DEBUG | ??:??:?? 1 SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at 1.800000 V',
  'INFO  | ??:??:?? 1 SX126x init result -2',
  'WARN  | ??:??:?? 1 No SX1262 radio',
  'DEBUG | ??:??:?? 1 SX126xInterface(cs=10, irq=4, rst=5, busy=6)',
  'DEBUG | ??:??:?? 1 SX126X_DIO3_TCXO_VOLTAGE not defined, not using DIO3 as TCXO reference voltage',
  'INFO  | ??:??:?? 1 SX126x init result -707',
  'WARN  | ??:??:?? 1 No SX1268 radio',
  'ERROR | ??:??:?? 1 NOTE! Record critical error 3 at src/main.cpp:1036');
t('2.7.x DIO3 lines give each probe its oscillator', () => {
  const { P, F } = D(SX1268_27);
  eq(P.at.map(a => a.osc), ['TCXO', 'XTAL']);
  const f = find(F, /SX1268 was started without its TCXO/); ok(f, list(F));
  ok(f.ev.includes(5), 'the "not defined" line is evidence');
  ok(/SX1262 probe set the TCXO voltage/.test(f.means.en), f.means.en);
});
t('an SX1268 probe that did use the TCXO is not issue #12657', () => {
  const { F } = D(SX1268_27.replace('SX126X_DIO3_TCXO_VOLTAGE not defined, not using DIO3 as TCXO reference voltage',
    'SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at 1.800000 V'));
  ok(!find(F, /SX1268 was started without its TCXO/), list(F));
  ok(find(F, /oscillator setting/), list(F));
});
t('a 2.7.x success line takes the oscillator too', () => {
  const { P } = D(log('DEBUG | ??:??:?? 1 SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at 1.800000 V',
    'INFO  | ??:??:?? 1 SX126x init result 0', 'INFO  | ??:??:?? 1 SX1262 init success'));
  eq(P.fx.radio, 'SX1262 · TCXO');
});

// ---- 7. serial monitor timestamps ----
// Arduino IDE "12:00:00.123 -> "; PlatformIO's time filter "%H:%M:%S.%f"[:-3] + " > " (platformio/device/monitor/filters/time.py).
t('timestamp prefixes do not hide the rst: and Backtrace: lines', () => {
  for (const pre of ['12:00:00.123 -> ', '12:00:00.123 > ']) {
    const { F } = D(log(pre + 'ESP-ROM:esp32s3-20210327', pre + 'rst:0xf (BROWN_OUT_RST),boot:0x8 (SPI_FAST_FLASH_BOOT)',
      pre + 'Backtrace: 0x42023f1d:0x3fcebd40 0x4201a0c2:0x3fcebd60'));
    ok(find(F, /low supply voltage/), pre + list(F));
    ok(find(F, /crashed/), pre + list(F));
  }
  eq(parse('12:00:00.123 -> INFO  | ??:??:?? 0 SX126x init result 0').lines[0], 'INFO  | ??:??:?? 0 SX126x init result 0');
});

// ---- 8. the 2.5.10-and-older wording ----
// v2.5.6 src/main.cpp:938, :986 "Failed to find SX1262 radio\n", "Failed to find SX1268 radio\n" (2.5.11 changed it to "No ... radio");
// :953 "Failed to find SX1262 radio with TCXO using DIO3 reference voltage at %f V\n"; src/mesh/NodeDB.cpp:1212
// "NOTE! Recording critical error %d at %s:%lu\n"; SX126xInterface.cpp:71-73 the DIO3 lines as in 2.7.x.
t('"Failed to find SX1262 radio" is the same failure as "No SX1262 radio"', () => {
  const { P, F } = D(log(
    'INFO  | ??:??:?? 0 SX126x init result -2',
    'WARN  | ??:??:?? 0 Failed to find SX1262 radio',
    'INFO  | ??:??:?? 0 SX126x init result -2',
    'WARN  | ??:??:?? 0 Failed to find SX1268 radio',
    'ERROR | ??:??:?? 0 NOTE! Recording critical error 3 at src/main.cpp:1122'));
  eq(P.at.map(a => a.name + ' ' + a.done), ['SX1262 false', 'SX1268 false']);
  ok(find(F, /Nothing on the SPI bus/), list(F));
  eq(D('WARN  | ??:??:?? 0 Failed to find SX1262 radio with TCXO using DIO3 reference voltage at 1.800000 V').P.at.map(a => a.name + ' ' + a.osc), ['SX1262 TCXO']);
});
t('2.5.10 and older applied the TCXO on the SX1268 path: no issue #12657 there', () => {
  const { F } = D(log(
    'INFO  | ??:??:?? 0 SX126x init result -2',
    'WARN  | ??:??:?? 0 Failed to find SX1262 radio',
    'INFO  | ??:??:?? 0 SX126x init result -707',
    'WARN  | ??:??:?? 0 Failed to find SX1268 radio'));
  ok(!find(F, /SX1268 was started without its TCXO/), list(F));
  ok(find(F, /oscillator setting/), list(F));
});

// ---- the shipped samples keep their verdicts ----
t('samples', () => {
  const v = id => (loadSample(id), String(RH.$('#verdict').textContent));
  ok(/SX1268 was started without its TCXO/.test(v('tcxo')), v('tcxo'));
  ok(/Nothing on the SPI bus/.test(v('wiring')), v('wiring'));
  ok(/region is not set/.test(v('unset')), v('unset'));
});

// ---- the search field's name is translated ----
t('the code search field has a name in Ukrainian and Russian', () => {
  const q = IL.find(e => e.id === 'q'); ok(q, 'no data-il on #q');
  setLang('uk'); const uk = q.set['aria-label'];
  setLang('ru'); const ru = q.set['aria-label'];
  setLang('en'); const en = q.set['aria-label'];
  ok(uk && ru && en && uk !== en && ru !== en && uk !== ru, [en, ru, uk].join(' / '));
  ok(/[а-яіїєґ]/i.test(uk) && /[а-я]/i.test(ru), [ru, uk].join(' / '));
});

t('the SX1268 TCXO fix is the TCXO_OPTIONAL build flag, not the draft PR', () => {
  const f = find(D(SX1268_28).F, /SX1268 was started without its TCXO/);
  ok(f, 'finding');
  ok(/PLATFORMIO_BUILD_FLAGS="-D TCXO_OPTIONAL"/.test(f.todo[0].en), f.todo[0].en);
  for (const l of ['en', 'ru', 'uk']) ok(!/Use a build that includes|Используйте сборку с исправлением|Використайте збірку з виправленням/.test(f.todo.map(x => x[l]).join(' ')), l);
  ok(!f.links.some(([url, label]) => /Fix: PR/.test(label.en)), 'no link calls the draft PR the fix');
});

// ---- 9. the log box: paste and drop replace the example ----
const verdict = () => String(RH.$('#verdict').textContent);
const WIRING_V3 = log(
  'INFO  | ??:??:?? 0 S:B:43,2.7.26.54e0d8d,heltec-v3,meshtastic/firmware',
  'INFO  | ??:??:?? 0 Wanted region 3, using EU_868',
  'DEBUG | ??:??:?? 0 SPI.begin(SCK=9, MISO=11, MOSI=10, NSS=8)',
  'INFO  | ??:??:?? 0 SX126x init result -2',
  'WARN  | ??:??:?? 0 No SX1262 radio',
  'INFO  | ??:??:?? 0 SX126x init result -2',
  'WARN  | ??:??:?? 0 No SX1268 radio',
  'ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1036');
const evt = extra => { const e = { prevented: false, preventDefault() { e.prevented = true; }, ...extra }; return e; };
const clip = text => ({ getData: k => (k === 'text/plain' || k === 'text' ? text : '') });
// The user's own text in the box, without an example: Clear, then type (JSC has no clearTimeout for the input handler).
const own = text => { fire('click', '#clear'); RH.$('#log').value = text; render(); };
t('pasting while an example is shown replaces the example', () => {
  loadSample('tcxo');
  const e = evt({ clipboardData: clip(WIRING_V3) });
  fire('paste', '#log', e);
  ok(e.prevented, 'the paste went into the example');
  eq(RH.$('#log').value, WIRING_V3);
  ok(/Nothing on the SPI bus/.test(verdict()), verdict());
  ok(RH.$('#snote').hidden === true, 'the example note is still shown');
  ok(!/433\.875/.test(String(RH.$('#facts').innerHTML)), 'facts from the example');
});
t('pasting into your own log is left to the browser', () => {
  own(WIRING_V3);
  const e = evt({ clipboardData: clip('INFO  | ??:??:?? 0 SX126x init result 0') });
  fire('paste', '#log', e);
  ok(!e.prevented, 'a paste into the user’s own text was cancelled');
});
t('dropping text into the box is not cancelled', () => {
  own(WIRING_V3);
  const e = evt({ dataTransfer: { files: [], types: ['text/plain'], getData: clip('x').getData } });
  fire('drop', '#log', e);
  ok(!e.prevented, 'the text drop was cancelled');
});
t('dropping text while an example is shown replaces the example', () => {
  loadSample('tcxo');
  const e = evt({ dataTransfer: { files: [], types: ['text/plain'], getData: clip(WIRING_V3).getData } });
  fire('drop', '#log', e);
  eq(RH.$('#log').value, WIRING_V3);
  ok(/Nothing on the SPI bus/.test(verdict()), verdict());
});

// ---- 10. the example buttons are kept, so the keyboard focus stays on them ----
t('choosing an example keeps the same buttons', () => {
  loadSample('tcxo');
  const before = SAMPLE_BOX.buttons.slice();
  ok(before.length === 4, 'buttons: ' + before.length);
  fire('click', '#samples', { target: { closest: () => before[1] } });
  eq(SAMPLE_BOX.buttons.length, before.length);
  ok(SAMPLE_BOX.buttons.every((b, i) => b === before[i]), 'the buttons were rebuilt, so the focused one is gone');
  eq(SAMPLE_BOX.buttons.map(b => b.attrs['aria-pressed']), ['false', 'true', 'false', 'false']);
  setLang('uk');
  ok(SAMPLE_BOX.buttons[1] === before[1] && SAMPLE_BOX.buttons[1].textContent === 'Помилка підключення', SAMPLE_BOX.buttons[1].textContent);
  setLang('en');
  eq(SAMPLE_BOX.buttons[1].textContent, 'Wiring fault');
});

// ---- 11. only a short status is a live region ----
t('the report is not a live region; a short status is', () => {
  const out = BODY.match(/<section\b[^>]*\bid="out"[^>]*>/)[0];
  ok(!/aria-live/.test(out), out);
  const live = BODY.match(/<[a-z]+\b[^>]*\bid="live"[^>]*>/);
  ok(live && /role="status"/.test(live[0]) && /visually-hidden/.test(live[0]), live ? live[0] : 'no #live');
  loadSample('wiring');
  const s = String(RH.$('#live').textContent);
  ok(/Nothing on the SPI bus/.test(s) && /fault/.test(s) && !/</.test(s), s);
});

// ---- 12. several starts in one capture ----
const HDR = env => ['rst:0x1 (POWERON),boot:0x8 (SPI_FAST_FLASH_BOOT)',
  'INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset',
  `INFO  | ??:??:?? 0 S:B:43,${env || '2.7.26.54e0d8d'},heltec-v3,meshtastic/firmware`];
const FAILS = ['INFO  | ??:??:?? 0 SX126x init result -2', 'WARN  | ??:??:?? 0 No SX1262 radio',
  'INFO  | ??:??:?? 0 SX126x init result -2', 'WARN  | ??:??:?? 0 No SX1268 radio',
  'ERROR | ??:??:?? 0 NOTE! Record critical error 3 at src/main.cpp:1036'];
const WORKS = ['INFO  | ??:??:?? 0 SX126x init result 0', 'INFO  | ??:??:?? 0 SX1262 init success'];
t('a failed start followed by a good one is diagnosed per start', () => {
  const text = log(...HDR(), ...FAILS, ...HDR(), ...WORKS);
  const { P, F } = D(text);
  ok(!find(F, /earlier −2 is normal/), list(F));
  const f = find(F, /some starts and failed on others/); ok(f && f.sev === 'check', list(F));
  ok(f.ev.includes(3) && f.ev.includes(12), JSON.stringify(f.ev));
  ok(find(F, /Critical error 3/).sev !== 'fault', list(F));
  ok(!/findings above/.test(find(F, /Critical error 3/).means.en), find(F, /Critical error 3/).means.en);
  ok(F.find(x => x.sev !== 'ok') === f, 'verdict: ' + list(F));
  eq(probes({ at: P.cur }), ['SX1262 0']);
  own(text);
  ok(/^<li>/.test(String(RH.$('#steps').innerHTML)) && String(RH.$('#steps').innerHTML).split('<li>').length === 2, String(RH.$('#steps').innerHTML));
  ok(/last start/.test(String(RH.$('#ladderH').textContent)), String(RH.$('#ladderH').textContent));
  ok(/Radio probes \(last start\): SX1262 0 NONE$/m.test(report()), report());
});
t('a good start followed by a failed one keeps the fault and adds the hint', () => {
  const { F } = D(log(...HDR(), ...WORKS, ...HDR(), ...FAILS));
  ok(find(F, /Nothing on the SPI bus/), list(F));
  ok(find(F, /some starts and failed on others/), list(F));
  ok(!find(F, /SX1262 radio started/), list(F));
});
t('a different firmware on each start is not called intermittent', () => {
  const { F } = D(log(...HDR('2.7.15.567b8ea'), ...FAILS, ...HDR(), ...WORKS));
  ok(!find(F, /some starts and failed on others/), list(F));
  ok(find(F, /SX1262 radio started/), list(F));
  ok(find(F, /Critical error 3/).sev !== 'fault', list(F));
});

// ---- 13. the ESP32 brownout interrupt ----
// ESP-IDF v4.4 components/esp_system/port/brownout.c: esp_rom_printf("\r\nBrownout detector was triggered\r\n\r\n"), then
// esp_restart_noos(): the classic ESP32 (no brownout reset in hardware) then shows rst:0xc (SW_CPU_RESET), reset_reason=reset.
const TBEAM = rst => ['ets Jul 29 2019 12:21:46', `rst:${rst},boot:0x13 (SPI_FAST_FLASH_BOOT)`,
  'INFO  | ??:??:?? 0 Booted, wake cause 0 (boot count 1), reset_reason=reset',
  'INFO  | ??:??:?? 0 S:B:4,2.7.26.54e0d8d,tbeam,meshtastic/firmware',
  'INFO  | ??:??:?? 2 SX126x init result 0', 'INFO  | ??:??:?? 2 SX1262 init success'];
t('"Brownout detector was triggered" is a brownout', () => {
  const { F } = D(log(...TBEAM('0x1 (POWERON_RESET)'), '', 'Brownout detector was triggered', '', ...TBEAM('0xc (SW_CPU_RESET)')));
  const f = find(F, /low supply voltage/); ok(f && f.sev === 'fault', list(F));
  ok(f.ev.includes(7), JSON.stringify(f.ev));
  ok(bootF(F).sev === 'check', list(F));
  ok(find(D(log('12:00:01.123 -> E (523) BOD: Brownout detector was triggered')).F, /low supply voltage/), 'IDF 5 log line');
});

// ---- 14. critical error 7 from a preset that does not fit the region ----
// v2.7.26 src/mesh/RadioInterface.cpp:810-817: "%s region too narrow for 500kHz preset (%s). Falling back to LongFast.",
// "%s region span %.0fkHz < requested %.0fkHz. Falling back to LongFast.", then RECORD_CRITICALERROR(INVALID_RADIO_SETTING);
// v2.5.20-v2.7.17 :512/:542 "Regional frequency range is smaller than bandwidth. Fall back to default preset" (LONG_FAST);
// develop checkOrClampConfigLora(): "Preset %s invalid for %s, using %s", "%s span %.0fkHz < requested %.0fkHz",
// "Channel number %u invalid for %s, max is %u".
const PRE7 = ['INFO  | ??:??:?? 0 S:B:43,2.7.18.fb3bf78,heltec-v3,meshtastic/firmware', 'INFO  | ??:??:?? 0 Wanted region 3, using EU_868'];
const POST7 = ['INFO  | ??:??:?? 0 Set radio: region=EU_868, name=LongFast, config=0, ch=0, power=27',
  'INFO  | ??:??:?? 0 SX126x init result 0', 'INFO  | ??:??:?? 0 SX1262 init success'];
const CE7 = 'ERROR | ??:??:?? 0 NOTE! Record critical error 7 at src/mesh/RadioInterface.cpp:817';
t('a preset too wide for the region is explained, with the fallback', () => {
  for (const [line, to] of [['EU_868 region too narrow for 500kHz preset (ShortTurbo). Falling back to LongFast.', 'LongFast'],
    ['EU_868 region span 250kHz < requested 500kHz. Falling back to LongFast.', 'LongFast'],
    ['Regional frequency range is smaller than bandwidth. Fall back to default preset', 'LongFast'],
    ['Preset ShortTurbo invalid for EU_868, using LongFast', 'LongFast']]) {
    const { F } = D(log(...PRE7, 'ERROR | ??:??:?? 0 ' + line, CE7, ...POST7));
    const f = find(F, /preset does not fit the region/); ok(f && f.sev === 'check' && f.big === '7', line + ': ' + list(F));
    ok(f.means.en.includes(to) && f.todo.some(x => /250 kHz/.test(x.en)), f.means.en);
    ok(f.ev.includes(2) && f.ev.includes(3), JSON.stringify(f.ev));
    ok(!find(F, /^Critical error 7/), list(F));
  }
});
t('a frequency slot that does not fit the region is explained', () => {
  const { F } = D(log(...PRE7, 'ERROR | ??:??:?? 0 Channel number 30 invalid for EU_868, max is 1', CE7, ...POST7));
  const f = find(F, /frequency slot/); ok(f && f.todo.length, list(F));
  ok(!find(F, /^Critical error 7/), list(F));
});
t('critical error 7 from the radio chip keeps its own card', () => {
  const { F } = D(log(...PRE7, ...POST7, 'ERROR | 12:00:00 100 NOTE! Record critical error 7 at src/mesh/SX126xInterface.cpp:360'));
  ok(find(F, /^Critical error 7/), list(F));
  ok(!find(F, /preset does not fit/), list(F));
});

// ---- 15. TCXO_OPTIONAL builds try the TCXO, then the crystal ----
// v2.7.26 src/mesh/RadioInterface.cpp:357-373 "No SX1262 radio with TCXO, Vref %fV", "SX1262 init success, XTAL, Vref 0.0V";
// v2.5.10 src/main.cpp:962-981 "Failed to find SX1262 radio with TCXO, Vref %f V", "SX1262 Radio init succeeded, XTAL, Vref %f V",
// :951 "SX1262 Radio init succeeded, using SX1262 radio".
const I = s => 'INFO  | ??:??:?? 1 ' + s, W = s => 'WARN  | ??:??:?? 1 ' + s, DB = s => 'DEBUG | ??:??:?? 1 ' + s;
t('a TCXO_OPTIONAL build that found a crystal on its second try is fine', () => {
  const { P, F } = D(log(I('S:B:43,2.7.15.567b8ea,nrf52_promicro_diy_tcxo,meshtastic/firmware'),
    DB('SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at 1.800000 V'), I('SX126x init result -707'),
    W('No SX1262 radio with TCXO, Vref 1.800000V'),
    DB('SX126X_DIO3_TCXO_VOLTAGE not defined, not using DIO3 as TCXO reference voltage'), I('SX126x init result 0'),
    I('SX1262 init success, XTAL, Vref 0.0V')));
  eq(faults(F).length, 0);
  const f = find(F, /second try/); ok(f && f.sev === 'ok' && /crystal/.test(f.means.en), list(F));
  eq(P.fx.radio, 'SX1262 · XTAL');
});
t('2.5.x "Radio init succeeded" is a radio that started', () => {
  const a = D(log(I('SX126x init result 0'), I('SX1262 Radio init succeeded, using SX1262 radio')));
  ok(find(a.F, /SX1262 radio started/), list(a.F));
  const b = D(log(I('S:B:39,2.5.10.0fc5c9b'), I('SX126x init result -707'), W('Failed to find SX1262 radio with TCXO, Vref 1.800000 V'),
    I('SX126x init result 0'), I('SX1262 Radio init succeeded, XTAL, Vref 1.800000 V')));
  eq(faults(b.F).length, 0); eq(b.P.fx.radio, 'SX1262 · XTAL');
});

// ---- 16. -703 names the voltages RadioLib accepts ----
// RadioLib 7.6.0 src/modules/SX126x/SX126x_config.cpp SX126x::setTCXO: 1.6, 1.7, 1.8, 2.2, 2.4, 2.7, 3.0, 3.3 V, else -703.
t('-703 lists the eight TCXO voltages', () => {
  const { F } = D(log(I('SX126x init result -703'), W('No SX1262 radio')));
  const f = find(F, /TCXO voltage/); ok(f, list(F));
  ok(f.todo[0].en.includes('1.6, 1.7, 1.8, 2.2, 2.4, 2.7, 3.0 or 3.3 V'), f.todo[0].en);
  ok(f.todo[0].ru.includes('1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 или 3,3 В') && f.todo[0].uk.includes('1,6; 1,7; 1,8; 2,2; 2,4; 2,7; 3,0 або 3,3 В'), f.todo[0].uk);
  for (const l of ['en', 'ru', 'uk']) { setLang(l); renderRef(); ok(!/1[.,]6–3[.,]3/.test(String(RH.$('#rl').innerHTML)), l); }
  setLang('en');
});

// ---- 17. STM32WL: the TCXO is fixed in its interface ----
// v2.7.26 src/mesh/STM32WLE5JCInterface.cpp: "#if (!defined(_VARIANT_RAK3172_)) setTCXOVoltage(1.7);", then lora.begin().
t('STM32WL -707 advice points to STM32WLE5JCInterface.cpp', () => {
  const { F } = D(log(I('STM32WLx init result -707'), I('Frequency set to 869.525000'), W('No STM32WL radio')));
  const f = find(F, /oscillator/); ok(f, list(F));
  const todo = f.todo.map(x => x.en).join(' ');
  ok(/STM32WLE5JCInterface\.cpp/.test(todo) && /1\.7 V/.test(todo), todo);
  ok(!/SX126X_DIO3_TCXO_VOLTAGE|TCXO_OPTIONAL/.test(todo), todo);
});

// ---- 18. init result 0, then a set-up step fails ----
// v2.7.26 src/mesh/SX126xInterface.cpp:103-136: "SX126x init result %d" (begin), then setCurrentLimit: "Current limit set result %d",
// setDio2AsRfSwitch: "Set DIO2 as %sRF switch, result: %d", setCRC; init() returns res == RADIOLIB_ERR_NONE.
t('a set-up step that fails after init result 0 is the probe result', () => {
  const { P, F } = D(log(I('SX126x init result 0'), I('Frequency set to 869.525000'), DB('Current limit set to 140.000000'),
    DB('Current limit set result -705'), W('No SX1262 radio'), 'ERROR | ??:??:?? 1 NOTE! Record critical error 3 at src/main.cpp:1036'));
  eq(probes(P), ['SX1262 -705']);
  const f = find(F, /held BUSY too long/); ok(f && f.ev.includes(3), list(F));
  eq(probes(D(log(I('SX126x init result 0'), DB('Set DIO2 as RF switch, result: -706'), W('No SX1262 radio'))).P), ['SX1262 -706']);
});
t('init result 0 and then "No radio" without a reason still gets a finding', () => {
  const { F } = D(log(I('SX126x init result 0'), W('No SX1262 radio'), 'ERROR | ??:??:?? 1 NOTE! Record critical error 3 at src/main.cpp:1036'));
  const f = find(F, /answered, then its set-up failed/); ok(f && f.sev === 'fault' && f.todo.length, list(F));
});

// ---- 19. meshtasticd (Linux) ----
// v2.7.26 src/platform/portduino/PortduinoGlue.h loraModules: "sx1262", "sx1268", "lr1121"…; RadioInterface.cpp:273
// "Activate %s radio on SPI port %s", :289 "No %s radio", :293 "%s init success"; PortduinoGlue.cpp:817 Lora: DIO3_TCXO_VOLTAGE.
t('meshtasticd lower-case radio names are read', () => {
  const { P, F } = D(log(I('S:B:37,2.7.26.54e0d8d,native,meshtastic/firmware'), DB('Activate sx1262 radio on SPI port /dev/spidev0.0'),
    DB('SX126X_DIO3_TCXO_VOLTAGE defined, using DIO3 as TCXO reference voltage at 1.800000 V'), I('SX126x init result 0'), I('sx1262 init success')));
  eq(P.fx.radio, 'SX1262 · TCXO'); ok(find(F, /SX1262 radio started/), list(F));
});
t('meshtasticd -707 advice points to config.yaml', () => {
  const { P, F } = D(log(I('S:B:37,2.7.26.54e0d8d,native,meshtastic/firmware'), DB('Activate sx1268 radio on SPI port /dev/spidev0.0'),
    DB('SX126X_DIO3_TCXO_VOLTAGE not defined, not using DIO3 as TCXO reference voltage'), I('SX126x init result -707'), W('No sx1268 radio')));
  eq(probes(P), ['SX1268 -707']);
  const todo = find(F, /oscillator/).todo.map(x => x.en).join(' ');
  ok(/config\.yaml/.test(todo) && /DIO3_TCXO_VOLTAGE/.test(todo) && !/variant\.h|TCXO_OPTIONAL/.test(todo), todo);
  const spi = find(D(log(I('S:B:37,2.7.26.54e0d8d,native-tft,meshtastic/firmware'), I('SX126x init result -2'), W('No sx1262 radio'))).F, /Nothing on the SPI bus/);
  ok(/config\.yaml/.test(spi.todo[0].en), spi.todo[0].en);
});

// ---- 20. texts ----
t('"pio device monitor" is given with the baud rate', () => {
  const f = find(D('INFO  | ??:??:?? 0 Not using WIFI').F, /No radio start-up lines/);
  for (const l of ['en', 'ru', 'uk']) ok(f.todo.some(x => x[l].includes('pio device monitor -b 115200')), l);
});
t('Ukrainian and Russian numbers have a decimal comma', () => {
  for (const l of ['uk', 'ru']) {
    setLang(l); loadSample('brown');
    const facts = String(RH.$('#facts').innerHTML), fs = String(RH.$('#findings').innerHTML);
    ok(facts.includes('869,525 МГц') && !/869\.525/.test(facts), facts);
    ok(fs.includes('869,525') && fs.includes('250 кГц') && !/869\.525/.test(fs), fs);
    const f = find(D(log('INFO  | ??:??:?? 0 Radio freq=869.525, config.lora.frequency_offset=0.000', I('SX126x init result -12'), W('No SX1268 radio'))).F, /outside this chip/);
    ok(f.means[l].includes('869,525') && f.means.en.includes('869.525'), f.means[l]);
  }
  setLang('en'); loadSample('brown');
  ok(String(RH.$('#facts').innerHTML).includes('869.525 MHz'));
  ok(/Frequency: 869\.525 MHz/.test(report()), report());
});
const APP = readFile('pages/meshtastic-boot-log-doctor/app.js');
t('Russian text says "Известно, что" and "пунктах о радио"', () => {
  ok(!/Так точно/.test(APP) && !/находках/.test(APP), 'old phrases');
  setLang('ru'); renderRef();
  ok(String(RH.$('#ce').innerHTML).includes('Причину ищите в пунктах о радио выше'), String(RH.$('#ce').innerHTML));
  ok(find(D(SX1268_28).F, /SX1268 was started/).means.ru.includes('Известно, что так ломаются модули EBYTE E22-400M30S'));
  setLang('en'); renderRef();
});
t('one word for node and pin, as on the other pages', () => {
  const word = re => new RegExp('(?:^|[^а-яёіїєґА-ЯЁІЇЄҐ])(?:' + re + ')(?=[^а-яёіїєґА-ЯЁІЇЄҐ]|$)');
  ok(!word('[Нн]од[аыуеи]?').test(APP), 'нода');
  ok(!word('[Пп]ин(?:а|у|ы|ов|ом|ами|ах)?').test(APP), 'пин');
  ok(!word('[Пп]ін(?:а|у|и|ів|ом|ами|ах)?').test(APP), 'пін');
});


// Ukrainian spelling (2019): 'вебфлешер' is one word.
t('the Ukrainian text writes вебфлешер as one word', () => {
  const src = readFile('pages/meshtastic-boot-log-doctor/app.js');
  const uk = [...src.matchAll(/L\((?:'[^']*'|`[^`]*`),\s*(?:'[^']*'|`[^`]*`),\s*('[^']*'|`[^`]*`)\)/g)].map(m => m[1]);
  ok(uk.length > 50, 'found ' + uk.length + ' uk strings');
  const bad = uk.filter(x => /веб-флешер/.test(x));
  ok(!bad.length, bad.join(' | '));
});

print(fails ? fails + ' failed' : 'all passed');
if (fails) throw new Error(fails + ' test(s) failed');
