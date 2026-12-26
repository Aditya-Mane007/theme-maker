import { basic, fonts, parse, shades, styles } from './theme.js';

export const MAX = 8;
export const zooms = [.5, .75, 1, 1.25, 1.5, 2];
export const colorName = i => ['Main color', 'Second color'][i] || 'Color ' + (i + 1);

const names = Object.keys(fonts).map(f => [f, f]);
export const opts = { // label, choices, words that search finds it by
  style: ['Styles', [], 'theme preset ready saved my themes'],
  dark: ['Page', [[0, 'Light'], [1, 'Dark']], 'dark mode night light moon'],
  colors: ['Colors and shades', [], 'palette palettes suggested brand light dark tint range'],
  bar: ['Header', [[1, 'Second color'], [0, 'Plain']], 'navigation top bar background color'],
  line: ['Borders', [[0, 'None'], [1, 'Thin'], [2, 'Thick']], 'outline stroke edge'],
  box: ['Text boxes', [['', 'Theme'], ['fill', 'Filled'], ['under', 'Line']], 'input field form textarea'],
  card: ['Cards', [['', 'Theme'], ['flat', 'Flat'], ['tint', 'Tinted']], 'panel box tile'],
  table: ['Tables', [['', 'Theme'], ['stripe', 'Striped'], ['tight', 'Compact']], 'grid rows list data'],
  menu: ['Menus', [['', 'Theme'], ['lines', 'With lines'], ['tight', 'Compact']], 'dropdown popup select'],
  dialog: ['Dialogs', [['', 'Theme'], ['center', 'Centered'], ['wide', 'Wide buttons']], 'modal popup alert confirm'],
  tabs: ['Tabs', [['', 'Theme'], ['box', 'Boxed'], ['fill', 'Filled']], 'navigation switch segmented'],
  head: ['Heading font', names, 'typeface letters family'],
  body: ['Body font', names, 'typeface letters family'],
  size: ['Text size', [[14, 'Small'], [16, 'Normal'], [18, 'Large']], 'font bigger smaller'],
  hw: ['Heading weight', [[400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold']], 'bold thick thin font'],
  bw: ['Body weight', [[400, 'Regular'], [500, 'Medium']], 'bold thick thin font'],
  lh: ['Line spacing', [[1.35, 'Tight'], [1.5, 'Normal'], [1.7, 'Relaxed']], 'height leading'],
  ls: ['Letter spacing', [[-0.02, 'Tight'], [0, 'Normal'], [0.03, 'Wide']], 'tracking'],
  space: ['Spacing', [[0.75, 'Compact'], [1, 'Normal'], [1.25, 'Roomy']], 'gaps padding margin compact'],
  r: ['Corner radius in px', [[0, 0], [4, 4], [8, 8], [12, 12], [16, 16]], 'round corners border square'],
  btn: ['Main button', [['solid', 'Solid'], ['soft', 'Soft tint'], ['outline', 'Outline']], 'click action cta solid soft outline style'],
  bs: ['Button size', [[32, 'Small'], [40, 'Medium'], [48, 'Large']], 'height small big'],
  pill: ['Button shape', [[0, 'Same as corners'], [-1, 'Square'], [1, 'Pill']], 'pill round square corners'],
  shadow: ['Shadows', [[0, 'None'], [0.08, 'Soft'], [0.16, 'Medium'], [0.3, 'Strong']], 'depth elevation'],
};
export const menu = [
  ['style', 'Styles', 'M12 3l2.2 6.8L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z', ['style', 'dark']],
  ['color', 'Colors', 'M12 3s7 7.200 7 11.500a7 7 0 0 1-14 0C5 10.200 12 3 12 3z', ['colors', 'bar']],
  ['text', 'Text', 'M5 7V5h14v2M12 5v14M9 19h6', ['head', 'body', 'size', 'hw', 'bw', 'lh', 'ls']],
  ['layout', 'Layout', 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM4 10h16M10 10v10', ['space', 'r', 'shadow', 'line']],
  ['button', 'Buttons', 'M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7zM9 12h6', ['btn', 'bs', 'pill']],
  ['part', 'Parts', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', ['box', 'card', 'table', 'menu', 'dialog', 'tabs']],
];
export const hints = { button: '“Same as corners” uses the radius you picked in Layout.', part: '“Theme” uses your colors, text and corners. Change a part only when you want it to look different.' };

// Where the parts are in the preview, for the same rules the exports use.
const box = ':is(input:not([type=checkbox], [type=radio], [type=range]), select, textarea)', menus = '#stage .menu:not(.side *)';
export const seen = { card: '#stage :is(.tile, .panel:not(.pop, .menu, .shade *))', box: '#stage .ui ' + box, edge: '#stage .ui ' + box, calm: '#stage .ui ' + box + ':not(.bad)', cell: '#stage :is(th, td)', stripe: '#stage tr:nth-child(even) > td', menu: menus, item: menus + ' button', next: menus + ' button + button', dialog: '#stage .shade .panel', foot: '#stage .shade .end', tabs: '#stage .tabs', tab: '#stage .tabs button', on: '#stage .tabs [aria-pressed=true]' };

// Saved work is checked value by value, so an old or damaged copy can't break the page.
export const clean = d => {
  const colors = [d?.list].flat().map(c => typeof c === 'string' && parse(c)).filter(Boolean).slice(0, MAX), t = { ...basic };
  for (const k in t) if (opts[k][1].some(([v]) => v === d?.type?.[k])) t[k] = d.type[k];
  // A shade in use is only valid with the color it was made from.
  const own = colors.map((c, i) => { const o = typeof d.own?.[i] === 'string' && parse(d.own[i]); return o && shades(o).includes(c) ? o : c; });
  return colors.length ? { list: colors, own, type: t, from: Number.isInteger(d.from) && styles[d.from] ? d.from : 0 } : null;
};
