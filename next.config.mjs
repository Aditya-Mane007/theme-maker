// The Content-Security-Policy is in proxy.js, because it changes on every visit.
export default {
  headers: async () => [{ source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }] }],
};
