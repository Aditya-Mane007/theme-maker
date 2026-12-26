import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useMaker } from '../lib/useMaker';
import Code from './Code';
import { Icon, cross, plus } from './Kit';
import Nav from './Nav';
import Preview from './Preview';
import Settings, { Swatches, down } from './Settings';

const modes = {
  system: ['System', 'M3 5h18v11H3zM8 20h8M12 16v4'],
  light: ['Light', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'],
  dark: ['Dark', 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z'],
};

function Themes({ m, go }) {
  const name = m.name.trim(), close = () => document.getElementById('themes').hidePopover();
  return (
    <section id="themes" popover="auto" className="k-pop" aria-label="Your themes">
      <h2>Your themes</h2>
      <ul>{m.saved.map(t => <li key={t.name}><button aria-pressed={m.isNow(t)} onClick={() => { m.load(t.name); close(); }}><Swatches colors={t.list} /><span>{t.name}</span></button><button className="k-sq" aria-label={'Delete ' + t.name} onClick={() => m.remove(t.name)}><Icon size={14} d={cross} /></button></li>)}</ul>
      <button className="k-b" onClick={() => { m.useStyle(0); close(); go('style'); }}><Icon size={14} d={plus} />New theme</button>
      <form className="k-save" onSubmit={e => { e.preventDefault(); m.save(); }}>
        <label htmlFor="tname">Save this one as</label>
        <input id="tname" className="k-in" maxLength={40} autoComplete="off" spellCheck={false} placeholder="My website" value={m.name} onChange={e => m.setName(e.target.value)} />
        <button className="k-b dk" disabled={!name}>{m.saved.some(t => t.name === name) ? 'Update' : 'Save'}</button>
      </form>
      <p id="note" role="status">{m.note.text}</p>
      {m.note.back && <button id="putback" className="k-b" onClick={m.putBack}>Put it back</button>}
    </section>
  );
}

export default function ThemeMaker({ live }) {
  const m = useMaker(live), [code, setCode] = useState(false);
  const go = (page, key) => {
    flushSync(() => m.ui({ page }));
    for (const id of ['view', 'panel']) document.getElementById(id).scrollTop = 0;
    if (key) document.getElementById('o-' + key)?.focus();
  };
  return <>
    <main className="k-small"><img src="/icon.svg" width="48" height="48" alt="" /><p>Theme maker works best on a desktop. Open it on your computer, or make this window wider.</p></main>
    <div className="k">
      <header className="k-top">
        <div><img src="/icon.svg" width="24" height="24" alt="" /><h1>Theme maker</h1></div>
        <div>
          <button className="k-b k-name" popoverTarget="themes"><span>{m.cur || 'Not saved yet'}</span><Icon size={14} d={down} /></button>
          <button className="k-sq" aria-label="Undo" disabled={!m.canUndo} onClick={() => m.step(-1)}><Icon size={16} d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></button>
          <button className="k-sq" aria-label="Redo" disabled={!m.canRedo} onClick={() => m.step(1)}><Icon size={16} d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" /></button>
        </div>
        <div>
          <span className="k-sel k-mode"><Icon size={16} d={modes[m.modeChoice][1]} /><select aria-label="Light or dark" value={m.modeChoice} onChange={e => m.ui({ mode: e.target.value })}>{Object.entries(modes).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}</select><Icon size={14} d={down} /></span>
          <button className="k-b dk" onClick={() => setCode(true)}>Get code</button>
        </div>
        <Themes m={m} go={go} />
      </header>
      <div className="k-main"><Nav m={m} go={go} /><Preview m={m} /><Settings key={m.page} m={m} go={go} getCode={() => setCode(true)} /></div>
      {code && <Code m={m} close={() => setCode(false)} />}
    </div>
  </>;
}
