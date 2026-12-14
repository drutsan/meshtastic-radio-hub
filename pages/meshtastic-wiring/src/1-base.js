// ---- language and helpers ----
const { T, $, $$, esc } = RH;
const L = (en, ru, uk) => ({ en, ru, uk });
const units = s => RH.lang !== 'en' ? s.replace(/GHz/g, 'ГГц').replace(/MHz/g, 'МГц').replace(/dBm/g, 'дБм') : s;
