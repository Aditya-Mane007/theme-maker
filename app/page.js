'use client';
import dynamic from 'next/dynamic';

// The theme lives in this browser's storage, so there is nothing to draw on the server.
const ThemeMaker = dynamic(() => import('../components/ThemeMaker'), { ssr: false, loading: () => <p className="pad" role="status">Loading Theme maker…</p> });

export default function Page() { return <ThemeMaker />; }
