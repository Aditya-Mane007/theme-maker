import { NextResponse } from 'next/server';

const dev = process.env.NODE_ENV === 'development';

// Every visit gets a new one-time code (nonce). Next.js adds it to its own scripts, and the browser refuses inline scripts without it.
export function proxy(request) {
  const nonce = btoa(crypto.randomUUID()), headers = new Headers(request.headers);
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; ');
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', policy);
  return response;
}

// Pages only: files such as /_next/… and /icon.svg run no scripts.
export const config = { matcher: '/((?!_next/|.*\\.).*)' };
