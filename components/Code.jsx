import { useEffect, useRef } from 'react';
import { fontLink, libs } from '../lib/theme';
import CopyButton from './CopyButton';
import { Icon, cross } from './Kit';
import { down } from './Settings';

export default function Code({ m, close }) {
  const box = useRef(null), shut = () => box.current.close();
  useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  const [, how, make] = libs[m.lib], css = make(m.looks, m.type), fonts = fontLink(m.type);
  return (
    <dialog ref={box} className="k-code" aria-labelledby="codetitle" onClose={close} onClick={e => e.target === box.current && shut()}><div>
      <div className="k-sh"><h2 id="codetitle">Get code</h2><button className="k-sq" aria-label="Close" onClick={shut}><Icon size={16} d={cross} /></button></div>
      <section><h3><label htmlFor="lib">1. What do you build with?</label></h3><span className="k-sel"><select id="lib" value={m.lib} onChange={e => m.ui({ lib: e.target.value })}>{Object.entries(libs).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}</select><Icon size={14} d={down} /></span></section>
      <section><div className="k-sh"><h3>2. Load the fonts</h3>{fonts && <CopyButton key={fonts} text={fonts} from="fonts" className="k-b" />}</div>{fonts ? <><p>Paste this inside the &lt;head&gt; of your page.</p><pre id="fonts" tabIndex={0}>{fonts}</pre></> : <p>Nothing to load. This theme uses the system font.</p>}</section>
      <section><div className="k-sh"><h3>3. Add the theme</h3><CopyButton key={css} text={css} from="css" className="k-b dk">Copy code</CopyButton></div><p>{how}</p><pre id="css" tabIndex={0}>{css}</pre></section>
    </div></dialog>
  );
}
