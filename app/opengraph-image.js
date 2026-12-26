import { readFileSync } from 'node:fs';
import { ImageResponse } from 'next/og';

export const alt = 'Theme maker: pick colors, text and buttons, then copy the code';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The picture shown when someone shares the link.
export default function ShareImage() {
  const logo = 'data:image/svg+xml;base64,' + readFileSync('app/icon.svg', 'base64');
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 64, padding: 96, background: '#fff', color: '#141414' }}>
      <img src={logo} width={260} height={260} />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ fontSize: 92, letterSpacing: '-0.03em' }}>Theme maker</div>
        <div style={{ marginTop: 16, fontSize: 40, lineHeight: 1.3, color: '#5f5f5f' }}>Pick colors, text and buttons, then copy the code</div>
      </div>
    </div>, size);
}
