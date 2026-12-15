// ---- language ----
let lang = RH.lang;
const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (en, ru, uk) => ({ en, ru, uk });
const HF = (en, ru, uk) => ({ hf: { en, ru, uk } });

// ---- regions: firmware region table (src/mesh/RadioInterface.cpp, Dec 2026) ----
// [code, start MHz, end MHz, duty cycle %, max dBm, band family, where, default preset if not LongFast, firmware it needs]
const REGIONS = [
  ['EU_868', 869.4, 869.65, 10, 27, 'hf', { en: 'EU, UK and most of Europe; Ukraine\'s former UA_868 nodes', ru: 'ЕС, Великобритания и большая часть Европы; бывшие узлы UA_868 в Украине', uk: 'ЄС, Велика Британія та більша частина Європи; колишні вузли UA_868 в Україні' }],
  ['EU_433', 433.0, 434.0, 10, 10, 'lf', { en: 'Ukraine (the national network, 433.125 MHz) and Europe, 433 MHz', ru: 'Украина (общая сеть, 433,125 МГц) и Европа, 433 МГц', uk: 'Україна (загальна мережа, 433,125 МГц) і Європа, 433 МГц' }],
  ['EU_866', 865.6, 867.6, 2.5, 27, 'hf', { en: 'Europe 866 MHz, four 125 kHz channels (firmware 2.8+)', ru: 'Европа 866 МГц, четыре канала по 125 кГц (прошивка 2.8+)', uk: 'Європа 866 МГц, чотири канали по 125 кГц (прошивка 2.8+)' }, 'LiteFast', '2.8'],
  ['EU_N_868', 869.4, 869.65, 10, 27, 'hf', { en: 'Europe 868 MHz, narrow 62.5 kHz channels (firmware 2.8+)', ru: 'Европа 868 МГц, узкие каналы 62,5 кГц (прошивка 2.8+)', uk: 'Європа 868 МГц, вузькі канали 62,5 кГц (прошивка 2.8+)' }, 'NarrowSlow', '2.8'],
  ['RU', 868.7, 869.2, 100, 20, 'hf', { en: 'Russia', ru: 'Россия', uk: 'Росія' }],
  ['UA_433', 433.0, 434.7, 10, 10, 'lf', { en: 'Ukraine, 433 MHz band plan (the national network’s QR code sets it; slot 1 is 433.125 MHz, as in EU_433)', ru: 'Украина, частотный план 433 МГц (его ставит QR-код общей сети; слот 1 — 433,125 МГц, как в EU_433)', uk: 'Україна, частотний план 433 МГц (його ставить QR-код загальної мережі; слот 1 — 433,125 МГц, як в EU_433)' }],
  ['KZ_863', 863.0, 868.0, 100, 30, 'hf', { en: 'Kazakhstan, 863 MHz', ru: 'Казахстан, 863 МГц', uk: 'Казахстан, 863 МГц' }],
  ['KZ_433', 433.075, 434.775, 100, 10, 'lf', { en: 'Kazakhstan, 433 MHz', ru: 'Казахстан, 433 МГц', uk: 'Казахстан, 433 МГц' }],
  ['US', 902.0, 928.0, 100, 30, 'hf', { en: 'USA, Canada, Mexico', ru: 'США, Канада, Мексика', uk: 'США, Канада, Мексика' }],
  ['BR_902', 902.0, 907.5, 100, 30, 'hf', { en: 'Brazil', ru: 'Бразилия', uk: 'Бразилія' }],
  ['ANZ', 915.0, 928.0, 100, 30, 'hf', { en: 'Australia, New Zealand', ru: 'Австралия, Новая Зеландия', uk: 'Австралія, Нова Зеландія' }],
  ['ANZ_433', 433.05, 434.79, 100, 14, 'lf', { en: 'Australia, New Zealand, 433 MHz', ru: 'Австралия, Новая Зеландия, 433 МГц', uk: 'Австралія, Нова Зеландія, 433 МГц' }],
  ['NZ_865', 864.0, 868.0, 100, 36, 'hf', { en: 'New Zealand, 865 MHz', ru: 'Новая Зеландия, 865 МГц', uk: 'Нова Зеландія, 865 МГц' }],
  ['IN', 865.0, 867.0, 100, 30, 'hf', { en: 'India', ru: 'Индия', uk: 'Індія' }],
  ['NP_865', 865.0, 868.0, 100, 30, 'hf', { en: 'Nepal', ru: 'Непал', uk: 'Непал' }],
  ['JP', 920.5, 923.5, 100, 13, 'hf', { en: 'Japan', ru: 'Япония', uk: 'Японія' }],
  ['KR', 920.0, 923.0, 100, 23, 'hf', { en: 'South Korea', ru: 'Южная Корея', uk: 'Південна Корея' }],
  ['TW', 920.0, 925.0, 100, 27, 'hf', { en: 'Taiwan', ru: 'Тайвань', uk: 'Тайвань' }],
  ['TH', 920.0, 925.0, 10, 27, 'hf', { en: 'Thailand', ru: 'Таиланд', uk: 'Таїланд' }],
  ['SG_923', 917.0, 925.0, 100, 20, 'hf', { en: 'Singapore', ru: 'Сингапур', uk: 'Сінгапур' }],
  ['MY_919', 919.0, 924.0, 100, 27, 'hf', { en: 'Malaysia, 919 MHz', ru: 'Малайзия, 919 МГц', uk: 'Малайзія, 919 МГц' }],
  ['MY_433', 433.0, 435.0, 100, 20, 'lf', { en: 'Malaysia, 433 MHz', ru: 'Малайзия, 433 МГц', uk: 'Малайзія, 433 МГц' }],
  ['PH_915', 915.0, 918.0, 100, 24, 'hf', { en: 'Philippines, 915 MHz', ru: 'Филиппины, 915 МГц', uk: 'Філіппіни, 915 МГц' }],
  ['PH_868', 868.0, 869.4, 100, 14, 'hf', { en: 'Philippines, 868 MHz', ru: 'Филиппины, 868 МГц', uk: 'Філіппіни, 868 МГц' }],
  ['PH_433', 433.0, 434.7, 100, 10, 'lf', { en: 'Philippines, 433 MHz', ru: 'Филиппины, 433 МГц', uk: 'Філіппіни, 433 МГц' }],
  ['CN', 470.0, 510.0, 100, 19, 'cn', { en: 'China', ru: 'Китай', uk: 'Китай' }],
  ['LORA_24', 2400.0, 2483.5, 100, 10, 'g24', { en: '2.4 GHz, worldwide, short range', ru: '2,4 ГГц, везде, малая дальность', uk: '2,4 ГГц, усюди, мала дальність' }],
];
const FAM = {
  lf: { en: '433 MHz', ru: '433 МГц', uk: '433 МГц' },
  cn: { en: '470–510 MHz', ru: '470–510 МГц', uk: '470–510 МГц' },
  hf: { en: '863–928 MHz (868/915)', ru: '863–928 МГц (868/915)', uk: '863–928 МГц (868/915)' },
  g24: { en: '2.4 GHz', ru: '2,4 ГГц', uk: '2,4 ГГц' },
};
// A board value that differs by band family ({ lf, cn, hf, g24 }), taken for one family; any other value is returned as it is
const byFam = (v, fam) => v && typeof v === 'object' && ['lf', 'cn', 'hf', 'g24'].some(k => k in v) ? v[fam] ?? v.hf : v;
const famShort = f => T({ lf: '433', cn: '470', hf: '868/915', g24: L('2.4 GHz', '2,4 ГГц', '2,4 ГГц') }[f]);
