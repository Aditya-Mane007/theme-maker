import { useState } from 'react';
import { STEPS, check, contrast, isCalm, parse, styles, textOn } from '../lib/theme';
import { colorName, design, hints, opts, pages, word } from '../lib/settings';
import CopyButton from './CopyButton';
import { Icon, plus } from './Kit';

export const down = 'M6 9l6 6 6-6';
export const Swatches = ({ colors }) => <i className="k-sw">{colors.map((c, i) => <b key={i} style={{ background: c }} />)}</i>;
export const good = ['page backgrounds', 'cards and rows', 'badges and hover', 'borders and lines', 'charts, small art', 'icons, large text', 'main buttons', 'button hover', 'text on light shades', 'headings', 'dark backgrounds'];

function StylePanel({ m }) {
  const [text, setText] = useState('#0F766E'), color = parse(text);
  return <>
    <form className="k-s" onSubmit={e => { e.preventDefault(); if (color) m.startFrom(color); }}>
      <h2>Styles</h2>
      <div className="k-f"><label htmlFor="own">Your own color</label><div className="k-hex"><input type="color" aria-label="Pick your color" value={(color || '#000000').toLowerCase()} onChange={e => setText(e.target.value.toUpperCase())} /><input id="own" type="text" maxLength={7} spellCheck={false} autoComplete="off" aria-invalid={!color || undefined} value={text} onChange={e => setText(e.target.value)} /></div></div>
      <button className="k-b wide" disabled={!color}>Start from this color</button>
    </form>
    <section className="k-s"><h3>Not sure?</h3><p>Get a random theme whose colors go together.</p><button className="k-b wide" onClick={m.generate}>Generate a theme</button></section>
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
    <section className="k-s">
      <h3 aria-live="polite">{!rows.length ? 'One color plus grays always works' : bad ? `${bad} of ${rows.length} ${bad > 1 ? 'need' : 'needs'} a fix, done in the palette` : 'Yes, these go together'}</h3>
      <details hidden={!rows.length}><summary>See why</summary><dl>{rows.map(r => <div key={r.name}><dt>{r.name} {r.c}<span>{r.ok ? '✓ Good' : '✕ Needs a fix'}</span></dt><dd>{r.text}</dd></div>)}</dl></details>
    </section>
  );
}

function ColorPanel({ m }) {
  return <>
    <section className="k-s">
      <div className="k-sh"><h2>Colors</h2>{m.isOff('colors') && <button className="k-b" onClick={m.resetColors}>Reset</button>}</div>
      {m.list.map((c, i) => {
        const name = colorName(i), low = name.toLowerCase(), draft = m.draft?.i === i ? m.draft : null, on = i === m.pick, all = m.looks.shades[i][1], k = all.indexOf(c);
        return (
          <div key={i}>
            <div className="k-c">
              <button id={'n' + i} aria-expanded={on} onClick={() => m.selectColor(i)}>{name}</button>
              <div className="k-hex">
                <input type="color" aria-label={'Pick ' + low} value={c.toLowerCase()} onChange={e => m.setColor(i, e.target.value)} />
                <input type="text" maxLength={7} spellCheck={false} autoComplete="off" aria-label={name + ' as a code'} aria-describedby="err" aria-invalid={draft?.bad || undefined}
                  value={draft ? draft.text : c} onChange={e => m.setColor(i, e.target.value, true)} onBlur={m.endTyping} onKeyDown={e => e.key === 'Enter' && m.endTyping()} />
              </div>
              <CopyButton key={c} text={c} className="k-sq" aria-label={'Copy ' + low} icon="M9 9h11v11H9zM5 15H4V4h11v1" />
            </div>
            {on && <>
              <div className="k-ramp">{all.map((s, n) => <button key={n} aria-label={`${name} ${STEPS[n]}, good for ${good[n]}`} aria-pressed={n === k} style={{ background: s, color: textOn(s) }} onClick={() => m.setShade(i, s)}>{STEPS[n]}</button>)}</div>
              <p className="k-used" aria-live="polite">{STEPS[k]}, used for {i > 1 ? 'tags and charts' : i ? m.type.bar ? 'the header and footer' : 'nothing yet, the header is plain' : 'buttons and links'}. {textOn(c) === '#FFFFFF' ? 'White' : 'Black'} text on it, {(Math.floor(contrast(c, textOn(c)) * 10) / 10).toFixed(1)}:1.</p>
            </>}
          </div>
        );
      })}
      <p id="err" role="alert">{m.draft?.bad ? 'That isn’t a hex color. Use a form like #2563EB.' : ''}</p>
      <div className="k-row"><button className="k-b" disabled={m.full} onClick={m.addColor}><Icon size={14} d={plus} />Add a color</button>{m.pick > 0 && <button className="k-b" aria-label={'Remove ' + colorName(m.pick).toLowerCase()} onClick={m.removeColor}>Remove</button>}</div>
    </section>
    <Verdict list={m.list} />
    <section className="k-s">
      <h3>Suggested palettes</h3>
      <div className="k-pals">{m.picks.map(p => <button key={p.name} className="k-pal" aria-pressed={m.same(p.list)} onClick={() => m.usePalette(p.list)}><Swatches colors={p.list} /><span>{p.name}<small>{p.why}</small></span></button>)}</div>
      {m.mine && m.picks.some(p => m.same(p.list)) && <button className="k-b wide" onClick={m.backToMine}>Back to my colors</button>}
    </section>
  </>;
}

