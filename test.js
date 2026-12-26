// Run: node test.js
import assert from 'node:assert/strict';
import { parse, hsl, hex, contrast, check, palette, partner, isCalm, extra, ideas, libs, textOn, fonts, family, fontLink, button, styles, basic, putTheme, theme, ramps, shades, STEPS, parts, shadcnParts, lum } from './lib/theme.js';
import { clean, opts, pages } from './lib/settings.js';

assert.equal(contrast('#000000', '#FFFFFF').toFixed(2), '21.00');
assert.equal(parse('f00'), '#FF0000');
assert.equal(parse('#12'), null);
const c = check('#E11D48', '#16A34A');
assert(c.hue && !isCalm(['#E11D48', '#16A34A'], 1) && !c.readable && c.ratio.toFixed(1) === '1.4');
assert(!check('#FF0000', '#80FF00').hue); // 90 degrees apart

// 3 degrees of slack: hex rounding can nudge a hue that sits exactly on a limit.
const nearOk = k => k.hue || k.gap <= 43 || (k.gap >= 107 && k.gap <= 133) || k.gap >= 137;
const steps = [0, 51, 102, 153, 204, 255], all = [];
for (const r of steps) for (const g of steps) for (const b of steps) all.push('#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase());
for (const a of all) {
  assert.equal(hex(...hsl(a)), a);
  for (const d of [30, 120, 150, 180]) {
    const p = partner(a, d), k = check(a, p);
    assert(k.hue && isCalm([a, p], 1) && (k.neutral === (Math.max(...[1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16))) === Math.min(...[1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16))))), `partner ${a} +${d} = ${p} ${JSON.stringify(k)}`);
  }
  for (const { name, list } of ideas(a)) list.slice(1).forEach((c, i) => assert(isCalm(list, i + 1) && nearOk(check(a, c)), `idea ${name} ${list}`));
  for (const b of all) {
    const fixed = [a, '#FF0000', b];
    fixed[2] = extra(fixed, 2);
    assert(isCalm(fixed, 2) && nearOk(check(a, fixed[2])), `extra ${a} ${b} ${fixed[2]}`);
    for (const night of [false, true]) {
      const p = palette(a, b, night), ok = (x, y, min) => contrast(p[x], p[y]) >= min;
      assert(ok('dark', 'bg', 7) && ok('muted', 'bg', 4.5) && ok('on', 'accent', 4.5) && ok('on', 'hover', 4.5) && ok('link', 'bg', 4.5)
        && ok('dark', 'border', 4.5) && ok('on-surface', 'surface', 7) && (!night || ok('accent', 'bg', 3)), `palette ${a} ${b} ${night} ${JSON.stringify(p)}`);
      assert(Object.values(p).every(v => /^#[0-9A-F]{6}$/.test(v)));
    }
  }
}
// Exports: every color is present, CSS braces match, JS ones run with stub imports.
for (const n of [1, 2, 4, 8]) {
  const list = ['#E11D48', '#16A34A', '#F59E0B', '#2563EB', '#111111', '#FFFFFF', '#7C3AED', '#FACC15'].slice(0, n);
  const type = { ...basic, ...(n === 1 ? { head: 'System font', body: 'System font', size: 14, r: 0, hw: 500, bw: 400, lh: 1.35, ls: -.02, btn: 'solid', bs: 32, pill: 0, space: .75, shadow: 0, bar: 0 } : { head: 'Lora', body: 'DM Sans', size: 18, r: 12, hw: 600, bw: 500, lh: 1.7, ls: .03, btn: n === 2 ? 'soft' : 'outline', bs: 48, pill: 1, space: 1.25, shadow: .3, line: 2, box: 'fill', card: 'tint', table: 'stripe', menu: 'lines', dialog: 'wide', tabs: 'fill' }) };
  const looks = { light: theme(list, type), dark: theme(list, type, true), shades: ramps(list) };
  for (const [k, [, how, make]] of Object.entries(libs)) {
    const out = make(looks, type);
    for (const [name, range] of looks.shades) for (const c of range) assert(out.includes(c), `${k} ${n} lacks shade ${name} ${c}`);
    assert.equal(/2px solid/.test(out) && /nth-(child|of-type)\(odd\)/.test(out), n > 1, 'parts ' + k); // changed parts are exported, unchanged ones add nothing
    assert(how && !/undefined|NaN|\[object/.test(out), k + n);
    assert(out.includes(family(type.head)) && out.includes(family(type.body)) && (n === 1 || /\b12(px|,)|15px/.test(out)), 'type ' + k);
    assert(out.includes(n === 1 ? '0 0 #0000' : '0 4px 12px rgb(0 0 0 / 0.3)'), 'shadow ' + k);
    assert((n === 1 ? /0\.1875rem|spacing: 6,|sizeUnit: 3,|spacer-x: 12px/ : /0\.3125rem|spacing: 10,|sizeUnit: 5,|spacer-x: 20px/).test(out), 'space ' + k);
    assert(out.includes(type.ls + 'em') && (n === 1 || /\b999\b|999px/.test(out)), 'letters or pill ' + k);
    assert((n === 1 ? /\b24\.5(px|,)/ : /\b60(px|,)/).test(out) && (n === 1 ? /\b9\.6(px|,)/ : /\b24(px|,)/).test(out), 'button size ' + k);
    for (const m of ['light', 'dark']) for (const c of Object.values(button(looks[m][0], type))) assert(out.includes(c), `${k} button ${c}`);
    for (const v of [type.hw, type.bw, type.lh]) assert(new RegExp(`\\b${v}\\b`).test(out) || (k === 'antd' && v === 400), `${k} lacks ${v}`);
    for (const m of ['light', 'dark']) for (const c of [looks[m][0].bg, looks[m][0].dark, looks[m][0].accent, looks[m][0].on, looks[m][0].link, looks[m][0].surface, ...(k === 'antd' && m === 'dark' ? [] : looks[m][1])]) assert(out.includes(c) || (k === 'antd' && c === looks[m][0].on), `${k} ${n} lacks ${m} ${c}`);
    if (/^import /m.test(out)) new Function('createTheme', 'theme', 'defineConfig', 'createSystem', 'defaultConfig', '{' + out.replace(/^import.*$/gm, '').replace(/^export /gm, '') + '\n}')(x => x, {}, x => x, x => x, {});
    else assert.equal(out.split('{').length, out.split('}').length, k);
  }
}
for (const a of all) for (const night of [false, true]) {
  for (const b of ['#808080', '#FFFFFF', a]) for (const btn of ['solid', 'soft', 'outline']) {
    const p = palette(a, b, night), x = button(p, { btn });
    assert(contrast(x.text, x.bg) >= 4.5 && contrast(x.text, x.hover) >= 4.5, `button ${btn} ${a} ${b} ${night} ${JSON.stringify(x)}`);
  }
  const p = palette(a, a, night), out = libs.shadcn[2]({ light: [p, []], dark: [p, []], shades: [] }, { ...basic, head: 'Inter', body: 'Inter', size: 16, r: 8, hw: 700, bw: 400, lh: 1.5, ls: 0, btn: 'solid', bs: 40, pill: 0, space: 1, shadow: .08 });
  assert(contrast(/muted-foreground: (#\w+)/.exec(out)[1], p.border) >= 4.5, 'shadcn muted ' + a);
}
assert.equal(fontLink({ head: 'System font', body: 'System font' }), '');
assert.equal(fontLink({ head: 'Lora', body: 'Lora', hw: 500, bw: 400 }).split('family=').length, 2);
assert(fontLink({ head: 'Lora', body: 'Lora', hw: 500, bw: 400 }).includes('400;500;600;700&display'));
for (const [n, , l, own] of styles) assert(l.every(c => parse(c) === c) && Object.keys(own).every(k => k in basic) && own.head in fonts && own.body in fonts, 'style ' + n);
assert.deepEqual(putTheme([{ name: 'a', v: 1 }, { name: 'b' }], { name: 'a', v: 2 }), [{ name: 'a', v: 2 }, { name: 'b' }]);
assert.equal(putTheme([{ name: 'a' }], { name: 'c' }).at(-1).name, 'c');
// Shades: your color stays in, every step is darker than the one before, and text on it is readable.
for (const a of all) {
  const s = shades(a);
  assert(s.length === 11 && s.includes(a) && s.every(c => /^#[0-9A-F]{6}$/.test(c) && contrast(c, textOn(c)) >= 4.5), 'shades ' + a);
  s.slice(1).forEach((c, i) => assert(lum(c) < lum(s[i]) || c === a || s[i] === a, `shades ${a} step ${STEPS[i + 1]}`));
}
for (const a of all) for (const b of all) for (const night of [false, true]) for (const bar of [0, 1]) {
  const [p] = theme([a, b], { ...basic, bar }, night);
  assert(contrast(p.surface, p['on-surface']) >= 4.5, `header ${a} ${b} ${night}`);
}
// Parts: the default adds no CSS, and every other choice adds some.
const v = { bg: 'a', dark: 'b', border: 'c', muted: '--d' };
assert.equal(parts(basic, shadcnParts, v).length, 0);
for (const [k, list] of Object.entries({ line: [0, 2], box: ['fill', 'under'], card: ['flat', 'tint'], table: ['stripe', 'tight'], menu: ['lines', 'tight'], dialog: ['center', 'wide'], tabs: ['box', 'fill'] }))
  for (const x of list) assert(parts({ ...basic, [k]: x }, shadcnParts, v).length, k + ' ' + x);
// Saved work: damaged values fall back to safe ones, good ones are kept.
assert.equal(clean(null), null);
assert.equal(clean({ list: ['nope', 5] }), null);
const kept = clean({ list: ['#c2410c', 'nope'], own: ['#123456'], type: { r: 12, bs: 999, head: 'Comic' }, from: 99 });
assert.deepEqual([kept.list, kept.own, kept.from, kept.type.r, kept.type.bs, kept.type.head], [['#C2410C'], ['#C2410C'], 0, 12, basic.bs, basic.head]);
// Pages: every setting can be reached, and no page lists one that does not exist.
assert.deepEqual([...new Set(pages.flatMap(p => p.keys))].sort(), Object.keys(opts).sort());
console.log('ok', all.length ** 2, 'pairs, light and dark');
