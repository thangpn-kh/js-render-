// CORS for the public renderer files.
// Pages on onluyen.vn / onluyen.io (and their subdomains) may load the files with
// credentials ("include"): they get their own origin echoed back with
// Access-Control-Allow-Credentials. Every other caller keeps the old "*" answer,
// which works for requests that do not send cookies.
const ALLOWED_DOMAINS = ['onluyen.vn', 'onluyen.io'];

function allowedOrigin(origin) {
  if (!origin) return false;
  let url;
  try { url = new URL(origin); } catch { return false; }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  const host = url.hostname.toLowerCase();
  return ALLOWED_DOMAINS.some((domain) => host === domain || host.endsWith('.' + domain));
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  const headers = {
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Vary': 'Origin',
  };
  if (allowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
  } else {
    headers['Access-Control-Allow-Origin'] = '*';
  }
  const asked = request.headers.get('Access-Control-Request-Headers');
  if (asked) headers['Access-Control-Allow-Headers'] = asked;
  return headers;
}

export async function onRequest({ request, next }) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...corsHeaders(request), 'Access-Control-Max-Age': '86400' } });
  }
  const response = await next();
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries(corsHeaders(request))) out.headers.set(name, value);
  return out;
}