const Field = ({ m, k }) => (
  <div className="k-f">
    <span><label htmlFor={'o-' + k}>{opts[k][0]}</label>{m.isOff(k) && <button className="k-sq" aria-label={'Reset ' + opts[k][0].toLowerCase()} title="Reset" onClick={() => m.reset(k)}><Icon size={14} d="M4 5v5h5M4.5 10a8 8 0 1 1-.5 4" /></button>}</span>
    <span className="k-sel"><select id={'o-' + k} value={m.type[k]} onChange={e => m.choose(k, e.target.value)}>{opts[k][1].map(([v]) => <option key={v} value={v}>{word(k, v)}</option>)}</select><Icon size={14} d={down} /></span>
  </div>
);

const Row = ({ name, go, children }) => <button className="k-k" onClick={go}><span>{name}</span><b>{children}</b></button>;
function Summary({ m, go }) {
  const { type } = m, style = styles[m.from][0];
  return <>
    <section className="k-s">
      <h2>Theme</h2>
      <Row name="Style" go={() => go('style')}>{style}</Row>
      {m.list.map((c, i) => <Row key={i} name={colorName(i)} go={() => { m.selectColor(i); go('color'); }}><i className="k-dot" style={{ background: c }} />{c}</Row>)}
      {[['Heading font', 'head', 'text'], ['Body font', 'body', 'text'], ['Corner radius', 'r', 'layout'], ['Shadows', 'shadow', 'layout'], ['Main button', 'btn', 'button']].map(([n, k, page]) => <Row key={k} name={n} go={() => go(page, k)}>{word(k, type[k])}</Row>)}
    </section>
    <section className="k-s">
      <h3>Changes from {style}</h3>
      {design.slice(1).map(p => <Row key={p.id} name={p.id === 'c0' ? 'Components' : p.name} go={() => go(p.id)}>{p.keys.filter(m.isOff).length}</Row>)}
    </section>
  </>;
}

// The settings on the right, for the page picked in the list.
export default function Settings({ m, go, getCode }) {
  const page = pages.find(p => p.id === m.page), keys = page.keys.filter(k => opts[k][1].length), off = keys.filter(m.isOff), next = page.part ? null : design[design.indexOf(page) + 1];
  return (
    <aside className="k-side" id="panel" aria-label="Settings">
      {!page.keys.length && <Summary m={m} go={go} />}
      {page.id === 'style' && <StylePanel m={m} />}
      {page.id === 'color' && <ColorPanel m={m} />}
      {keys.length > 0 && <section className="k-s">
        <div className="k-sh"><h2>{page.id === 'color' ? 'Where they go' : page.name}</h2>{off.length > 0 && <button className="k-b" onClick={() => m.resetAll(keys)}>Reset</button>}</div>
        {keys.map(k => <Field key={k} m={m} k={k} />)}
        {hints[page.id] && <p>{hints[page.id]}</p>}
      </section>}
      <div className="k-next"><button className="k-b wide" onClick={next ? () => go(next.id) : getCode}>Next: {next ? next.id === 'c0' ? 'Components' : next.name : 'Get code'}<Icon size={14} d="M5 12h14M13 6l6 6-6 6" /></button></div>
    </aside>
  );
}
