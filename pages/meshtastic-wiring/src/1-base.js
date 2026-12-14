// ---- language and helpers ----
const { T, $, $$, esc } = RH;
const L = (en, ru) => ({ en, ru });
const units = s => RH.lang === 'ru' ? s.replace(/GHz/g, 'ГГц').replace(/MHz/g, 'МГц').replace(/dBm/g, 'дБм') : s;
