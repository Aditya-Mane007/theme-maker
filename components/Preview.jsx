import { useState } from 'react';
import { STEPS, basic, button, contrast, corner, family, palette, px, styles, textOn } from '../lib/theme';
import { zooms } from '../lib/settings';
import { Bakery, ButtonStates, LayoutSamples } from './Bakery';
import Board from './Board';
import CopyButton from './CopyButton';
import Gallery from './Gallery';
import { Icon } from './Kit';

function StyleCards({ m }) {
  return <div id="styles">{styles.map(([name, why, [a, b], own], i) => {
    const t = { ...basic, ...own }, x = button(palette(a, b), t);
    return (
      <button key={name} aria-pressed={m.same(styles[i][2]) && JSON.stringify(m.type) === JSON.stringify(t)} onClick={() => m.useStyle(i)}>
        <b style={{ fontFamily: family(t.head), fontWeight: t.hw }}>Aa</b>
        <i style={{ background: x.bg, color: x.text, borderColor: x.line, borderRadius: px(corner(t)), fontFamily: family(t.body) }}>Button</i>
        <span>{name}<small>{why}</small></span>
      </button>
    );
  })}</div>;
}

const good = ['page backgrounds', 'cards and rows', 'badges and hover', 'borders and lines', 'charts, small art', 'icons, large text', 'main buttons', 'button hover', 'text on light shades', 'headings', 'dark backgrounds'];
function Shades({ m }) {
  const all = m.looks.shades[m.pick][1], c = m.list[m.pick], i = all.indexOf(c), yours = all.indexOf(m.own[m.pick]);
  const info = [
    [m.pickName + ' ' + STEPS[i], c],
    ['Used for', m.pick > 1 ? 'tags, charts, small areas' : m.pick ? m.type.bar ? 'header and footer' : 'nothing yet, header is plain' : 'main buttons and links'],
    ['Good for', good[i]],
    ['Text on it', `${textOn(c) === '#FFFFFF' ? 'White' : 'Black'}, ${(Math.floor(contrast(c, textOn(c)) * 10) / 10).toFixed(1)}:1`],
  ];
  return (
    <section hidden={m.tab !== 'color'} aria-labelledby="rname">
      <div className="sh-top"><h2 id="rname">{m.pickName} shades</h2><span>11 shades, made from your color. Click one to use it.</span></div>
      <div id="ramp">{all.map((s, k) => <button key={k} aria-pressed={k === i} aria-label={`${m.pickName} ${STEPS[k]}, ${s}`} style={{ background: s, color: textOn(s) }} onClick={() => m.setShade(s)}><span><b>{STEPS[k]}</b>{k === i ? 'In use' : k === yours ? 'Yours' : ''}</span><code>{s.slice(1)}</code></button>)}</div>
      <div id="shade" aria-live="polite"><i style={{ background: c, color: textOn(c) }}>Aa</i>{info.map(([k, v], n) => <span key={n}><small>{k}</small>{v}</span>)}<CopyButton key={c} text={c} /></div>
    </section>
  );
}

const lines = [['Heading 1', 40, 'Fresh every morning'], ['Heading 2', 32, 'Bread, rolls and cakes'], ['Heading 3', 28, 'Pick up on your way to work'], ['Heading 4', 24, 'Rye loaf with caraway'], ['Heading 5', 20, 'Opening hours'], ['Body', 16, 'Open Tuesday to Sunday, from 7 until we sell out.'], ['Small', 14, 'Contains wheat and rye.']];
const TextSizes = ({ size }) => lines.map(([n, s, text]) => <div key={n}><small>{n}, {px(s * size / 16)}</small><span className="say" style={{ fontSize: px(s * size / 16), ...(s > 16 && { fontFamily: 'var(--head)', fontWeight: 'var(--hw)' }) }}>{text}</span></div>);

const goods = ['Loaves', 'Rolls', 'Cakes', 'Pies', 'Buns', 'Tarts'];
function Website({ palette: p, extras }) {
  return (
    <div className="pad">
      <div className="site" id="site" aria-label="Sample website in the corrected colors">
        <nav><strong>Sample site</strong><span>Menu</span></nav>
        <section><h3>Fresh bread, baked every morning</h3><p>This sample page uses the corrected palette, so you can judge the colors in place.</p><i>Order now</i></section>
        <div className="cards" id="cards">{extras.length ? extras.map((c, i) => <div key={i} style={{ background: c, color: textOn(c), borderColor: c }}>{goods[i]}</div>) : goods.slice(0, 3).map(g => <div key={g}>{g}</div>)}</div>
        <footer><span>Open daily</span></footer>
      </div>
      <h2 style={{ marginTop: 28 }}>How much of each color to use</h2>
      <div id="bar">
        {[['60%', p.bg, 'Background'], ['30%', p.surface, 'Header, footer']].map(([n, c, t]) => <div key={n} style={{ background: c, color: textOn(c) }}>{n}<br />{t}</div>)}
        <div className="last"><b style={{ background: p.accent, color: p.on }}>10%</b>{extras.length > 0 && <div>{extras.map((c, i) => <i key={i} style={{ background: c }} />)}</div>}</div>
      </div>
    </div>
  );
}

// Screens stay in the page while hidden, so what someone typed or picked in a sample is still there when they come back.
export default function Preview({ m }) {
  const [zoom, setZoom] = useState(2), z = zooms[zoom] * 100 + '%', last = zooms.length - 1, [p, extras] = m.looks[m.mode];
  return (
    <main className="work">
      <div className="zoom"><h2>Preview</h2><div role="group" aria-label="Zoom">
        <button className="sq" id="z0" aria-label="Zoom out" aria-disabled={!zoom} onClick={() => setZoom(Math.max(0, zoom - 1))}><Icon size={18} d="M5 12h14" /></button>
        <button id="z1" title="Back to 100%" aria-label={`Zoom ${z}, back to 100%`} onClick={() => setZoom(2)}>{z}</button>
        <button className="sq" id="z2" aria-label="Zoom in" aria-disabled={zoom === last} onClick={() => setZoom(Math.min(last, zoom + 1))}><Icon size={18} d="M5 12h14M12 5v14" /></button>
      </div></div>
      <div className="view" id="view" tabIndex={0} role="region" aria-label="Preview"><div id="stage" style={{ zoom: zooms[zoom], width: z }}>
        <div data-view="own" hidden={m.view !== 'own'}>
          <div hidden={m.tab !== 'style'}><StyleCards m={m} /></div>
          <Shades m={m} />
          <div hidden={m.tab !== 'text'} className="show ui type" id="specimen"><TextSizes size={m.type.size} /></div>
          <div hidden={m.tab !== 'layout'} className="show ui" id="specs"><LayoutSamples /></div>
          <div hidden={m.tab !== 'button'} className="show ui type states" id="states" tabIndex={0} role="group" aria-label="Button states"><ButtonStates /></div>
          <Bakery at={m.tab === 'part' ? m.at : ''} />
        </div>
        <div className="canvas" data-view="app" hidden={m.view !== 'app'}><Board /></div>
        <div id="web" data-view="web" hidden={m.view !== 'web'}><Website palette={p} extras={extras} /></div>
        <div className="canvas" data-view="parts" hidden={m.view !== 'parts'}><Gallery /></div>
      </div></div>
    </main>
  );
}
