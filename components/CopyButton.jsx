import { useState } from 'react';
import { Icon } from './Kit';

// `from` is the id of the element to select when the browser blocks copying. Give it a key of the text, so the label resets when the text changes.
export default function CopyButton({ text, from, children = 'Copy', icon, ...rest }) {
  const [label, setLabel] = useState(children);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setLabel('Copied'); }
    catch {
      if (!from) return setLabel('Couldn’t copy');
      getSelection().selectAllChildren(document.getElementById(from)); setLabel('Selected, press Ctrl+C');
    }
  };
  return <button {...rest} title={icon && label} onClick={copy}>{icon ? <Icon size={15} d={label === 'Copied' ? 'M5 12l5 5 9-10' : icon} /> : label}</button>;
}
