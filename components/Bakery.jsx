import { memo } from 'react';
import { B, Badge, Head, Icon, IconB, Menu, Months, OneOf, Panel, Set, heart, plus } from './Kit';

const orders = [['1042', 'Maya Ortiz', '8:30', 'Ready', '$24.50', 0], ['1043', 'Sam Lee', '8:45', 'Baking', '$6.50', 1], ['1044', 'Ines Roy', '9:00', 'New', '$18.00', 2], ['1045', 'Tom Hale', '9:15', 'Ready', '$10.50', 0], ['1046', 'Lena Park', '9:30', 'Baking', '$32.00', 1], ['1047', 'Omar Aziz', '9:45', 'New', '$19.00', 2]];
const today = [['Rye loaf', 'Ready', 0], ['Rolls', 'Baking', 1], ['Lemon cake', 'Ready', 0], ['Apple pie', 'New', 2]];

// A sample page. `at` is the part being changed, which gets an outline.
export const Bakery = memo(function Bakery({ at }) {
  const mark = (part, c = '') => ({ 'data-at': part, className: c + (part === at ? ' at' : '') });
  return (
    <div id="page">
      <div id="top"><b>Bakery</b><span>Orders for today</span></div>
      <div className="ui" id="pgb">
        <div className="full"><div><h2>Good morning, 12 orders to pack</h2><p>The first pickup is at 8:30. Rye is running low, so check the shelf before you confirm new orders.</p></div><OneOf items={['Today', 'Tomorrow', 'Done']} c={'set tabs' + (at === 'tabs' ? ' at' : '')} data-at="tabs" /></div>
        <div {...mark('card', 'tile')}><div><Head title="Loaves sold">Last 6 months</Head><Months values={[40, 58, 47, 72, 63, 94]} color={i => `var(--m${i})`} /></div></div>
        <div id="promo"><h3>Fresh bread, baked every morning</h3><p>Order before 9 and pick it up warm on your way to work.</p><B c="main">Order now</B></div>
        <div {...mark('card', 'tile')}><div><Head title="Today’s orders" />{today.map(([n, s, k]) => <Set key={n} c="between"><span>{n}</span><Badge c={'e' + k}>{s}</Badge></Set>)}</div></div>
        <div className="wide"><div {...mark('card', 'tile')}><div><div {...mark('table', 'scroll')}>
          <table><tbody>
            <tr><th>Order</th><th>Name</th><th>Pickup</th><th>Status</th><th>Total</th></tr>
            {orders.map(([id, who, when, s, total, k]) => <tr key={id}><td>#{id}</td><td>{who}</td><td>{when}</td><td><Badge c={'e' + k}>{s}</Badge></td><td>{total}</td></tr>)}
          </tbody></table>
        </div></div></div></div>
        <div className="stack">
          <div {...mark('card', 'tile')}><div><Head title="Add an order" /><label {...mark('box')}>Name<input defaultValue="Maya Ortiz" autoComplete="off" /></label><B c="main">Add order</B></div></div>
          <div {...mark('menu')}><Menu items={['Print label', 'Change pickup time', 'Send a message']} /></div>
          <div {...mark('dialog', 'shade')}><Panel c="pop"><h3>Cancel this order?</h3><p>Maya will get a message.</p><Set c="end"><B>Keep it</B><B c="main">Cancel it</B></Set></Panel></div>
        </div>
      </div>
    </div>
  );
});

export const LayoutSamples = memo(function LayoutSamples() {
  return <>
    <div><Head title="Spacing">Gaps from small to large</Head><div className="gaps">{[4, 8, 16, 24, 40].map(n => <i key={n} style={{ width: `calc(var(--d)*${n}px)`, height: `calc(var(--d)*${n * 1.5}px)` }} />)}</div></div>
    <div><Head title="Corners">Tag, button and card</Head><div className="lifts">{[['Tag', 'calc(var(--r)*.75)'], ['Button', 'var(--br)'], ['Card', 'var(--R)']].map(([n, r]) => <i key={n} style={{ borderRadius: r, borderColor: 'var(--p-muted)' }}>{n}</i>)}</div></div>
    <div><Head title="Shadows">Card, menu and dialog</Head><div className="lifts">{[['Card', 'sm'], ['Menu', 'md'], ['Dialog', 'lg']].map(([n, s]) => <i key={n} style={{ borderRadius: 'var(--r)', boxShadow: `var(--sh-${s})` }}>{n}</i>)}</div></div>
  </>;
});

export const ButtonStates = memo(function ButtonStates() {
  return [['Main', 'main'], ['Second', 'sec'], ['Outline', ''], ['Quiet', 'ghost'], ['Delete', 'del']].map(([n, c]) => <Set key={n}><small>{n}</small><B c={c}>Order now</B><B c={c + ' hov'}>Hovered</B><B c={c}><Icon d={plus} /> Add</B><IconB d={heart} label="Save" c={c} /><B c={c} disabled>Sold out</B></Set>);
});
