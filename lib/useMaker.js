import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { basic, btnText, button, card, corner, family, hex, ideas, libs, parse, partner, parts, px, putTheme, ramps, rem, rules, shadows, styles, tall, textOn, theme, wide } from './theme.js';
import { MAX, clean, colorName, menu, opts, seen } from './settings.js';

const WORK = 'theme-maker', SAVED = 'theme-maker-saved';
const systemDark = () => matchMedia('(prefers-color-scheme:dark)').matches;
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const readSaved = () => [read(SAVED)].flat().flatMap(d => { const c = clean(d); return c && typeof d.name === 'string' && d.name ? [{ name: d.name, ...c }] : []; });
const fromStyle = i => ({ list: [...styles[i][2]], own: [...styles[i][2]], type: { ...basic, ...styles[i][3] }, from: i, cur: '' });
const any = a => a[Math.floor(Math.random() * a.length)];
const same = (a, b) => a.join() === b.join();
// Undo history is { past: [snapshots], now: index }.
const snap = w => JSON.stringify({ list: w.list, own: w.own, type: w.type, from: w.from, cur: w.cur });
const commit = (h, w) => { const s = snap(w); return s === h.past[h.now] ? h : { past: [...h.past.slice(0, h.now + 1), s].slice(-100), now: Math.min(h.now + 1, 99) }; };
// Run a change, then move the keyboard focus to where it makes sense next.
const thenFocus = (change, selector) => { flushSync(change); document.querySelector(selector)?.focus(); };

const start = () => {
  const d = read(WORK), c = clean(d);
  const work = { ...(c || fromStyle(0)), cur: c && typeof d.cur === 'string' ? d.cur.slice(0, 40) : '' };
  const view = ['own', 'app', 'web', 'parts', 'code'].includes(d?.view) ? d.view : 'own', tab = menu.some(m => m[0] === d?.tab) ? d.tab : 'style';
  return { work, ui: {
    mode: ['light', 'dark'].includes(d?.mode) ? d.mode : systemDark() ? 'dark' : 'light',
    lib: Object.hasOwn(libs, d?.lib || '') ? d.lib : 'css',
    view, last: view === 'code' ? 'own' : view, tab, at: menu.find(m => m[0] === tab)[3][0],
  } };
};

