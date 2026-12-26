'use client';
import { useSyncExternalStore } from 'react';
import ThemeMaker from '../components/ThemeMaker';

const never = () => () => {};

// The server sends the whole app with the default theme, so it can be read without JavaScript. The browser then starts a fresh one with the saved theme.
export default function Page() {
  const live = useSyncExternalStore(never, () => true, () => false);
  return <ThemeMaker key={live} live={live} />;
}
