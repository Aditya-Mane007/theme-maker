import { useState } from 'react';

// Look-alikes of the shadcn/ui parts that the preview screens are built from.
export const Icon = ({ d, size, w }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={d} strokeWidth={w} /></svg>;
export const plus = 'M12 5v14M5 12h14', cross = 'M6 6l12 12M18 6L6 18', more = 'M5 12h.01M12 12h.01M19 12h.01', chat = 'M4 5h16v11H10l-4 4v-4H4z', heart = 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', trash = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', left = 'M15 5l-7 7 7 7', right = 'M9 5l7 7-7 7';

export const B = ({ c, ...rest }) => <button type="button" className={c} {...rest} />;
export const IconB = ({ d, label, c = '', ...rest }) => <B c={'icon ' + c} aria-label={label} {...rest}><Icon d={d} w={d === more ? 4 : undefined} /></B>;
export const Set = ({ c = '', children }) => <div className={'set ' + c}>{children}</div>;
export const Panel = ({ c = '', children }) => <div className={'panel ' + c}>{children}</div>;
export const Badge = ({ c, children }) => <span className={'badge ' + c}>{children}</span>;
export const Avatar = ({ c = '', children }) => <span className={'av ' + c}>{children}</span>;
export const Bubble = ({ me, children }) => <div className={me ? 'bub me' : 'bub'}>{children}</div>;
export const Tick = ({ children, ...rest }) => <label className="tick"><input {...rest} /> {children}</label>;
export const Fold = ({ title, open, children }) => <details className="acc" open={open}><summary>{title}</summary><p>{children}</p></details>;
export const Head = ({ title, children }) => <div><h3>{title}</h3>{children && <p>{children}</p>}</div>;
export const Track = ({ label, n }) => <div className="track" role="progressbar" aria-label={label} aria-valuenow={n}><i style={{ width: n + '%' }} /></div>;
export const File = ({ name, children }) => <div className="panel set between"><span className="media">PDF</span><div className="grow"><b>{name}</b><br /><small>{children}</small></div><IconB d={cross} label={'Remove ' + name} c="ghost" /></div>;

// Items are text, '-' for a line, or [content, class].
export const Menu = ({ items, c = 'pop', find = '' }) => (
  <div className={'panel menu ' + c}>
    {items.map((item, i) => {
      if (item === '-') return <hr key={i} />;
      const [content, on] = [item].flat();
      return <B key={i} c={on} hidden={typeof content === 'string' && !content.toLowerCase().includes(find.toLowerCase())}>{content}</B>;
    })}
  </div>
);
// A row of buttons where one is on.
export const OneOf = ({ items, c = 'join', ...rest }) => {
  const [on, setOn] = useState(0);
  return <div className={c} {...rest}>{items.map((t, i) => <B key={t} aria-pressed={i === on} onClick={() => setOn(i)}>{t}</B>)}</div>;
};
export const Toggle = ({ on: first, children }) => {
  const [on, setOn] = useState(first);
  return <B aria-pressed={on} onClick={() => setOn(!on)}>{children}</B>;
};
export const Calendar = ({ onPick }) => {
  const [day, setDay] = useState(12);
  return (
    <div className="cal">
      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', '', ''].map((d, i) => <b key={i}>{d}</b>)}
      {Array.from({ length: 31 }, (_, i) => i + 1).map(d => <B key={d} aria-label={'December ' + d} aria-pressed={d === day} onClick={() => { setDay(d); onPick?.(d); }}>{d}</B>)}
    </div>
  );
};
export const Search = props => <input placeholder="Search…" autoComplete="off" {...props} />;
export const SearchMenu = ({ label, items, c }) => {
  const [find, setFind] = useState('');
  return <><Search aria-label={label} value={find} onChange={e => setFind(e.target.value)} /><Menu items={items} c={c} find={find} /></>;
};
const orders = [['Rye loaf', 'Ready', '$6'], ['Rolls', 'Baking', '$4'], ['Cake', 'Ready', '$28']];
export const Orders = ({ boxes, find = '' }) => (
  <table><tbody>
    <tr>{boxes && <th />}<th>Order</th><th>Status</th><th>Total</th></tr>
    {orders.map(r => (
      <tr key={r[0]} hidden={!r.join('').toLowerCase().includes(find.toLowerCase())}>
        {boxes && <td><input type="checkbox" aria-label={'Select ' + r[0]} defaultChecked={r[0] === 'Rolls'} /></td>}
        {r.map(c => <td key={c}>{c}</td>)}
      </tr>
    ))}
  </tbody></table>
);
export const SearchOrders = ({ label, boxes }) => {
  const [find, setFind] = useState('');
  return <><Search aria-label={label} value={find} onChange={e => setFind(e.target.value)} /><Orders boxes={boxes} find={find} /></>;
};
export const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const Months = ({ values, color }) => (
  <div className="months">{months.map((m, i) => <div key={m}><i style={{ height: values[i] + '%', background: color?.(i) }} />{m}</div>)}</div>
);
// Links in the samples lead nowhere.
export const stay = e => { if (e.target.closest('a')) e.preventDefault(); };
