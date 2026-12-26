import { useState } from 'react';
import { opts, pages } from '../lib/settings';
import { styles } from '../lib/theme';
import { groups } from './Gallery';
import { Icon } from './Kit';

const sizes = groups.map(g => g[1].length);
export const count = p => p.part ? sizes[p.id.slice(1) - 1] || sizes.reduce((a, b) => a + b) : p.id === 'style' ? styles.length : p.keys.length || '';

// The list on the left. The page picked here decides what the middle and the right side show.
export default function Nav({ m, go }) {
  const [text, setText] = useState(''), find = text.trim().toLowerCase(), has = s => ` ${s}`.toLowerCase().includes(' ' + find);
  const row = (p, name = p.name, note = count(p), key) => (
    <button key={p.id + name} className="k-n" aria-current={!key && p.id === m.page ? 'page' : undefined} onClick={() => { setText(''); go(p.id, key); }}><Icon size={16} d={p.d} /><span>{name}</span><small>{note}</small></button>
  );
  const hits = find ? [
    ...pages.filter(p => has(p.name)).map(p => row(p)),
    ...pages.filter(p => !p.part || p.id === 'c0').flatMap(p => p.keys.filter(k => has(opts[k][0]) || has(opts[k][2])).map(k => row(p, opts[k][0], p.name, k))),
  ] : [];
  return (
    <nav className="k-nav" aria-label="Pages">
      <div className="k-find"><svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg><input type="search" className="k-in" aria-label="Search" placeholder="Search" autoComplete="off" value={text} onChange={e => setText(e.target.value)} /></div>
      <p className="k-none" role="status">{find && !hits.length ? `Nothing called “${text.trim()}”.` : ''}</p>
      {find ? hits : ['', 'Design', 'Components', 'Examples'].map(g => <div key={g}>{g && <h2>{g}</h2>}{pages.filter(p => p.group === g).map(p => row(p))}</div>)}
    </nav>
  );
}
