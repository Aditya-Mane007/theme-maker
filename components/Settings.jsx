import { useState } from 'react';
import { flushSync } from 'react-dom';
import { check, isCalm } from '../lib/theme';
import { colorName, hints, menu, opts } from '../lib/settings';
import { Icon } from './Kit';

const Swatches = ({ colors }) => <i>{colors.map((c, i) => <b key={i} style={{ background: c }} />)}</i>;

function StylePanel({ m }) {
  const name = m.name.trim();
  return <>
    <h2>Your themes</h2>
    <form id="keep" onSubmit={e => { e.preventDefault(); m.save(); }}>
      <label htmlFor="tname">Name this theme</label>
      <input id="tname" maxLength={40} autoComplete="off" spellCheck={false} placeholder="My website" value={m.name} onChange={e => m.setName(e.target.value)} />
      <button id="save" disabled={!name}>{m.saved.some(t => t.name === name) ? 'Update' : 'Save'}</button>
    </form>
    <p id="note" role="status">{m.note.text}</p>
    {m.note.back && <button id="putback" onClick={m.putBack}>Put it back</button>}
    <ul id="saved">{m.saved.map(t => <li key={t.name}><button data-n={t.name} aria-pressed={m.isNow(t)} onClick={() => m.load(t.name)}><Swatches colors={t.list} /><span>{t.name}</span></button><button className="sq" data-del={t.name} aria-label={'Delete ' + t.name} onClick={() => m.remove(t.name)}>×</button></li>)}</ul>
    <button id="generate" onClick={m.generate}>Generate a theme</button>
  </>;
}

function Verdict({ list }) {
  const rows = list.slice(1).map((c, j) => {
    const k = check(list[0], c), calm = isCalm(list, j + 1);
    return { c, name: colorName(j + 1), ok: k.hue && calm, text: [
      k.neutral ? 'Neutrals go with any hue.' : `${Math.round(k.gap)}° from the main color${k.hue ? ', a clear distance.' : ', which can look accidental.'}`,
      calm ? '' : 'Competes with another vivid color.',
      `Contrast with the main color ${(Math.floor(k.ratio * 10) / 10).toFixed(1)}:1${k.readable ? ', fine as text on it.' : ', so not as text on it.'}`].join(' ') };
  });
  const bad = rows.filter(r => !r.ok).length;
  return (
    <div>
      <p id="verdict" aria-live="polite">{!rows.length ? 'One color plus grays always works' : bad ? `${bad} of ${rows.length} ${bad > 1 ? 'need' : 'needs'} a fix, done in the palette` : 'Yes, these go together'}</p>
      <details id="why" hidden={!rows.length}><summary>See why</summary><dl id="checks">{rows.map(r => <div key={r.name}><dt>{r.name} {r.c}<span>{r.ok ? '✓ Good' : '✕ Needs a fix'}</span></dt><dd>{r.text}</dd></div>)}</dl></details>
    </div>
  );
}

function ColorPanel({ m }) {
  return <>
    <h2>Your colors</h2>
    <div id="pair">{m.list.map((c, i) => {
      const name = colorName(i), draft = m.draft?.i === i ? m.draft : null;
      return (
        <div key={i} className={i === m.pick ? 'half on' : 'half'}>
          <input type="color" aria-label={'Pick ' + name} value={c.toLowerCase()} onChange={e => m.setColor(i, e.target.value)} />
          <button id={'n' + i} aria-pressed={i === m.pick} onClick={() => m.selectColor(i)}><span>{name}</span><Swatches colors={m.looks.shades[i][1]} /></button>
          <input type="text" id={'t' + i} maxLength={7} spellCheck={false} autoComplete="off" aria-label={name + ' as a code'} aria-describedby="err" aria-invalid={draft?.bad || undefined}
            value={draft ? draft.text : c} onChange={e => m.setColor(i, e.target.value, true)} onBlur={m.endTyping} onKeyDown={e => e.key === 'Enter' && m.endTyping()} />
        </div>
      );
    })}</div>
    <div className="two2"><button id="add" disabled={m.full} onClick={m.addColor}>Add a color</button><button id="remove" hidden={!m.pick} onClick={m.removeColor}>Remove {m.pickName.toLowerCase()}</button></div>
    <p id="err" role="alert">{m.draft?.bad ? 'That isn’t a hex color. Use a form like #2563EB.' : ''}</p>
    <Verdict list={m.list} />
    <h2>Suggested palettes</h2>
    <div id="ideas">{m.picks.map(p => <button key={p.name} aria-pressed={m.same(p.list)} onClick={() => m.usePalette(p.list)}><Swatches colors={p.list} /><span>{p.name}<small>{p.why}</small></span></button>)}</div>
    <button id="mine" hidden={!m.mine || !m.picks.some(p => m.same(p.list))} onClick={m.backToMine}>Back to my colors</button>
  </>;
}

function Field({ m, k, on }) {
  const [label, choices] = opts[k];
  return (
    <div className={on ? 'field on' : 'field'} data-f={k}>
      <div><label htmlFor={'o-' + k}>{label}</label><button className="link" data-r={k} hidden={!m.isOff(k)} aria-label={'Reset ' + label.toLowerCase()} onClick={() => m.reset(k)}>Reset</button></div>
      <span><select id={'o-' + k} name={k} value={m.val(k)} onChange={e => m.choose(k, e.target.value)}>{choices.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select><Icon size={18} d="M6 9l6 6 6-6" /></span>
    </div>
  );
}

// The left menu and the options next to it.
export default function Settings({ m, top }) {
  const [text, setText] = useState(''), find = text.trim().toLowerCase();
  const found = menu.map(([p, n, d, keys]) => [p, n, d, find ? keys.filter(k => ` ${opts[k][0]} ${opts[k][2]}`.toLowerCase().includes(' ' + find)) : keys]).filter(g => g[3].length);
  const open = (tab, at) => {
    flushSync(() => m.ui({ tab, at, view: 'own', last: 'own' }));
    top(); document.getElementById('panels').scrollTop = 0;
    document.querySelector('.field.on')?.scrollIntoView({ block: 'nearest' });
  };
  return <>
    <nav className="nav" aria-label="All settings">
      <label><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg><input type="search" id="find" aria-label="Search settings" placeholder="Search" autoComplete="off" value={text} onChange={e => setText(e.target.value)} /></label>
      <div id="none" hidden={found.length > 0}><p role="status">{found.length ? '' : `No setting called “${text.trim()}”.`}</p><button className="link" onClick={() => { flushSync(() => setText('')); document.getElementById('find').focus(); }}>Show all settings</button></div>
      <div id="menu">{found.map(([p, n, d, keys]) => <button key={p} data-t={p} aria-pressed={p === m.tab} aria-label={`${n}, ${keys.length} setting${keys.length > 1 ? 's' : ''}`} onClick={() => open(p, keys[0])}><Icon size={20} d={d} /><span>{n}</span><small>{keys.length}</small></button>)}</div>
    </nav>
    <section className="opts" id="panels" aria-label="Theme settings">
      {menu.map(([p, n, , keys]) => (
        <div key={p} data-p={p} hidden={p !== m.tab}>
          {p === 'style' && <StylePanel m={m} />}
          {p === 'color' && <ColorPanel m={m} />}
          {keys.filter(k => opts[k][1].length).map(k => <Field key={k} m={m} k={k} on={!!find && k === m.at} />)}
          {hints[p] && <p>{hints[p]}</p>}
          <button data-all={p} hidden={!keys.some(m.isOff)} onClick={() => m.resetAll(p)}>Reset {n}</button>
        </div>
      ))}
    </section>
  </>;
}
