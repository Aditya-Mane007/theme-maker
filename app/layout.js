import { headers } from 'next/headers';
import { firstCss } from '../lib/look';
import { site } from '../lib/site';
import './globals.css';

const title = 'Theme maker', description = 'Pick colors, text, spacing and buttons, see them on real screens, and copy the code for your library.';
export const metadata = {
  metadataBase: new URL(site),
  title, description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', siteName: title, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

const fonts = 'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Geist:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=Roboto:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Lora:wght@400;500;600;700&family=Merriweather:wght@400;500;600;700&family=Source+Serif+4:wght@400;500;600;700&family=Geist+Mono&display=swap';

// Tells search engines what this site is.
const about = {
  '@context': 'https://schema.org', '@type': 'WebApplication', name: title, description, url: site + '/', image: site + '/opengraph-image',
  applicationCategory: 'DesignApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', inLanguage: 'en',
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
};

// Someone with a theme in progress waits for it here, instead of first seeing the default one. Only the app's own page ends the wait.
const wait = "try{if(location.pathname==='/'&&localStorage.getItem('theme-maker'))document.documentElement.dataset.wait=''}catch{}";

const css = firstCss();

export default async function Layout({ children }) {
  const nonce = (await headers()).get('x-nonce');
  return (
    <html lang="en" suppressHydrationWarning>
      <head><style id="partcss" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: css }} /><script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: wait }} /><link rel="stylesheet" href={fonts} precedence="default" /></head>
      <body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} /></body>
    </html>
  );
}
