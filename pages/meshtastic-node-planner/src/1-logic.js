// ---- language ----
let lang = RH.lang;
const T = x => x == null ? '' : typeof x === 'string' ? x : (x[lang] ?? x.en);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (en, ru) => ({ en, ru });
const HF = (en, ru) => ({ hf: { en, ru } });

// ---- regions: firmware region table (src/mesh/RadioInterface.cpp, Dec 2026) ----
// [code, start MHz, end MHz, duty cycle %, max dBm, band family, where]
const REGIONS = [
  ['EU_868', 869.4, 869.65, 10, 27, 'hf', { en: 'EU, UK, Ukraine and most of Europe', ru: 'ЕС, Великобритания, Украина и большая часть Европы' }],
  ['EU_433', 433.0, 434.0, 10, 10, 'lf', { en: 'Europe, 433 MHz meshes', ru: 'Европа, сети на 433 МГц' }],
  ['RU', 868.7, 869.2, 100, 20, 'hf', { en: 'Russia', ru: 'Россия' }],
  ['UA_433', 433.0, 434.7, 10, 10, 'lf', { en: 'Ukraine, 433 MHz', ru: 'Украина, 433 МГц' }],
  ['KZ_863', 863.0, 868.0, 100, 30, 'hf', { en: 'Kazakhstan, 863 MHz', ru: 'Казахстан, 863 МГц' }],
  ['KZ_433', 433.075, 434.775, 100, 10, 'lf', { en: 'Kazakhstan, 433 MHz', ru: 'Казахстан, 433 МГц' }],
  ['US', 902.0, 928.0, 100, 30, 'hf', { en: 'USA, Canada, Mexico', ru: 'США, Канада, Мексика' }],
  ['BR_902', 902.0, 907.5, 100, 30, 'hf', { en: 'Brazil', ru: 'Бразилия' }],
  ['ANZ', 915.0, 928.0, 100, 30, 'hf', { en: 'Australia, New Zealand', ru: 'Австралия, Новая Зеландия' }],
  ['ANZ_433', 433.05, 434.79, 100, 14, 'lf', { en: 'Australia, New Zealand, 433 MHz', ru: 'Австралия, Новая Зеландия, 433 МГц' }],
  ['NZ_865', 864.0, 868.0, 100, 36, 'hf', { en: 'New Zealand, 865 MHz', ru: 'Новая Зеландия, 865 МГц' }],
  ['IN', 865.0, 867.0, 100, 30, 'hf', { en: 'India', ru: 'Индия' }],
  ['NP_865', 865.0, 868.0, 100, 30, 'hf', { en: 'Nepal', ru: 'Непал' }],
  ['JP', 920.5, 923.5, 100, 13, 'hf', { en: 'Japan', ru: 'Япония' }],
  ['KR', 920.0, 923.0, 100, 23, 'hf', { en: 'South Korea', ru: 'Южная Корея' }],
  ['TW', 920.0, 925.0, 100, 27, 'hf', { en: 'Taiwan', ru: 'Тайвань' }],
  ['TH', 920.0, 925.0, 10, 27, 'hf', { en: 'Thailand', ru: 'Таиланд' }],
  ['SG_923', 917.0, 925.0, 100, 20, 'hf', { en: 'Singapore', ru: 'Сингапур' }],
  ['MY_919', 919.0, 924.0, 100, 27, 'hf', { en: 'Malaysia, 919 MHz', ru: 'Малайзия, 919 МГц' }],
  ['MY_433', 433.0, 435.0, 100, 20, 'lf', { en: 'Malaysia, 433 MHz', ru: 'Малайзия, 433 МГц' }],
  ['PH_915', 915.0, 918.0, 100, 24, 'hf', { en: 'Philippines, 915 MHz', ru: 'Филиппины, 915 МГц' }],
  ['PH_868', 868.0, 869.4, 100, 14, 'hf', { en: 'Philippines, 868 MHz', ru: 'Филиппины, 868 МГц' }],
  ['PH_433', 433.0, 434.7, 100, 10, 'lf', { en: 'Philippines, 433 MHz', ru: 'Филиппины, 433 МГц' }],
  ['CN', 470.0, 510.0, 100, 19, 'cn', { en: 'China', ru: 'Китай' }],
  ['LORA_24', 2400.0, 2483.5, 100, 10, 'g24', { en: '2.4 GHz, worldwide, short range', ru: '2,4 ГГц, везде, малая дальность' }],
];
const FAM = {
  lf: { en: '433 MHz', ru: '433 МГц' },
  cn: { en: '470–510 MHz', ru: '470–510 МГц' },
  hf: { en: '863–928 MHz (868/915)', ru: '863–928 МГц (868/915)' },
  g24: { en: '2.4 GHz', ru: '2,4 ГГц' },
};
const famShort = f => ({ lf: '433', cn: '470', hf: '868/915', g24: '2.4G' }[f]);
