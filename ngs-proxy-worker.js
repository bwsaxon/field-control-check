// Cloudflare Worker: a small CORS proxy for the NGS monument finder.
// Use it only if the browser blocks direct calls to geodesy.noaa.gov / ngs.noaa.gov.
// Deploy: dash.cloudflare.com > Workers & Pages > Create > "Hello World" worker,
// paste this file, Deploy. Then in the app's Settings, set the proxy URL to:
//   https://<your-worker>.workers.dev/?url=

const ALLOWED = ['geodesy.noaa.gov', 'www.ngs.noaa.gov', 'ngs.noaa.gov'];

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Accept',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const target = new URL(request.url).searchParams.get('url');
    let url;
    try { url = new URL(target); } catch { return new Response('Missing or bad ?url=', { status: 400, headers: cors }); }
    if (url.protocol !== 'https:' || !ALLOWED.includes(url.hostname)) {
      return new Response('Host not allowed', { status: 403, headers: cors });
    }

    const upstream = await fetch(url.toString(), {
      headers: { 'User-Agent': 'ngs-monument-finder' },
      cf: { cacheTtl: 3600, cacheEverything: true }, // NGS data changes slowly
    });
    const headers = new Headers(cors);
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'text/plain');
    headers.set('Cache-Control', 'public, max-age=3600');
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};
