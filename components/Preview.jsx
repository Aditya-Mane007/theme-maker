import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { STEPS, basic, button, contrast, corner, family, palette, px, styles, tall, textOn } from '../lib/theme';
import { colorName, pages, word, zooms } from '../lib/settings';
import { Bakery, ButtonStates, LayoutSamples } from './Bakery';
import Board from './Board';
import { Charts, Dashboard, Landing } from './Examples';
import Gallery from './Gallery';
import { Icon } from './Kit';
import { count } from './Nav';
import { down, good } from './Settings';

// Desktop is at least this wide, and fills the space when there is more.
const devices = [
  ['Desktop', 1024, 'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 20h8M12 16v4'],
  ['Tablet', 768, 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 17.5h.01'],
  ['Phone', 390, 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 17.5h.01'],
];

const isStyle = (m, i) => m.same(styles[i][2]) && JSON.stringify(m.type) === JSON.stringify({ ...basic, ...styles[i][3] });

const StyleCards = ({ m }) => <section>
  <h2>Pick a look to start from</h2><p>You can change everything after.</p>
  <div className="k-mini">{styles.map(([name, why, [a, b], own], i) => {
    const t = { ...basic, ...own }, p = palette(a, b), x = button(p, t);
    return (
      <button key={name} className="k-m" aria-pressed={isStyle(m, i)} onClick={() => m.useStyle(i)}>
        <div style={{ background: p.bg, color: p.dark, fontFamily: family(t.body) }}>
          <div className="k-mh" style={{ background: p.surface, color: p['on-surface'] }}><span>Bakery</span><span>Menu</span></div>
          <div className="k-mb"><b style={{ fontFamily: family(t.head), fontWeight: t.hw }}>Fresh bread, baked every morning</b><i style={{ background: x.bg, color: x.text, borderColor: x.line, borderRadius: px(corner(t)), minHeight: px(tall(t)) }}>Order now</i></div>
        </div>
        <span>{name}<small>{why}</small></span>
      </button>
    );
  })}</div>
</section>;

function Colors({ m }) {
  const p = m.looks[m.mode][0], b = button(p, m.type), see = c => c === 'transparent' ? p.bg : c;
  const pairs = [['Text on the page', p.bg, p.dark], ['Quiet text', p.bg, p.muted], ['Header', p.surface, p['on-surface']], ['Main button', see(b.bg), b.text], ['Links', p.bg, p.link]];
  return <>
    <section><h2>Shades</h2><p>11 shades, made from each color. Click one to use it.</p><div className="k-shades">{m.list.map((c, i) => {
      const all = m.looks.shades[i][1], name = colorName(i);
      return <div key={i}><h3>{name}</h3><div className="k-big">{all.map((s, n) => <button key={n} aria-label={`${name} ${STEPS[n]}, good for ${good[n]}`} title={'Good for ' + good[n]} aria-pressed={s === c} style={{ background: s, color: textOn(s) }} onClick={() => m.setShade(i, s)}><b>{STEPS[n]}</b>{s === m.own[i] && s !== c && <span>Yours</span>}<code>{s.slice(1)}</code></button>)}</div></div>;
    })}</div></section>
    <section><h2>Text on your colors</h2><p>4.5 or more is easy to read.</p><div className="k-grid">{pairs.map(([name, bg, ink]) => {
      const r = contrast(bg, ink);
      return <div key={name} className="k-pair"><div style={{ background: bg, color: ink }}>{(Math.floor(r * 10) / 10).toFixed(1)}:1</div><p>{name}<small>{r >= 7 ? 'Very easy to read' : r >= 4.5 ? 'Easy to read' : 'Large text only'}</small></p></div>;
    })}</div></section>
    <section><h2>How much of each color</h2><p>Most of the page stays quiet, so the buttons stand out.</p><div className="k-prop">{[['60%', p.bg, 'Background'], ['30%', p.surface, 'Header, footer'], ['10%', p.accent, 'Buttons']].map(([n, c, t]) => <div key={n} style={{ background: c, color: textOn(c) }}>{n}<br />{t}</div>)}</div></section>
  </>;
}

const lines = [['Heading 1', 40, 'Fresh every morning'], ['Heading 2', 32, 'Bread, rolls and cakes'], ['Heading 3', 28, 'Pick up on your way to work'], ['Heading 4', 24, 'Rye loaf with caraway'], ['Heading 5', 20, 'Opening hours'], ['Body', 16, 'Open Tuesday to Sunday, from 7 until we sell out.'], ['Small', 14, 'Contains wheat and rye.']];
const TextSizes = ({ size }) => lines.map(([n, s, text]) => <div key={n}><small>{n}, {px(s * size / 16)}</small><span className="say" style={{ fontSize: px(s * size / 16), ...(s > 16 ? { fontFamily: 'var(--head)', fontWeight: 'var(--hw)' } : { fontFamily: 'var(--body)', fontWeight: 'var(--bw)' }) }}>{text}</span></div>);
const Card = ({ title, text, c, children }) => <section><h2>{title}</h2><p>{text}</p><div className="k-card"><div className={'show ui ' + c}>{children}</div></div></section>;

const about = (m, page) => {
  const { type: t } = m, w = k => word(k, t[k]);
  return {
    over: 'How your theme looks on a real page', land: 'A full home page with your theme', dash: 'The first screen of an app', chart: 'Six kinds of charts in your colors', app: 'Parts of an app, side by side',
    style: (isStyle(m, m.from) ? '' : 'Based on ') + styles[m.from][0], color: m.list.map((c, i) => colorName(i) + ' ' + c).join(', '), text: t.head + (t.body === t.head ? '' : ' and ' + t.body),
    layout: `${w('space')} spacing, ${w('r')} corners`, button: `${w('btn')}, ${w('bs').toLowerCase()}`,
  }[page.id] || count(page) + ' components';
};

// Screens stay in the page while hidden, so what someone typed or picked in a sample is still there when they come back.
export default function Preview({ m }) {
  const [zoom, setZoom] = useState(1), percent = Math.round(zoom * 100), box = useRef(null), page = pages.find(p => p.id === m.page), docs = page.group === 'Design', view = page.part ? 'parts' : docs && m.demo ? 'over' : page.id;
  const [device, setDevice] = useState(0), [fresh, setFresh] = useState(0), sample = !docs || m.demo;
  const spread = view === 'app' && !device, wide = spread ? 2400 : devices[device][1]; // the App cards sit side by side on a wide board you scroll around
  const auto = useRef(true); // false once someone picks their own zoom, so resizing the window leaves it alone
  const fit = () => { auto.current = true; setZoom(sample ? Math.min(1, (box.current.clientWidth - 48) / wide) : 1); }; // 48 = the padding on both sides
  const pick = z => { auto.current = false; setZoom(z); };
  useLayoutEffect(() => {
    spread ? pick(1) : fit();
    const again = () => { if (auto.current) fit(); };
    addEventListener('resize', again);
    return () => removeEventListener('resize', again);
  }, [device, sample, spread]);
  // A pinch on a touchpad arrives as a wheel event with ctrlKey set. React's onWheel can't stop the browser from zooming the whole page.
  useEffect(() => {
    const view = box.current, stage = view.firstChild;
    const pinch = e => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const a = stage.getBoundingClientRect(), step = Math.exp(-Math.max(-10, Math.min(10, e.deltaY)) / 100);
      flushSync(() => pick(z => Math.max(Math.min(z, zooms[0]), Math.min(zooms.at(-1), z * step))));
      const b = stage.getBoundingClientRect(), k = b.width / a.width; // keep the spot under the cursor in place
      view.scrollLeft += b.left + (e.clientX - a.left) * k - e.clientX;
      view.scrollTop += b.top + (e.clientY - a.top) * k - e.clientY;
    };
    view.addEventListener('wheel', pinch, { passive: false });
    return () => view.removeEventListener('wheel', pinch);
  }, []);
  return (
    <main className="k-mid">
      <div className="k-bar">
        <h2>{page.name}</h2><p>{about(m, page)}</p>
        {docs && <div className="k-two" role="group" aria-label="What to show">{['Details', 'Preview'].map((t, i) => <button key={t} aria-pressed={m.demo === !!i} onClick={() => m.ui({ demo: !!i })}>{t}</button>)}</div>}
        <span className="k-sel k-zoom"><select aria-label="Zoom" value={percent} onChange={e => pick(e.target.value / 100)}>{[...new Set([...zooms.map(z => z * 100), percent])].sort((a, b) => a - b).map(n => <option key={n} value={n}>{n}%</option>)}</select><Icon size={14} d={down} /></span>
      </div>
      <div className="k-view" id="view" ref={box} tabIndex={0} role="region" aria-label="Preview"><div id="stage" style={{ zoom, width: !sample ? zoom * 100 + '%' : device ? wide : `max(${wide}px, ${zoom * 100}%)` }}><Fragment key={fresh}>
        <div hidden={view !== 'over'}><Bakery /></div>
        <div className="canvas" hidden={view !== 'app'}><Board /></div>
        <div hidden={view !== 'land'}><Landing /></div>
        <div hidden={view !== 'dash'}><Dashboard /></div>
        <div className="canvas" hidden={view !== 'chart'}><Charts /></div>
        <div className="canvas" hidden={view !== 'parts'}><Gallery only={page.part ? +page.id.slice(1) : 0} /></div>
        <div className="k-doc" hidden={view !== 'style'}><StyleCards m={m} /></div>
        <div className="k-doc" hidden={view !== 'color'}><Colors m={m} /></div>
        <div className="k-doc" hidden={view !== 'text'}><Card title="Text sizes" text="Every size on your site, from headings to small notes." c="type"><TextSizes size={m.type.size} /></Card></div>
        <div className="k-doc" hidden={view !== 'layout'}><Card title="Spacing, corners and shadows" text="These shape every part of the page." c=""><LayoutSamples /></Card></div>
        <div className="k-doc" hidden={view !== 'button'}><Card title="Button types and states" text="Each type, plus how it looks when hovered, with an icon, and turned off." c="type states"><ButtonStates /></Card></div>
      </Fragment></div></div>
      {sample && <div className="k-tools" role="toolbar" aria-label="Preview tools">
        {devices.map(([name, , d], i) => <button key={name} className="k-sq" title={name} aria-label={name} aria-pressed={device === i} onClick={() => setDevice(i)}><Icon size={18} d={d} /></button>)}
        <i /><button className="k-sq" title="Fit to screen" aria-label="Fit to screen" onClick={fit}><Icon size={18} d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M9 9h6v6H9z" /></button>
        <i /><button className="k-sq" title="Reset the samples" aria-label="Reset the samples" onClick={() => { setFresh(fresh + 1); box.current.scrollTo(0, 0); }}><Icon size={18} d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5M20 4v4.5h-4.5" /></button>
      </div>}
    </main>
  );
}
