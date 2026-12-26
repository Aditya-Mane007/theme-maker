import { memo } from 'react';
import { OrderTable } from './Bakery';
import { Avatar, B, Badge, Fold, Head, Icon, OneOf, Panel, Set, Track, heart, months, plus, stay } from './Kit';

// Charts are plain SVG in the theme's colors. e0 to e2 are the colors you add, or grays when there are none.
const tones = ['var(--p-accent)', 'var(--e0)', 'var(--e1)', 'color-mix(in srgb,var(--p-accent) 45%,var(--p-bg))'];
// A smooth line through values from 0 to 100, in a 100 by 100 box.
const curve = v => v.map((y, i) => { const w = 100 / (v.length - 1), mid = (i - .5) * w; return i ? `C${mid} ${100 - v[i - 1]} ${mid} ${100 - y} ${i * w} ${100 - y}` : `M0 ${100 - y}`; }).join('');
const web = v => v.map((r, i) => { const a = (i / v.length - .25) * 2 * Math.PI; return `${(100 + r * .8 * Math.cos(a)).toFixed(1)},${(100 + r * .8 * Math.sin(a)).toFixed(1)}`; }).join(' ');

const Key = ({ items }) => <Set c="key">{items.map((t, i) => <small key={t}><i style={{ background: tones[i] }} />{t}</small>)}</Set>;
const Plot = ({ label, lines, area }) => (
  <div className="plot">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={label}>
      <path className="grid" d="M0 0H100M0 25H100M0 50H100M0 75H100M0 100H100" />
      {lines.map((v, i) => <g key={i} style={{ color: tones[i] }}>{area && <path className="under" d={curve(v) + 'V100H0z'} />}<path d={curve(v)} /></g>)}
    </svg>
    <Set c="between">{months.map(m => <small key={m}>{m}</small>)}</Set>
  </div>
);
const Pairs = ({ label, values }) => <div className="pairs" role="img" aria-label={label}>{values.map((pair, i) => <div key={i}><div>{pair.map((v, j) => <i key={j} style={{ height: v + '%', background: tones[j] }} />)}</div><small>{months[i]}</small></div>)}</div>;
// Parts of a circle, in percent.
const Ring = ({ label, parts, big, small }) => (
  <div className="ring" role="img" aria-label={label}>
    <svg viewBox="0 0 100 100"><circle className="rest" cx="50" cy="50" r="42" />{parts.map((n, i) => <circle key={i} cx="50" cy="50" r="42" pathLength="100" stroke={tones[i]} strokeDasharray={`${n} 100`} strokeDashoffset={-parts.slice(0, i).reduce((a, b) => a + b, 0)} />)}</svg>
    <div><b className="big">{big}</b><small>{small}</small></div>
  </div>
);
const Radar = ({ label, shapes }) => (
  <svg className="radar" viewBox="0 0 200 200" role="img" aria-label={label}>
    {[25, 50, 75, 100].map(r => <polygon key={r} className="grid" points={web(months.map(() => r))} />)}
    {shapes.map((v, i) => <polygon key={i} style={{ color: tones[i] }} points={web(v)} />)}
    {web(months.map(() => 115)).split(' ').map((p, i) => <text key={i} x={p.split(',')[0]} y={p.split(',')[1]}>{months[i]}</text>)}
  </svg>
);

const Tile = ({ c = '', children }) => <div className={'tile ' + c}><div>{children}</div></div>;
const sells = ['Bread', 'Rolls', 'Cakes', 'Pies'], years = ['This year', 'Last year'];
const thisYear = [38, 55, 46, 70, 62, 92], lastYear = [30, 34, 42, 40, 52, 58];

export const Charts = memo(function Charts() {
  return (
    <div className="ui" id="charts">
      <Tile><Head title="Area chart">Visitors in the last 6 months</Head><Plot area label="Visitors rise from July to December" lines={[thisYear]} /><p>Up 48% since November</p></Tile>
      <Tile><Head title="Bar chart">Orders, this year and last year</Head><Pairs label="Orders per month, this year and last year" values={thisYear.map((v, i) => [v, lastYear[i]])} /><Key items={years} /></Tile>
      <Tile><Head title="Line chart">Sales, this year and last year</Head><Plot label="Sales per month, this year and last year" lines={[thisYear, lastYear]} /><Key items={years} /></Tile>
      <Tile><Head title="Donut chart">What people buy</Head><Ring label="Bread 45%, rolls 25%, cakes 18%, pies 12%" parts={[45, 25, 18, 12]} big="1,204" small="orders" /><Key items={sells} /></Tile>
      <Tile><Head title="Radial chart">Goal for this month</Head><Ring label="72% of the goal" parts={[72]} big="72%" small="of $15,000" /><p>$4,200 to go</p></Tile>
      <Tile><Head title="Radar chart">Busy months, shop and online</Head><Radar label="Orders per month, in the shop and online" shapes={[[60, 85, 70, 55, 75, 95], [40, 50, 65, 80, 45, 60]]} /><Key items={['Shop', 'Online']} /></Tile>
    </div>
  );
});

