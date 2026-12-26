// Color rules, ready styles and the seven code exports. No browser or React code, so node can test it.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const parse = s => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim()); return m && '#' + (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).toUpperCase(); };
const chroma = h => Math.max(...rgb(h)) - Math.min(...rgb(h));
const isNeutral = h => chroma(h) < .08;
function hsl(hex) {
  const [r, g, b] = rgb(hex), max = Math.max(r, g, b), c = chroma(hex), l = max - c / 2;
  if (!c) return [0, 0, l];
  const h = max === r ? (g - b) / c : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return [(h * 60 + 360) % 360, c / (1 - Math.abs(2 * l - 1)), l];
}
function hex(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + [0, 8, 4].map(n => Math.round(f(n) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const lum = h => rgb(h).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
const textOn = h => contrast(h, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#000000';
const hueGap = (a, b) => { const d = Math.abs(hsl(a)[0] - hsl(b)[0]); return Math.min(d, 360 - d); };
const hueOk = g => g <= 40 || (g >= 110 && g <= 130) || g >= 140;

function check(a, b) {
  const neutral = isNeutral(a) || isNeutral(b), gap = hueGap(a, b);
  return { neutral, gap, hue: neutral || hueOk(gap), ratio: contrast(a, b), readable: contrast(a, b) >= 4.5 };
}
// Darken (or lighten, with a positive step) until the contrast with `on` is enough.
function darken(h, s, l, on, min, step = -.01) { while (l >= 0 && l <= 1 && contrast(hex(h, s, l), on) < min) l += step; return hex(h, s, Math.min(Math.max(l, 0), 1)); }
const lighten = (c, on, min) => contrast(c, on) >= min ? c : darken(...hsl(c), on, min, .01);

// Hue of c, moved to a clearer distance from brand color a if needed.
function clearHue(a, c) {
  const h = hsl(c)[0], gap = hueGap(a, c);
  if (check(a, c).hue) return h;
  const to = [30, 120, 150].sort((x, y) => Math.abs(x - gap) - Math.abs(y - gap))[0], ha = hsl(a)[0];
  return (ha + ((h - ha + 360) % 360 < 180 ? to : -to) + 360) % 360;
}
const vivid = h => chroma(h) > .5;
// Only the first vivid color in the list may stay vivid.
const isCalm = (list, i) => !vivid(list[i]) || !list.slice(0, i).some(vivid);
function extra(list, i) {
  const [, s, l] = hsl(list[i]);
  if (isCalm(list, i) && check(list[0], list[i]).hue) return list[i];
  return hex(clearHue(list[0], list[i]), isCalm(list, i) ? s : Math.min(s, .45 / (1 - Math.abs(2 * l - 1))), l);
}
function palette(a, b = '#808080', night = false) {
  const base = isNeutral(b) ? a : b, gray = isNeutral(base), h = base === a ? hsl(a)[0] : clearHue(a, b);
  const s = gray ? 0 : isNeutral(b) ? .15 : Math.min(hsl(b)[1], .55), bg = night ? hex(h, Math.min(s, .3), .08) : hex(h, Math.min(s, .4), .98);
  if (night) a = lighten(a, bg, 3); // a near-black brand color would vanish on a dark page
  const on = textOn(a), away = on === '#FFFFFF' ? 0 : 1; // hover moves away from the text color, so contrast only rises
  const hover = '#' + rgb(a).map(v => Math.round((v * .85 + away * .15) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  if (night) return { bg, dark: hex(h, s * .3, .93), surface: hex(h, s * .7, .17), 'on-surface': hex(h, s * .3, .93), accent: a, on, hover, link: lighten(a, bg, 4.5), muted: darken(h, s * .3, .62, bg, 6, .01), border: hex(h, s * .4, .22) };
  const dark = darken(h, s, .3, bg, 7);
  return { bg, dark, surface: dark, 'on-surface': bg, accent: a, on, hover, link: contrast(a, bg) >= 4.5 ? a : darken(...hsl(a), bg, 4.5), muted: darken(h, s * .4, .45, bg, 4.5), border: hex(h, s * .5, .88) };
}
// Always muted. Default lightness is dark unless the brand color is itself dark.
const partner = (a, d, l = contrast(a, '#FFFFFF') > 9 ? .8 : .25) => hex((hsl(a)[0] + d) % 360, isNeutral(a) ? 0 : .45, l);
// Ready-made palettes: name, what it suits, hue steps from the brand color (null = gray).
const ideas = a => [
  ['Quiet', 'Brand color plus grays. Safest.', [null, null, null]],
  ['One family', 'Shades of one hue. Calm, tidy.', [0, 0, 0]],
  ['Neighbors', 'Close hues. Soft and natural.', [30, -30, 30]],
  ['Opposites', 'Strong contrast. Bold.', [180, 180, 0]],
  ['Soft contrast', 'Lively, but gentler.', [150, -150, 150]],
  ['Playful', 'Three spread hues. Fun, friendly.', [120, -120, 120]],
].map(([name, why, steps]) => {
  const hue = isNeutral(a) ? 220 : hsl(a)[0]; // black, white and gray have no hue, so start from blue
  return { name, why, list: [a, ...steps.map((d, i) => hex((hue + d + 360) % 360, d === null ? 0 : .45, [contrast(a, '#FFFFFF') > 9 ? .75 : .25, .6, .9][i]))] };
});
// 11 shades from light to dark in even steps of OKLab lightness. Your own color stays in, at the step closest to it.
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT = [.975, .945, .89, .82, .73, .64, .555, .48, .41, .345, .26], SOFT = [.16, .3, .52, .78, .96, 1.05, 1, .92, .8, .68, .52]; // lightness and color strength of each step
const lab = c => {
  const [r, g, b] = rgb(c).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
};
const unlab = (L, a, b) => {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
};
const shades = c => {
  const [L, a, b] = lab(c), at = LIGHT.reduce((k, v, i) => Math.abs(v - L) < Math.abs(LIGHT[k] - L) ? i : k, 0);
  return LIGHT.map((l, i) => {
    if (i === at) return c;
    let k = SOFT[i] / SOFT[at], v;
    do { v = unlab(l, a * k, b * k); k *= .97; } while (v.some(x => x < -.0005 || x > 1.0005) && k > .01); // soften until a screen can show it
    return '#' + v.map(x => { x = Math.min(1, Math.max(0, x)); return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055)).toString(16).padStart(2, '0'); }).join('').toUpperCase();
  });
};
const ramps = own => own.map((c, i) => [['main', 'second'][i] || 'color-' + (i + 1), shades(c)]);
const shadeRows = (l, pre = '') => l.shades.flatMap(([n, all]) => all.map((c, i) => [pre + n + '-' + STEPS[i], c]));
const shadeMap = (l, end, wrap = c => c) => Object.fromEntries(l.shades.map(([n, all]) => [n.replace('-', '') + end, Object.fromEntries(all.map((c, i) => [STEPS[i], wrap(c)]))]));
// Everything a page needs for one mode: [palette, colors 3 to 8]. The header takes the second color, or stays plain.
const theme = (list, t, night) => {
  const p = palette(list[0], list[1], night), ex = list.slice(2).map((_, i) => extra(list, i + 2));
  if (!t.bar) Object.assign(p, { surface: p.bg, 'on-surface': p.dark });
  else if (list[1]) { p.surface = extra(list, 1); p['on-surface'] = textOn(p.surface); }
  return [p, night ? ex.map(c => lighten(c, p.bg, 3)) : ex];
};
// Type, corners, spacing and shadows: { head, body, size, hw, bw, lh, ls, r, btn, bs, pill, space, shadow }. bs is the button height in px at normal spacing. ls is letter spacing in em, btn is the look of the main button. hw and bw are heading and body weight, lh is the line height of body text. space multiplies the normal gaps, shadow is how dark shadows are (0 to 1). size is body text in px, r is the corner of buttons and inputs in px. line is the border width in px, bar is 1 when the header uses the second color. box, card, table, menu, dialog and tabs pick another look for that part, empty means the library's own.
const fonts = { 'Hanken Grotesk': 0, Inter: 0, Geist: 0, 'DM Sans': 0, Roboto: 0, Poppins: 0, Montserrat: 0, Nunito: 0, 'Space Grotesk': 0, 'Playfair Display': 1, Lora: 1, Merriweather: 1, 'Source Serif 4': 1, 'System font': 0 }; // 1 = serif
const family = f => f === 'System font' ? 'system-ui, sans-serif' : `"${f}", ${fonts[f] ? 'serif' : 'sans-serif'}`;
const fontLink = t => { const own = [...new Set([t.head, t.body])].filter(f => f !== 'System font'); return own.length ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${own.map(f => 'family=' + f.replace(/ /g, '+') + `:wght@${[...new Set([400, 600, 700, t.hw, t.bw])].sort().join(';')}&`).join('')}display=swap">` : ''; };
const rem = (t, px) => +(px * t.size / 256).toFixed(4) + 'rem'; // px as drawn at 16px body text
const px = n => +n.toFixed(2) + 'px', card = t => px(t.r * 1.75); // 1.75 is the card to button ratio shadcn/ui uses
const headings = (t, h = [40, 32, 28, 24, 20, 16]) => `h1, h2, h3, h4, h5, h6 { font-family: ${family(t.head)}; font-weight: ${t.hw}; line-height: 1.2; letter-spacing: ${t.ls}em; }\n` + h.map((n, i) => `h${i + 1} { font-size: ${rem(t, n)}; }`).join('\n');
const textSizes = (t, base) => Object.entries({ xs: 12, sm: 14, [base]: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48 }).map(([k, n]) => [k, rem(t, n)]);
const lines = t => Object.entries({ xs: 1.33, sm: 1.43, base: 1.5, lg: 1.55 }).map(([k, n]) => [k, String(+(n * t.lh / 1.5).toFixed(2))]); // Tailwind's and Chakra's own line heights for body text, scaled; larger sizes stay tight for headings
const radii = t => Object.entries({ xs: .25, sm: .75, md: 1, lg: 1.25, xl: 1.75, '2xl': 2.25, '3xl': 2.75 }).map(([k, n]) => [k, px(t.r * n)]);
const gap = (t, n) => px(n * t.space), unit = (t, n) => +(n * t.space / 4).toFixed(4) + 'rem'; // unit(1) is 4px at normal spacing
const shadows = t => Object.fromEntries(Object.entries({ xs: [1, 2], sm: [1, 3], md: [4, 12], lg: [12, 32], xl: [16, 40], '2xl': [24, 56] }).map(([k, [y, blur]]) => [k, t.shadow ? `0 ${y}px ${blur}px rgb(0 0 0 / ${t.shadow})` : '0 0 #0000'])); // not "none": libraries join shadows in a list
const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(255 * (v + (rgb(b)[i] - v) * k)).toString(16).padStart(2, '0')).join('').toUpperCase();
// Main button. Its text is made readable on the hover color, which is always the harder of the two.
const button = (p, t) => {
  if (t.btn === 'solid') return { bg: p.accent, text: p.on, line: p.accent, hover: p.hover };
  const soft = t.btn === 'soft', hover = soft ? mix(p.border, p.dark, .12) : p.border, text = darken(...hsl(p.link), hover, 4.5, lum(hover) < .2 ? .01 : -.01);
  return { bg: soft ? p.border : p.bg, text, line: soft ? p.border : text, hover };
};
const corner = t => t.pill < 0 ? 0 : t.pill ? 999 : t.r; // -1 is square
const btnText = t => ({ 32: 14, 40: 16, 48: 18 })[t.bs], tall = t => Math.max(t.bs * t.space, t.size * 1.75), wide = t => gap(t, t.bs * .4); // tall enough for the text even with compact spacing
const buttonRows = (p, t) => { const b = button(p, t); return [['button', b.bg, 'main button'], ['on-button', b.text, 'text on it'], ['button-border', b.line, 'its border'], ['button-hover', b.hover, 'its hover']]; };
const buttonCss = 'background-color: var(--button); color: var(--on-button); border: 1px solid var(--button-border);';
const basic = { head: 'Hanken Grotesk', body: 'Hanken Grotesk', size: 16, hw: 700, bw: 400, lh: 1.5, ls: 0, space: 1, r: 8, btn: 'solid', bs: 40, pill: 0, shadow: .08, line: 1, bar: 1, box: '', card: '', table: '', menu: '', dialog: '', tabs: '' };
// Ready styles: name, what it suits, brand and second color, and what differs from basic.
const styles = [
  ['Simple', 'Most websites', ['#2563EB', '#1F2937'], { head: 'Inter', body: 'Inter' }],
  ['Friendly', 'Food, kids, community', ['#C2410C', '#0B7285'], { head: 'Nunito', body: 'Nunito', r: 8, space: 1.25 }],
  ['Elegant', 'Fashion, hotels', ['#8C2F39', '#2F3E2E'], { head: 'Playfair Display', body: 'DM Sans', hw: 500, r: 0, lh: 1.7, btn: 'outline', shadow: 0 }],
  ['Bold', 'Events, sport, music', ['#E11D48', '#111111'], { head: 'Space Grotesk', body: 'Space Grotesk', r: 4, bs: 48, ls: -.02, shadow: 0 }],
  ['Calm', 'Health, wellness', ['#0F766E', '#44403C'], { head: 'Lora', body: 'Hanken Grotesk', hw: 500, r: 12, btn: 'soft', lh: 1.7 }],
  ['Compact', 'Dashboards, tools', ['#4F46E5', '#18181B'], { head: 'Geist', body: 'Geist', size: 14, hw: 600, space: .75, r: 4, bs: 32, lh: 1.35 }],
];
// Same name replaces the saved theme in place, a new name goes to the end.
const putTheme = (all, t) => all.some(x => x.name === t.name) ? all.map(x => x.name === t.name ? t : x) : [...all, t];
const steps = (t, list) => list.map(n => [n, unit(t, n)]);
const block = (sel, rows) => `${sel} {\n${rows.map(([n, v]) => `  --${n}: ${v};`).join('\n')}\n}`;
const twTheme = (t, more = []) => block('@theme', [['font-sans', family(t.body)], ['font-heading', family(t.head)], ...textSizes(t, 'base').map(([k, v]) => ['text-' + k, v]), ...lines(t).map(([k, v]) => [`text-${k}--line-height`, v]), ['spacing', unit(t, 1)], ...Object.entries(shadows(t)).map(([k, v]) => ['shadow-' + k, v]), ...more]) + '\n\n@layer base {\n  body { font-size: var(--text-base); font-weight: ' + t.bw + '; line-height: ' + t.lh + '; letter-spacing: ' + t.ls + 'em; }\n  h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); font-weight: ' + t.hw + '; line-height: 1.2; letter-spacing: ' + t.ls + 'em; }\n}';

// CSS for changed borders and parts, as [selector, rules]. Each library gives its selectors (s) and its names for the theme colors (v). Nothing changed gives nothing.
const parts = (t, s, v) => {
  const out = [], add = (sel, css) => sel && out.push([sel, css]), tint = t.card === 'tint', back = tint ? v.bg : v.border, thin = `1px solid ${v.border}`;
  if (t.line !== 1) add([s.card, s.menu, s.dialog].join(', '), { border: t.line ? `2px solid ${v.border}` : '0' });
  if (t.line === 2) add(s.edge, { 'border-width': '2px' });
  if (t.card) add(s.card, { border: '0', 'box-shadow': 'none', ...(tint && { 'background-color': v.border, [v.muted]: v.dark }) });
  if (t.box === 'fill') { add(s.box, { 'background-color': back }); add(s.calm, { 'border-color': 'transparent' }); }
  if (t.box === 'under') { add(s.box, { 'border-radius': '0' }); add(s.edge, { 'border-width': '0 0 2px', 'border-radius': '0' }); }
  if (t.table === 'stripe') { add(s.cell, { 'border-bottom': '0' }); add(s.stripe, { 'background-color': back }); if (tint) add(s.stripe.replace(/odd|even/, m => m === 'odd' ? 'even' : 'odd'), { 'background-color': v.border }); }
  if (t.table === 'tight') add(s.cell, { padding: '5px 8px' });
  if (t.menu === 'lines') add(s.next, { 'border-top': thin, 'border-radius': '0' });
  if (t.menu === 'tight') add(s.item, { 'min-height': '34px', 'padding-block': '4px' });
  if (t.dialog === 'center') { add(s.dialog, { 'text-align': 'center' }); add(s.foot, { 'justify-content': 'center', 'text-align': 'center' }); }
  if (t.dialog === 'wide') { add(s.foot, { display: 'flex', gap: '8px' }); add(s.foot + ' > *', { flex: '1' }); }
  if (t.tabs) {
    const fill = t.tabs === 'fill';
    add(s.tabs, { gap: '4px', height: 'auto', border: '0', ...(fill && { 'background-color': v.border, padding: '4px', 'border-radius': px(t.r) }) });
    add(s.tab, { border: fill ? '0' : thin, 'border-radius': px(t.r), margin: '0', padding: '6px 14px', 'background-color': 'transparent', color: v.dark });
    add(s.on, fill ? { 'background-color': v.bg } : { 'border-color': v.dark });
    add(s.ink, { display: 'none' });
  }
  return out;
};
const rules = (list, end = '') => list.map(([sel, css]) => `${sel} { ${Object.entries(css).map(([k, x]) => `${k}: ${x}${end};`).join(' ')} }`).join('\n');
const plainParts = t => { // plain CSS and Tailwind have no parts of their own, so these are class names to use
  const box = ':is(input:not([type=checkbox], [type=radio], [type=range]), select, textarea)', css = rules(parts(t, { card: '.card', box, edge: box, calm: box + ':not([aria-invalid=true])', cell: ':is(th, td)', stripe: 'tbody tr:nth-child(odd) > *', menu: '.menu', item: '.menu > *', next: '.menu > * + *', dialog: '.dialog', foot: '.dialog-buttons', tabs: '.tabs', tab: '.tabs > *', on: '.tabs > :is(.active, [aria-selected=true])' }, { bg: 'var(--bg)', dark: 'var(--text)', border: 'var(--border)', muted: '--muted' }));
  return css && `\n\n/* Parts you changed. Class names to use: card, menu, dialog, dialog-buttons, tabs, active */\n${css}`;
};
const shadcnParts = { card: '[data-slot="card"]', box: ':is([data-slot="input"], [data-slot="textarea"], [data-slot="select-trigger"])', edge: ':is([data-slot="input"], [data-slot="textarea"], [data-slot="select-trigger"])', calm: ':is([data-slot="input"], [data-slot="textarea"], [data-slot="select-trigger"]):not([aria-invalid="true"], :focus-visible)', cell: ':is([data-slot="table-head"], [data-slot="table-cell"])', stripe: '[data-slot="table-body"] > [data-slot="table-row"]:nth-child(odd) > *', menu: ':is([data-slot="dropdown-menu-content"], [data-slot="select-content"])', item: '[data-slot="dropdown-menu-item"]', next: '[data-slot="dropdown-menu-item"] + [data-slot="dropdown-menu-item"]', dialog: '[data-slot="dialog-content"]', foot: '[data-slot="dialog-footer"]', tabs: '[data-slot="tabs-list"]', tab: '[data-slot="tabs-trigger"]', on: '[data-slot="tabs-trigger"]:is([data-state="active"], [data-active])' };
const bootParts = { card: '.card', box: ':is(.form-control, .form-select)', edge: ':is(.form-control, .form-select)', calm: ':is(.form-control, .form-select):not(.is-invalid, .is-valid, :focus)', cell: '.table > :not(caption) > * > *', stripe: '.table > tbody > tr:nth-child(odd) > *', menu: '.dropdown-menu', item: '.dropdown-item', next: '.dropdown-menu > li + li > .dropdown-item', dialog: '.modal-content', foot: '.modal-footer', tabs: '.nav-tabs', tab: '.nav-tabs .nav-link', on: '.nav-tabs .nav-link.active' };
const muiParts = { card: '.MuiCard-root', box: '.MuiOutlinedInput-root', edge: '.MuiOutlinedInput-notchedOutline', calm: '.MuiOutlinedInput-root:not(.Mui-error, .Mui-focused) .MuiOutlinedInput-notchedOutline', cell: '.MuiTableCell-root', stripe: '.MuiTableBody-root > .MuiTableRow-root:nth-of-type(odd) > *', menu: '.MuiMenu-paper', item: '.MuiMenuItem-root', next: '.MuiMenuItem-root + .MuiMenuItem-root', dialog: '.MuiDialog-paper', foot: '.MuiDialogActions-root', tabs: ':is(.MuiTabs-list, .MuiTabs-flexContainer)', tab: '.MuiTab-root', on: '.MuiTab-root.Mui-selected', ink: '.MuiTabs-indicator' };
const chakraBox = ':is(.chakra-input, .chakra-textarea, .chakra-select__trigger, .chakra-native-select__field)';
const chakraParts = { card: '.chakra-card__root', box: chakraBox, edge: chakraBox, calm: chakraBox + ':not([aria-invalid=true], [data-invalid], :focus-visible)', cell: ':is(.chakra-table__cell, .chakra-table__columnHeader)', stripe: '.chakra-table__body > .chakra-table__row:nth-of-type(odd) > *', menu: ':is(.chakra-menu__content, .chakra-select__content)', item: '.chakra-menu__item', next: '.chakra-menu__item + .chakra-menu__item', dialog: '.chakra-dialog__content', foot: '.chakra-dialog__footer', tabs: '.chakra-tabs__list', tab: '.chakra-tabs__trigger', on: '.chakra-tabs__trigger[aria-selected=true]', ink: '.chakra-tabs__indicator, .chakra-tabs__trigger::before' };
const antBox = ':is(.ant-input, .ant-input-affix-wrapper, .ant-input-number, .ant-picker, .ant-select-selector)';
const antParts = { card: '.ant-card', box: antBox, edge: antBox, calm: antBox + ':not(:focus, :focus-within, [class*=status-error], [class*=status-error] *)', cell: '.ant-table-cell', stripe: '.ant-table-tbody > tr:nth-child(odd) > td', menu: '.ant-dropdown-menu', item: '.ant-dropdown-menu-item', next: '.ant-dropdown-menu-item + .ant-dropdown-menu-item', dialog: ':is(.ant-modal-content, .ant-modal-container)', foot: '.ant-modal-footer', tabs: '.ant-tabs-nav-list', tab: '.ant-tabs-tab', on: '.ant-tabs-tab.ant-tabs-tab-active', ink: '.ant-tabs-ink-bar, .ant-tabs-nav::before' };
const antCss = ([p], t) => rules(parts(t, antParts, { bg: p.bg, dark: p.dark, border: p.border, muted: 'color' }), ' !important');

// Exports. `looks` is { light: [palette, extra colors], dark: [...], shades: [[name, 11 colors], ...] }.
const cssVars = (sel, mode, rows) => `${sel} {\n  color-scheme: ${mode};\n${rows.map(([n, v, t]) => t ? `  --${n}: ${v};`.padEnd(28) + `/* ${t} */` : `  --${n}: ${v};`).join('\n')}\n}`;
const roles = ([p, ex], t) => [['bg', p.bg, '60% page background'], ['surface', p.surface, '30% header, footer, side areas'], ['on-surface', p['on-surface'], 'text on them'], ['text', p.dark, 'main text'], ['accent', p.accent, '10% buttons'], ['on-accent', p.on, 'text on buttons'], ['accent-hover', p.hover, 'button hover'], ['link', p.link, 'links'], ['muted', p.muted, 'secondary text'], ['border', p.border, 'lines'], ...buttonRows(p, t),
  ...ex.flatMap((c, i) => [['accent-' + (i + 2), c, 'small areas, shares the 10%'], ['on-accent-' + (i + 2), textOn(c), 'text on it']])];
const plain = (looks, t) => cssVars(':root', 'light', roles(looks.light, t)) + '\n\n' + cssVars('.dark', 'dark', roles(looks.dark, t));
const js = (v, pad = '') => typeof v === 'object' ? `{\n${Object.entries(v).map(([k, x]) => `${pad}  ${/^[a-z]\w*$/i.test(k) ? k : `'${k}'`}: ${js(x, pad + '  ')},\n`).join('')}${pad}}` : v.startsWith('=') ? v.slice(1) : `'${v}'`; // a leading = means code, not text
const shadcn = ([p, ex]) => {
  const charts = [p.accent, ...ex, p.muted, p.link, p.dark, p.border].slice(0, Math.max(5, ex.length + 1));
  return [['background', p.bg], ['foreground', p.dark], ['card', p.bg], ['card-foreground', p.dark], ['popover', p.bg], ['popover-foreground', p.dark], ['primary', p.accent], ['primary-foreground', p.on], ['secondary', p.border], ['secondary-foreground', p.dark], ['muted', p.border], ['muted-foreground', darken(...hsl(p.muted), p.border, 4.5, lum(p.border) < .2 ? .01 : -.01)], ['accent', p.border], ['accent-foreground', p.dark], ['border', p.border], ['input', p.border], ['ring', p.link],
    ...charts.map((c, i) => ['chart-' + (i + 1), c]),
    ['sidebar', p.surface], ['sidebar-foreground', p['on-surface']], ['sidebar-primary', p.accent], ['sidebar-primary-foreground', p.on], ['sidebar-accent', p.accent], ['sidebar-accent-foreground', p.on], ['sidebar-border', p.surface], ['sidebar-ring', p['on-surface']]];
};
const bootstrap = ([p, ex], t) => {
  const nums = c => rgb(c).map(v => Math.round(v * 255)).join(', '), both = (n, c) => [[n, c], [n + '-rgb', nums(c)]];
  return [...both('bs-primary', p.accent), ['on-primary', p.on], ...buttonRows(p, t).map(r => r.slice(0, 2)), ...both('bs-body-bg', p.bg), ...both('bs-body-color', p.dark), ...both('bs-emphasis-color', p.dark), ...both('bs-secondary-color', p.muted), ...both('bs-secondary-bg', p.border), ...both('bs-tertiary-bg', p.border), ...both('bs-link-color', p.link), ...both('bs-link-hover-color', p.link), ['bs-border-color', p.border], ['surface', p.surface], ['on-surface', p['on-surface']],
    ...ex.flatMap((c, i) => [['accent-' + (i + 2), c], ['on-accent-' + (i + 2), textOn(c)]])];
};
const muiMain = js({ backgroundColor: 'var(--mui-palette-button-main)', color: 'var(--mui-palette-button-contrastText)', border: '1px solid var(--mui-palette-button-border)', '&:hover': { backgroundColor: 'var(--mui-palette-button-dark)' } }, '            ');
const mui = ([p, ex], t, l) => {
  const b = button(p, t);
  const one = (main, dark = main, on = textOn(main)) => ({ main, light: main, dark, contrastText: on }), [second = p.surface === p.bg ? p.muted : p.surface, ...rest] = ex;
  return { palette: { primary: one(p.accent, p.hover, p.on), secondary: one(second), link: one(p.link), button: { main: b.bg, light: b.bg, dark: b.hover, contrastText: b.text, border: b.line }, surface: one(p.surface), background: { default: p.bg, paper: p.bg }, text: { primary: p.dark, secondary: p.muted }, divider: p.border, ...Object.fromEntries(rest.map((c, i) => ['accent' + (i + 3), one(c)])), ...shadeMap(l, 'Shades') } };
};
const chakra = ({ light: [a, ax], dark: [b, bx] }, t) => {
  const v = (x, y) => ({ value: `={ _light: '${x}', _dark: '${y}' }` }), c = k => v(a[k], b[k]), x = button(a, t), y = button(b, t);
  return { brand: { solid: c('accent'), contrast: c('on'), fg: c('link'), muted: c('border'), subtle: c('border'), emphasized: c('border'), focusRing: c('link'), border: c('border') }, bg: { DEFAULT: c('bg'), panel: c('bg'), subtle: c('border'), muted: c('border') }, fg: { DEFAULT: c('dark'), muted: c('muted') }, border: { DEFAULT: c('border') }, button: { bg: v(x.bg, y.bg), text: v(x.text, y.text), line: v(x.line, y.line), hover: v(x.hover, y.hover) }, surface: { solid: c('surface'), contrast: c('on-surface') },
    ...Object.fromEntries(ax.map((c, i) => ['accent' + (i + 2), { solid: v(c, bx[i]), contrast: v(textOn(c), textOn(bx[i])) }])) };
};
// Ant's dark algorithm dims the brand and link colors, so set them again after it.
const antd = ([p], t, dark, b = button(p, t)) => ({ algorithm: dark ? `=[theme.darkAlgorithm, (seed, map) => ({ ...map, colorPrimary: '${p.accent}', colorLink: '${p.link}' })]` : '=theme.defaultAlgorithm', token: { fontFamily: family(t.body), fontSize: '=' + t.size, lineHeight: '=' + t.lh, fontWeightStrong: '=' + t.hw, borderRadius: '=' + t.r, borderRadiusSM: '=' + t.r * .75, borderRadiusLG: '=' + t.r * 1.75, sizeUnit: '=' + 4 * t.space, controlHeight: '=' + Math.max(32 * t.space, t.size * 1.75), boxShadowTertiary: shadows(t).sm, boxShadow: shadows(t).lg, boxShadowSecondary: shadows(t).md, colorPrimary: p.accent, colorPrimaryHover: p.hover, colorPrimaryActive: p.hover, colorLink: p.link, colorLinkHover: p.link, colorLinkActive: p.link, colorBgBase: p.bg, colorBgLayout: p.bg, colorBgContainer: p.bg, colorBgElevated: p.bg, colorTextBase: p.dark, colorText: p.dark, colorTextSecondary: p.muted, colorBorder: p.border, colorBorderSecondary: p.border },
  components: { Button: { ...(t.btn === 'solid' ? { primaryColor: p.on } : { colorPrimary: b.text, colorPrimaryHover: b.text, colorPrimaryActive: b.text, colorPrimaryTextHover: b.text, colorPrimaryTextActive: b.text, primaryColor: textOn(b.text), colorPrimaryBg: b.bg, colorPrimaryBgHover: b.hover, colorPrimaryBorder: b.hover }), controlHeight: '=' + tall(t), paddingInline: '=' + +(t.bs * .4 * t.space).toFixed(2), contentFontSize: '=' + +(btnText(t) * t.size / 16).toFixed(2), primaryShadow: 'none', fontWeight: '=600', borderRadius: '=' + corner(t), borderRadiusSM: '=' + corner(t), borderRadiusLG: '=' + corner(t), defaultShadow: 'none', dangerShadow: 'none' }, Layout: { headerBg: p.surface, headerColor: p['on-surface'], siderBg: p.surface, footerBg: p.bg } } });
const vals = rows => Object.fromEntries(rows.map(([k, value]) => [k, { value }]));
const libs = {
  css: ['Plain CSS', 'Paste into your main CSS file. Add class="dark" to the <html> tag for dark mode. For a button with only an icon, add class="icon-button".', (l, t) => `${plain(l, t)}\n\n/* Color shades, light to dark */\n${block(':root', shadeRows(l))}\n\n${block(':root', [['font-body', family(t.body)], ['font-heading', family(t.head)], ['text-size', rem(t, 16)], ['radius', px(t.r)], ['radius-card', card(t)], ...steps(t, [1, 2, 3, 4, 6, 8, 12]).map(([n, v]) => ['space-' + n, v]), ...['sm', 'md', 'lg'].map(k => ['shadow-' + k, shadows(t)[k]])])}\n\nbody { font-family: var(--font-body); font-size: var(--text-size); font-weight: ${t.bw}; line-height: ${t.lh}; letter-spacing: ${t.ls}em; }\nbutton, input, select, textarea { font: inherit; letter-spacing: inherit; padding: var(--space-2) var(--space-4); border-radius: var(--radius); }\nbutton { ${buttonCss} border-radius: ${px(corner(t))}; font-weight: 600; cursor: pointer; display: inline-flex; vertical-align: middle; align-items: center; justify-content: center; gap: 0.5em; min-height: ${px(tall(t))}; padding: 2px ${wide(t)}; font-size: ${rem(t, btnText(t))}; }\n.icon-button { width: ${px(tall(t))}; padding: 0; flex: none; }\nbutton svg { width: 1.25em; height: 1.25em; }\nbutton:hover { background-color: var(--button-hover); }\n${headings(t)}${plainParts(t)}`],
  shadcn: ['shadcn/ui', 'In globals.css, replace the colors and --radius in :root and .dark with these, and delete any old --font-sans line. Keep your own --destructive lines. For button size, follow the note at the end. For a button with only an icon, write size="icon".', (l, t) => `${cssVars(':root', 'light', [['radius', px(t.r * 1.25)], ...shadcn(l.light), ...buttonRows(l.light[0], t).map(r => r.slice(0, 2))])}\n\n${cssVars('.dark', 'dark', [...shadcn(l.dark), ...buttonRows(l.dark[0], t).map(r => r.slice(0, 2))])}\n\n${twTheme(t, shadeRows(l, 'color-'))}\n\n/* card, dialog and alert titles */\n[data-slot$="-title"] { font-family: var(--font-heading); font-weight: ${t.hw}; letter-spacing: ${t.ls}em; }\n\n/* buttons */\n[data-slot="button"] { font-weight: 600;${t.pill ? ` border-radius: ${px(corner(t))};` : ''} }\n[data-slot="button"].bg-primary { ${buttonCss} }\n[data-slot="button"].bg-primary:hover { background-color: var(--button-hover); }\n\n/* Button size: in components/ui/button.tsx, replace these two lines under "size":\n   default: "h-[${px(tall(t))}] px-[${wide(t)}] text-[${rem(t, btnText(t))}]",\n   icon: "size-[${px(tall(t))}]",\n*/${(x => x && '\n\n/* borders and parts you changed */\n' + x)(rules(parts(t, shadcnParts, { bg: 'var(--background)', dark: 'var(--foreground)', border: 'var(--border)', muted: '--muted-foreground' })))}`],
  tailwind: ['Tailwind CSS (v4)', 'Use as your main CSS file, then write classes like bg-accent and text-on-accent, and btn for your main button (btn btn-icon if it only has an icon). Add class="dark" to <html> for dark mode.', (l, t) => `@import "tailwindcss";\n@custom-variant dark (&:where(.dark, .dark *));\n\n${plain(l, t)}\n\n@theme inline {\n${roles(l.light, t).map(([n]) => `  --color-${n}: var(--${n});`).join('\n')}\n}\n\n${twTheme(t, [...radii(t).map(([k, v]) => ['radius-' + k, v]), ...shadeRows(l, 'color-')])}\n\n@utility btn {\n  display: inline-flex;\n  vertical-align: middle;\n  align-items: center;\n  justify-content: center;\n  gap: 0.5em;\n  min-height: ${px(tall(t))};\n  padding: 2px var(--btn-x, ${wide(t)});\n  font-size: ${rem(t, btnText(t))};\n  & svg { width: 1.25em; height: 1.25em; }\n  border-radius: ${px(corner(t))};\n  font-weight: 600;\n  ${buttonCss}\n  &:hover { background-color: var(--button-hover); }\n}\n\n@utility btn-icon {\n  --btn-x: 0px;\n  width: ${px(tall(t))};\n  flex: none;\n}${plainParts(t)}`],
  mui: ['Material UI (v6 or newer)', 'Save as theme.js and pass it to <ThemeProvider theme={theme}>, with <CssBaseline /> inside. For a button with only an icon, use <IconButton color="primary">.', (l, t) => `import { createTheme } from '@mui/material/styles';\n\nexport const theme = createTheme(${js({ cssVariables: { colorSchemeSelector: 'class' }, colorSchemes: { light: mui(l.light, t, l), dark: mui(l.dark, t, l) }, shape: { borderRadius: '=' + t.r }, spacing: '=' + 8 * t.space, shadows: `=['none', ${[['sm', 3], ['md', 5], ['lg', 16]].map(([k, n]) => `...Array(${n}).fill('${shadows(t)[k]}')`).join(', ')}]`, typography: { fontFamily: family(t.body), fontSize: '=' + t.size * 14 / 16, allVariants: { letterSpacing: t.ls + 'em' }, fontWeightRegular: '=' + t.bw, body1: { lineHeight: '=' + t.lh }, body2: { lineHeight: '=' + t.lh }, ...Object.fromEntries([40, 32, 28, 24, 20, 18].map((n, i) => ['h' + (i + 1), { fontFamily: family(t.head), fontSize: rem(t, n), fontWeight: '=' + t.hw }])) }, components: { ...(x => x && { MuiCssBaseline: { styleOverrides: '=`\n' + x + '\n`' } })(rules(parts(t, muiParts, { bg: 'var(--mui-palette-background-paper)', dark: 'var(--mui-palette-text-primary)', border: 'var(--mui-palette-divider)', muted: '--mui-palette-text-secondary' }), ' !important')), MuiLink: { defaultProps: { color: 'link.main' } }, MuiButton: { styleOverrides: { root: { boxShadow: 'none', '&:hover': { boxShadow: 'none' }, borderRadius: px(corner(t)), fontWeight: '=600', textTransform: 'none', variants: '=[{ props: { variant: \'contained\', color: \'primary\' }, style: ' + muiMain + ' }]' }, sizeMedium: { minHeight: px(tall(t)), padding: `2px ${wide(t)}`, fontSize: rem(t, btnText(t)), lineHeight: '=1.5' } } }, MuiIconButton: { styleOverrides: { root: { borderRadius: px(corner(t)), variants: '=[{ props: { color: \'primary\' }, style: ' + muiMain + ' }]' }, sizeMedium: { width: px(tall(t)), height: px(tall(t)), padding: '=0' } } }, MuiCardContent: { styleOverrides: { root: { padding: gap(t, 16) } } }, MuiCard: { styleOverrides: { root: { borderRadius: card(t) } } }, MuiDialog: { styleOverrides: { paper: { borderRadius: card(t) } } } } })});`],
  bootstrap: ['Bootstrap (5.3)', 'Load this after bootstrap.css. Add data-bs-theme="dark" to the <html> tag for dark mode. For a button with only an icon, write class="btn btn-primary btn-icon".', (l, t) => `${cssVars(':root,\n[data-bs-theme=light]', 'light', bootstrap(l.light, t))}\n\n${cssVars('[data-bs-theme=dark]', 'dark', bootstrap(l.dark, t))}

.btn-primary {
  --bs-btn-color: var(--on-button);
  --bs-btn-bg: var(--button);
  --bs-btn-border-color: var(--button-border);
  --bs-btn-hover-color: var(--on-button);
  --bs-btn-hover-bg: var(--button-hover);
  --bs-btn-hover-border-color: var(--button-border);
  --bs-btn-active-color: var(--on-button);
  --bs-btn-active-bg: var(--button-hover);
  --bs-btn-active-border-color: var(--button-border);
  --bs-btn-disabled-color: var(--on-button);
  --bs-btn-disabled-bg: var(--button);
  --bs-btn-disabled-border-color: var(--button-border);
}
.text-bg-primary { color: var(--on-primary) !important; }
.form-check-input:checked { background-color: var(--bs-primary); border-color: var(--bs-primary); }
.progress { --bs-progress-bar-bg: var(--bs-primary); --bs-progress-bar-color: var(--on-primary); }
.nav-pills { --bs-nav-pills-link-active-bg: var(--bs-primary); --bs-nav-pills-link-active-color: var(--on-primary); }
.pagination { --bs-pagination-active-bg: var(--bs-primary); --bs-pagination-active-border-color: var(--bs-primary); --bs-pagination-active-color: var(--on-primary); }
.dropdown-menu { --bs-dropdown-link-active-bg: var(--bs-primary); --bs-dropdown-link-active-color: var(--on-primary); }
.list-group { --bs-list-group-active-bg: var(--bs-primary); --bs-list-group-active-border-color: var(--bs-primary); --bs-list-group-active-color: var(--on-primary); }

${block(':root', [['bs-body-font-family', family(t.body)], ['bs-body-font-size', rem(t, 16)], ['bs-body-font-weight', t.bw], ['bs-body-line-height', t.lh], ['bs-border-radius', px(t.r)], ['bs-border-radius-sm', px(t.r * .75)], ['bs-border-radius-lg', px(t.r * 1.25)], ['bs-border-radius-xl', card(t)], ['bs-box-shadow-sm', shadows(t).sm], ['bs-box-shadow', shadows(t).md], ['bs-box-shadow-lg', shadows(t).lg]])}
.btn { letter-spacing: inherit; --bs-btn-font-weight: 600; --bs-btn-border-radius: ${px(corner(t))}; }
.btn:not(.btn-sm, .btn-lg) { --bs-btn-font-size: ${rem(t, btnText(t))}; --bs-btn-line-height: 1.5; --bs-btn-padding-y: ${px(Math.max(0, (tall(t) - 2 - btnText(t) * t.size / 16 * 1.5) / 2))}; --bs-btn-padding-x: ${wide(t)}; }
.btn.btn-icon { display: inline-flex; align-items: center; justify-content: center; width: ${px(tall(t))}; height: ${px(tall(t))}; padding: 0; }
body { letter-spacing: ${t.ls}em; }
.form-control, .form-select { font-size: ${rem(t, 16)}; padding-block: ${gap(t, 6)}; }
.modal-content, .dropdown-menu, .popover { box-shadow: var(--bs-box-shadow); }
.card { box-shadow: var(--bs-box-shadow-sm); --bs-card-spacer-y: ${gap(t, 16)}; --bs-card-spacer-x: ${gap(t, 16)}; --bs-card-cap-padding-y: ${gap(t, 8)}; --bs-card-cap-padding-x: ${gap(t, 16)}; --bs-card-border-radius: ${card(t)}; --bs-card-inner-border-radius: ${px(Math.max(0, t.r * 1.75 - 1))}; }
.modal { --bs-modal-padding: ${gap(t, 16)}; --bs-modal-border-radius: ${card(t)}; --bs-modal-inner-border-radius: ${px(Math.max(0, t.r * 1.75 - 1))}; }
${headings(t)}

/* Color shades, light to dark */
${block(':root', shadeRows(l))}${(x => x && '\n\n/* borders and parts you changed */\n' + x)(rules(parts(t, bootParts, { bg: 'var(--bs-body-bg)', dark: 'var(--bs-body-color)', border: 'var(--bs-border-color)', muted: '--bs-secondary-color' })))}`],
  chakra: ['Chakra UI (v3)', 'Save as theme.js and pass it to <ChakraProvider value={system}>. Buttons use your style automatically; for a red delete button, write variant="solid" colorPalette="red". For a button with only an icon, use <IconButton>.', (l, t) => `import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';\n\nconst config = defineConfig(${js({ globalCss: { html: { colorPalette: 'brand' }, body: { fontSize: 'md', fontWeight: String(t.bw), lineHeight: String(t.lh), letterSpacing: t.ls + 'em' }, ...Object.fromEntries(parts(t, chakraParts, { bg: 'var(--chakra-colors-bg)', dark: 'var(--chakra-colors-fg)', border: 'var(--chakra-colors-border)', muted: '--chakra-colors-fg-muted' }).map(([sel, css], i) => [' '.repeat(i) + sel, Object.fromEntries(Object.entries(css).map(([k, x]) => [k.startsWith('--') ? k : k.replace(/-(.)/g, (_, c) => c.toUpperCase()), x + ' !important']))])) }, theme: { recipes: { heading: { base: { fontWeight: String(t.hw), letterSpacing: t.ls + 'em' } }, button: { base: { borderRadius: px(corner(t)), fontWeight: '600', letterSpacing: 'inherit' }, variants: { variant: { brand: { bg: 'button.bg', color: 'button.text', borderColor: 'button.line', _hover: { bg: 'button.hover' }, _expanded: { bg: 'button.hover' } } }, size: { md: { h: px(tall(t)), minW: px(tall(t)), px: wide(t), textStyle: 'none', fontSize: rem(t, btnText(t)) } } }, defaultVariants: { variant: 'brand' } } }, textStyles: vals(lines(t).map(([k, lineHeight]) => [k === 'base' ? 'md' : k, { fontSize: k === 'base' ? 'md' : k, lineHeight }])), tokens: { colors: shadeMap(l, '', value => ({ value })), fonts: { heading: { value: family(t.head) }, body: { value: family(t.body) } }, fontSizes: vals(textSizes(t, 'md')), spacing: vals(steps(t, [.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24])), sizes: vals(steps(t, [8, 9, 10, 11, 12])) }, semanticTokens: { shadows: vals(Object.entries(shadows(t))), radii: vals([['l1', px(t.r / 2)], ['l2', px(t.r)], ['l3', card(t)]]), colors: chakra(l, t) } } })});\n\nexport const system = createSystem(defaultConfig, config);`],
  antd: ['Ant Design (v5 or newer)', 'Save as theme.js, then use <ConfigProvider theme={light}> or theme={dark}. For a button with only an icon, write <Button icon={<PlusOutlined />} />.', (l, t) => (t.btn === 'solid' ? '' : `// Main button: <Button color="primary" variant="${t.btn === 'soft' ? 'filled' : 'outlined'}"> (antd 5.21 or newer)\n`) + `import { theme } from 'antd';\n\nexport const light = ${js(antd(l.light, t))};\n\nexport const dark = ${js(antd(l.dark, t, true))};${l.light[1].length ? `\n\n// Your other colors, for tags, charts and small areas.\nexport const accents = ${js(Object.fromEntries(['light', 'dark'].map(m => [m, Object.fromEntries(l[m][1].flatMap((c, i) => [['accent' + (i + 2), c], ['onAccent' + (i + 2), textOn(c)]]))])))};` : ''}\n\n// Color shades, light to dark.\nexport const shades = ${js(shadeMap(l, ''))};${antCss(l.light, t) && `\n\n// Borders and parts you changed. Put <style>{css.light}</style> (or css.dark) inside ConfigProvider.\nexport const css = {\n  light: \`\n${antCss(l.light, t)}\n\`,\n  dark: \`\n${antCss(l.dark, t)}\n\`,\n};`}${t.head === t.body && t.bw === 400 && !t.ls ? '' : `\n\n// Ant Design has no setting for heading font, body weight or letter spacing. Add these lines to your CSS file:\n// body, .ant-typography, .ant-btn { letter-spacing: ${t.ls}em; }\n// body, .ant-typography { font-weight: ${t.bw}; }\n// h1, h2, h3, h4, h5, .ant-typography:is(h1, h2, h3, h4, h5) { font-family: ${family(t.head)}; font-weight: ${t.hw}; }`}`],
};

export { parse, hsl, hex, contrast, lum, textOn, check, isCalm, extra, palette, partner, ideas, STEPS, shades, ramps, theme, fonts, family, fontLink, px, card, rem, shadows, button, corner, btnText, tall, wide, basic, styles, putTheme, parts, rules, shadcnParts, libs };