// Everything the app remembers, and every change a person can make.
export function useMaker() {
  const [first] = useState(start), [night] = useState(() => +systemDark());
  const [work, setWork] = useState(first.work); // own holds the colors the shades are made from, from is the style that Reset goes back to
  const [ui, setUi] = useState(first.ui);
  const [hist, setHist] = useState(() => ({ past: [snap(first.work)], now: 0 }));
  const [saved, setSaved] = useState(readSaved);
  const [name, setName] = useState(first.work.cur);
  const [note, setNote] = useState({ text: '', back: null });
  const [picked, setPick] = useState(0);
  const [mine, setMine] = useState(null); // colors from before a suggested palette was tried
  const [draft, setDraft] = useState(null); // a color code while it is being typed
  const { list, own, type, from, cur } = work, { mode } = ui, pick = Math.min(picked, list.length - 1);

  const looks = useMemo(() => ({ light: theme(list, type), dark: theme(list, type, true), shades: ramps(own) }), [list, own, type]);

  // Undo steps are saved once changes pause, so dragging in the color picker is one step.
  useEffect(() => { const t = setTimeout(() => setHist(h => commit(h, work)), 400); return () => clearTimeout(t); }, [work]);
  useEffect(() => { try { localStorage.setItem(WORK, JSON.stringify({ ...work, mode: ui.mode, lib: ui.lib, view: ui.view, tab: ui.tab })); } catch {} }, [work, ui]);
  useEffect(() => {
    const sync = e => { if (e.key === SAVED) setSaved(readSaved()); };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);

  // The preview reads the theme from CSS variables on the page.
  useLayoutEffect(() => {
    const root = document.documentElement, dark = mode === 'dark', [p, extras] = looks[mode], all = looks.shades.map(s => s[1]), promo = (all[1] || all[0])[dark ? 8 : 9];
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
    root.dataset.mode = mode;
    for (const k in vars) root.style.setProperty('--' + k, vars[k]);
    // First in <head>, so the app's own styles win where both are equally specific.
    const css = document.getElementById('partcss') || document.head.insertBefore(Object.assign(document.createElement('style'), { id: 'partcss' }), document.head.firstChild);
    css.textContent = rules(parts(type, seen, { bg: 'var(--p-bg)', dark: 'var(--p-dark)', border: 'var(--p-border)', muted: '--p-muted' }));
  }, [looks, type, mode]);

  const edit = patch => { setWork(w => ({ ...w, ...patch })); setDraft(null); };
  const patchUi = patch => { setUi(u => ({ ...u, ...patch })); setDraft(null); };
  const open = w => { setWork(w); setName(w.cur); setDraft(null); };
  const use = w => { open(w); setPick(0); setMine(null); };

  // Settings
  const base = k => k === 'dark' ? night : { ...basic, ...styles[from][3] }[k], val = k => k === 'dark' ? +(mode === 'dark') : type[k];
  const isOff = k => k === 'colors' ? !same(styles[from][2], list) || !same(own, list) : opts[k][1].length > 0 && val(k) !== base(k);
  const put = (k, v) => k === 'dark' ? patchUi({ mode: v ? 'dark' : 'light' }) : edit({ type: { ...type, [k]: v } });
  const choose = (k, text) => { put(k, opts[k][1].find(([v]) => String(v) === text)[0]); setUi(u => ({ ...u, at: k })); };
  const reset = k => thenFocus(() => put(k, base(k)), '#o-' + k);
  const resetAll = p => thenFocus(() => {
    const keys = menu.find(m => m[0] === p)[3], t = { ...type };
    for (const k of keys) if (k in t) t[k] = base(k);
    if (keys.includes('dark')) patchUi({ mode: night ? 'dark' : 'light' });
    if (keys.includes('colors')) setMine(null);
    edit({ type: t, ...(keys.includes('colors') && { list: [...styles[from][2]], own: [...styles[from][2]] }) });
  }, `[data-p=${p}] select`);

  // Colors
  const picks = useMemo(() => ideas(own[0]), [own]);
  const swap = (a, i, v) => a.map((x, j) => j === i ? v : x);
  const setColor = (i, text, typing) => {
    const v = parse(text);
    if (v) { edit({ list: swap(list, i, v), own: swap(own, i, v) }); setPick(i); }
    if (typing) setDraft({ i, text });
  };
  const endTyping = () => { if (draft) setDraft(parse(draft.text) ? null : { ...draft, bad: true }); };
  const selectColor = i => { setPick(i); setDraft(null); };
  const setShade = c => edit({ list: swap(list, pick, c) });
  const addColor = () => {
    const c = [180, 150, 30, 210, 330, 120, 240].map(d => partner(own[0], d, list.length > 1 ? .6 : undefined)).find(c => !list.includes(c)) || '#808080';
    thenFocus(() => { edit({ list: [...list, c], own: [...own, c] }); setPick(list.length); }, '#n' + list.length);
  };
  const removeColor = () => thenFocus(() => { const rest = (_, j) => j !== pick; edit({ list: list.filter(rest), own: own.filter(rest) }); setPick(pick - 1); }, '#n' + (pick - 1));
  const usePalette = l => { if (!picks.some(p => same(p.list, list))) setMine({ list, own }); edit({ list: [...l], own: [...l] }); };
  const backToMine = () => thenFocus(() => edit(mine), '#ideas button');

  // Undo
  const step = n => {
    const h = commit(hist, work), s = h.past[h.now + n];
    setHist(s ? { ...h, now: h.now + n } : h);
    if (s) open(JSON.parse(s));
  };
  useEffect(() => {
    const keys = e => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.target.matches('input[type=text],input[type=search],input:not([type]),textarea,input[type=email]')) return;
      const k = e.key.toLowerCase(), n = k === 'z' ? (e.shiftKey ? 1 : -1) : k === 'y' ? 1 : 0;
      if (n) { e.preventDefault(); step(n); }
    };
    addEventListener('keydown', keys);
    return () => removeEventListener('keydown', keys);
  });

  // Saved themes live under their own key, apart from the work in progress.
  const store = all => {
    try { localStorage.setItem(SAVED, JSON.stringify(all)); setSaved(all); return true; }
    catch { setNote({ text: 'This browser didn’t let me save it. Copy the code from Get code instead.', back: null }); return false; }
  };
  const save = () => {
    const n = name.trim(), all = readSaved(), old = all.some(t => t.name === n), next = { ...work, cur: n };
    if (!n || !store(putTheme(all, { name: n, list, own, type, from }))) return;
    // Saving is not an undo step: it only puts the name on the current one.
    setHist(h => { const c = commit(h, work); return { ...c, past: c.past.map((s, i) => i === c.now ? snap(next) : s) }; });
    open(next); setNote({ text: `${old ? 'Updated' : 'Saved'} “${n}”.`, back: null });
  };
  const load = n => {
    const all = readSaved(), t = all.find(t => t.name === n);
    if (!t) return setSaved(all);
    const next = { list: t.list, own: t.own, type: t.type, from: t.from, cur: t.name };
    setHist(h => commit(commit(h, work), next)); use(next); setNote({ text: `Switched to “${n}”. Undo takes you back.`, back: null });
  };
  const remove = n => {
    const all = readSaved(), t = all.find(t => t.name === n);
    if (!t) return setSaved(all);
    if (store(all.filter(x => x !== t))) thenFocus(() => setNote({ text: `Deleted “${n}”.`, back: t }), '#putback');
  };
  const putBack = () => {
    const all = readSaved(), t = note.back;
    if (all.some(x => x.name === t.name)) return setNote({ ...note, text: `You already have another theme called “${t.name}”.` });
    if (store(putTheme(all, t))) thenFocus(() => setNote({ text: `“${t.name}” is back.`, back: null }), '#tname');
  };
  const now = JSON.stringify({ list, own, type });

  return {
    list, own, type, cur, ...ui, pick, draft, mine, picks, looks, name, note, saved,
    ui: patchUi, val, isOff, choose, reset, resetAll,
    setColor, endTyping, selectColor, setShade, addColor, removeColor, usePalette, backToMine, full: list.length >= MAX, pickName: colorName(pick), same: l => same(l, list),
    step, canUndo: hist.now > 0, canRedo: hist.now < hist.past.length - 1,
    setName, save, load, remove, putBack, isNow: t => JSON.stringify({ list: t.list, own: t.own, type: t.type }) === now,
    useStyle: i => use(fromStyle(i)),
    generate: () => { const l = any(ideas(hex(Math.random() * 360, .5 + Math.random() * .4, .35 + Math.random() * .15))).list; use({ ...fromStyle(any([...styles.keys()])), list: l, own: [...l] }); },
  };
}