export const Dashboard = memo(function Dashboard() {
  return (
    <div className="ui" id="dash"><div className="side">
      <div className="menu"><b>Bakery</b><OneOf items={['Home', 'Orders', 'Menu', 'Customers', 'Reports', 'Settings']} c="menu" /></div>
      <div className="body">
        <Set c="between"><div><h2>Good morning, Alex</h2><p>Here is how the shop is doing this month.</p></div><B c="main">New order</B></Set>
        <div className="stats">{[['Sales', '$12,480', '+48%'], ['Orders', '1,204', '+43%'], ['New customers', '86', '+12%'], ['Average order', '$10.37', '+3%']].map(([n, v, up]) => <Tile key={n}><small>{n}</small><div className="big">{v}</div><small>{up} from last month</small></Tile>)}</div>
        <div className="row">
          <Tile c="wide"><Head title="Sales">Last 6 months</Head><Plot area label="Sales per month, this year and last year" lines={[thisYear, lastYear]} /><Key items={years} /></Tile>
          <Tile><Head title="What sells">Share of all orders</Head><Ring label="Bread 45%, rolls 25%, cakes 18%, pies 12%" parts={[45, 25, 18, 12]} big="1,204" small="orders" /><Key items={sells} /></Tile>
        </div>
        <div className="row">
          <Tile c="wide"><Head title="Recent orders" /><OrderTable /></Tile>
          <Tile><Head title="Goals" />{[['Sales', 83], ['New customers', 57], ['Reviews', 40]].map(([n, v]) => <div key={n}><Set c="between"><span>{n}</span><b>{v}%</b></Set><Track label={n} n={v} /></div>)}<B>See all goals</B></Tile>
        </div>
      </div>
    </div></div>
  );
});

const clock = 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2', tick = 'M5 12l5 5 9-10';
const Title = ({ title, children }) => <div className="mid"><h2>{title}</h2><p>{children}</p></div>;

export const Landing = memo(function Landing() {
  return (
    <div className="ui" id="land" onClick={stay}>
      <nav aria-label="Sample site"><b>Bakery</b><span>{['Bread', 'Prices', 'Questions'].map(t => <a key={t} href="#">{t}</a>)}</span><B c="main">Order now</B></nav>
      <section className="hero">
        <div><Badge c="e0">New: rye every Friday</Badge><h2>Fresh bread, baked every morning</h2><p>Loaves, rolls and cakes from our oven on Mill Street. Order before 9 and pick it up warm.</p><Set><B c="main">Order now</B><B>See the menu</B></Set></div>
        <div className="art"><Panel c="pop"><Head title="Your order">Ready at 8:30</Head>{[['Rye loaf', '$6'], ['Rolls', '$4'], ['Lemon cake', '$28']].map(([n, v]) => <Set key={n} c="between"><span>{n}</span><b>{v}</b></Set>)}<hr /><Set c="between"><span>Total</span><b>$38</b></Set></Panel></div>
      </section>
      <section className="names"><small>On the table at</small>{['Mill Café', 'Harbor Inn', 'Green Fork', 'Station Deli'].map(n => <b key={n}>{n}</b>)}</section>
      <section><Title title="Why people come back">Simple food, made with care.</Title><div className="thirds">{[[clock, 'Baked at 5 am', 'Out of the oven just before we open.'], [heart, 'Made by hand', 'Flour, water, salt and time. Nothing else.'], [plus, 'Order ahead', 'Skip the line and pick it up when it suits you.']].map(([d, t, text]) => <Tile key={t}><span className="media"><Icon d={d} /></span><Head title={t}>{text}</Head></Tile>)}</div></section>
      <section className="facts">{[['12', 'kinds of bread'], ['1,204', 'orders a month'], ['4.9', 'out of 5 stars'], ['30', 'years of baking']].map(([n, t]) => <div key={t}><div className="big">{n}</div><small>{t}</small></div>)}</section>
      <section><Title title="What customers say">A few kind words.</Title><div className="thirds">{[['MO', 'Maya', 'The rye is the best in town. We buy two every Friday.', 'e0'], ['SL', 'Sam', 'I order on the bus and it is ready when I walk in.', 'e1'], ['IR', 'Ines', 'The lemon cake was gone in five minutes.', '']].map(([i, n, text, c]) => <Tile key={n}><span>“{text}”</span><Set><Avatar c={c}>{i}</Avatar><b>{n}</b></Set></Tile>)}</div></section>
      <section><Title title="A bread box every week">Stop any time.</Title><div className="thirds plans">{[['Small', '$12', ['2 loaves', 'Pick up in the shop']], ['Family', '$22', ['4 loaves', '6 rolls', 'Free delivery']], ['Office', '$38', ['6 loaves', '20 rolls', 'Delivery before 8']]].map(([n, v, list], i) => <Tile key={n} c={i === 1 ? 'best' : ''}><Set c="between"><h3>{n}</h3>{i === 1 && <Badge c="main">Most picked</Badge>}</Set><div><span className="big">{v}</span> <small>a week</small></div><ul>{list.map(t => <li key={t}><Icon d={tick} />{t}</li>)}</ul><B c={i === 1 ? 'main' : ''}>Choose {n}</B></Tile>)}</div></section>
      <section className="ask"><Title title="Questions">Still not sure? Call us.</Title><div><Fold title="Do you deliver?" open>Yes, within 5 miles. Orders placed before noon arrive the same day.</Fold><Fold title="Can I change an order?">Yes, until it goes in the oven.</Fold><Fold title="Do you have vegan bread?">Most of our loaves are vegan.</Fold></div></section>
      <section className="art last"><h2>Get your first loaf free</h2><p>Leave your email and we will send you a code.</p><div className="join"><input type="email" aria-label="Email" placeholder="name@example.com" autoComplete="off" /><B c="main">Send it</B></div></section>
      <footer><b>Bakery</b><span>Open Tuesday to Sunday, from 7</span></footer>
    </div>
  );
});
