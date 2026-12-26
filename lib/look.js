import { basic, btnText, button, card, corner, family, parts, px, ramps, rem, rules, shadows, styles, tall, textOn, theme, wide } from './theme.js';
import { seen } from './settings.js';

export const makeLooks = (list, own, type) => ({ light: theme(list, type), dark: theme(list, type, true), shades: ramps(own) });

// The preview reads the theme from these CSS variables on the page.
export const cssVars = (looks, type, mode) => {
  const dark = mode === 'dark', [p, extras] = looks[mode], all = looks.shades.map(s => s[1]), promo = (all[1] || all[0])[dark ? 8 : 9];
  const vars = {
    head: family(type.head), body: family(type.body), t: type.size / 16, r: px(type.r), R: card(type), d: type.space, hw: type.hw, bw: type.bw, lh: type.lh, ls: type.ls + 'em',
    br: px(corner(type)), bh: px(tall(type)), bp: wide(type), bf: rem(type, btnText(type)), promo, onpromo: textOn(promo),
  };
  for (const k in p) vars['p-' + k] = p[k];
  for (const [k, v] of Object.entries(button(p, type))) vars['b-' + k] = v;
  for (const [k, v] of Object.entries(shadows(type))) vars['sh-' + k] = v;
  for (let i = 0; i < 6; i++) {
    const c = extras[i] || [p.dark, p.muted, p.border][i % 3]; // colors 3 to 8, with palette shades standing in for missing ones
    vars['e' + i] = c; vars['f' + i] = textOn(c); vars['m' + i] = all[0][dark ? 9 - i : i + 1];
  }
  return vars;
};
export const partCss = type => rules(parts(type, seen, { bg: 'var(--p-bg)', dark: 'var(--p-dark)', border: 'var(--p-border)', muted: '--p-muted' }));

// The look of a first visit, sent with the page so it is styled before the app starts.
export const firstCss = () => {
  const list = styles[0][2], type = { ...basic, ...styles[0][3] }, looks = makeLooks(list, list, type);
  const root = mode => `:root{${Object.entries(cssVars(looks, type, mode)).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
  return `${root('light')}@media(prefers-color-scheme:dark){${root('dark')}}${partCss(type)}`;
};
