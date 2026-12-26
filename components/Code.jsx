import { fontLink, libs } from '../lib/theme';
import CopyButton from './CopyButton';

export default function Code({ m }) {
  const [, how, make] = libs[m.lib], css = make(m.looks, m.type), fonts = fontLink(m.type);
  return (
    <main id="code" data-view="code"><div className="pad">
      <h2>Get the code for your library</h2>
      <label className="lib">Library<select id="lib" value={m.lib} onChange={e => m.ui({ lib: e.target.value })}>{Object.entries(libs).map(([k, [name]]) => <option key={k} value={k}>{name}</option>)}</select></label>
      {fonts && <div id="load">
        <p style={{ marginBottom: 8 }}>First, load the fonts: paste this inside the &lt;head&gt; of your page.</p>
        <pre id="fonts" tabIndex={0}>{fonts}</pre>
        <CopyButton key={fonts} text={fonts} from="fonts" id="copyFonts" style={{ marginBottom: 20 }}>Copy font code</CopyButton>
      </div>}
      <p id="how">{how}</p>
      <CopyButton key={css} text={css} from="css" id="copy" style={{ marginBottom: 12 }}>Copy code</CopyButton>
      <pre id="css" tabIndex={0}>{css}</pre>
    </div></main>
  );
}
