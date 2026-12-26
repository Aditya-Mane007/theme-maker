import './globals.css';

const title = 'Theme maker', description = 'Pick colors, text, spacing and buttons, see them on real screens, and copy the code for your library.';
export const metadata = {
  metadataBase: new URL('https://theme-maker-phi.vercel.app'),
  title, description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', siteName: title, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

const fonts = 'https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Geist:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=Roboto:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Lora:wght@400;500;600;700&family=Merriweather:wght@400;500;600;700&family=Source+Serif+4:wght@400;500;600;700&family=Geist+Mono&display=swap';

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href={fonts} precedence="default" /></head>
      <body>{children}</body>
    </html>
  );
}
