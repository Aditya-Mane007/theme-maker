import { flushSync } from 'react-dom';
import { menu } from '../lib/settings';
import { useMaker } from '../lib/useMaker';
import Code from './Code';
import { Icon } from './Kit';
import Preview from './Preview';
import Settings from './Settings';

const top = () => { const v = document.getElementById('view'); if (v) v.scrollTop = 0; };
const Logo = () => <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="5" fill="#C2410C" /><path d="M0 14h28v9a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5z" fill="#0B7285" /><circle cx="14" cy="14" r="6" fill="#F2C14E" /></svg>;

function Header({ m }) {
  const code = m.view === 'code', names = m.saved.map(t => t.name);
  const show = view => { flushSync(() => m.ui(view === 'code' ? { view } : { view, last: view })); top(); scrollTo(0, 0); };
  return (
    <header>
      <div className="brand"><Logo /><h1>Theme maker</h1><select id="which" aria-label="Your themes" value={names.includes(m.cur) ? m.cur : ''} onChange={e => m.load(e.target.value)}><option value="">Not saved yet</option>{names.map(n => <option key={n}>{n}</option>)}</select></div>
      <div id="views" role="group" aria-label="Preview">{[['own', menu.find(g => g[0] === m.tab)[1]], ['app', 'App'], ['web', 'Website'], ['parts', 'Components']].map(([v, name]) => <button key={v} data-v={v} aria-pressed={v === m.view} onClick={() => show(v)}>{name}</button>)}</div>
      <div className="tools">
        <button className="sq" id="undo" aria-label="Undo" disabled={!m.canUndo} onClick={() => m.step(-1)}><Icon size={20} d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></button>
        <button className="sq" id="redo" aria-label="Redo" disabled={!m.canRedo} onClick={() => m.step(1)}><Icon size={20} d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" /></button>
        <button className="sq" id="mode" aria-label="Dark mode" aria-pressed={m.mode === 'dark'} onClick={() => m.ui({ mode: m.mode === 'dark' ? 'light' : 'dark' })}><Icon size={20} d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></button>
        <button id="getcode" data-v="code" onClick={() => show(code ? m.last : 'code')}>{code ? 'Back to design' : 'Get code'}</button>
      </div>
    </header>
  );
}

export default function ThemeMaker() {
  const m = useMaker();
  return <>
    <Header m={m} />
    <div className="cols" id="cols" hidden={m.view === 'code'}><Settings m={m} top={top} /><Preview m={m} /></div>
    {m.view === 'code' && <Code m={m} />}
  </>;
}
