import { readFileSync } from 'node:fs';
import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// iPhones need a PNG without see-through areas, so this draws icon.svg on white.
export default function AppleIcon() {
  const logo = 'data:image/svg+xml;base64,' + readFileSync('app/icon.svg', 'base64');
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff' }}><img src={logo} width={116} height={116} /></div>, size);
}
