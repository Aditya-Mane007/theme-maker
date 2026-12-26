'use client';
import dynamic from 'next/dynamic';

// The theme lives in this browser's storage, so the server sends only this introduction, which search engines can also read.
const Intro = () => (
  <main className="pad">
    <h1>Theme maker</h1>
    <p>Make a color theme for your website or app. Pick your colors and see right away if they go together, then choose fonts, spacing, corners, shadows and buttons. Preview everything on real screens in light and dark mode, and copy the code for shadcn/ui, Tailwind CSS, Material UI, Bootstrap, Chakra UI, Ant Design or plain CSS.</p>
    <p role="status">Loading Theme maker…</p>
  </main>
);
const ThemeMaker = dynamic(() => import('../components/ThemeMaker'), { ssr: false, loading: Intro });

export default function Page() { return <ThemeMaker />; }
