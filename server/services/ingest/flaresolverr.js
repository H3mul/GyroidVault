/**
 * Optional Cloudflare challenge solving through a FlareSolverr instance the operator runs (FLARESOLVERR_URL).
 *
 * FlareSolverr drives a real browser and cannot hand back binary bodies, so it is used only to obtain the
 * clearance cookie + matching User-Agent; the actual request is then repeated by guardedFetch with them.
 * Off unless configured, limited to an allowlist of hosts (default: the supported providers) so a crafted URL
 * can never make the operator's browser visit arbitrary sites, and clearances are cached per host.
 */
const logger = require('../../utils/logger');
const setting = require('./settings');
const DEFAULT_HOSTS = 'thingiverse.com,printables.com,makerworld.com,bambulab.com,bblmw.com';
const FALLBACK_TTL_MS = 20 * 60 * 1000;

const baseUrl = () => setting('flaresolverr_url', 'FLARESOLVERR_URL').replace(/\/+$/, '');
const enabled = () => !!baseUrl();
const allowedHosts = () => (process.env.FLARESOLVERR_HOSTS || DEFAULT_HOSTS).split(',').map(h => h.trim().toLowerCase()).filter(Boolean);
const hostAllowed = host => allowedHosts().some(h => host === h || host.endsWith(`.${h}`));

const cache = new Map(); // hostname -> {cookie, ua, expires}

function clearanceFor(host) {
  const c = cache.get(host);
  if (c && c.expires > Date.now()) return c;
  cache.delete(host);
  return null;
}

const inflight = new Map(); // hostname -> Promise, so parallel challenged requests share one solve

/**
 * Ask FlareSolverr to load `url` in its browser; returns {cookie, ua, expires} or throws an Error with the reason.
 * Its browser is often not challenged at all ("Challenge not detected"), in which case no cf_clearance cookie exists and
 * the clearance is simply its User-Agent (plus any cookies it holds for the host); the caller verifies by repeating the request.
 */
function solve(url, host) {
  if (!inflight.has(host)) inflight.set(host, doSolve(url, host).finally(() => inflight.delete(host)));
  return inflight.get(host);
}

async function doSolve(url, host) {
  const timeout = Number(process.env.FLARESOLVERR_TIMEOUT_MS) || 60000;
  const started = Date.now();
  let body;
  try {
    const res = await fetch(`${baseUrl()}/v1`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cmd: 'request.get', url, maxTimeout: timeout }),
      signal: AbortSignal.timeout(timeout + 15000),
    });
    body = await res.json();
  } catch (e) {
    logger.warn('FlareSolverr', `${host}: not reachable (${e.message})`);
    throw new Error(`FlareSolverr is not reachable (${e.message})`);
  }
  const sol = body && body.solution;
  if (!body || body.status !== 'ok' || !sol) {
    logger.warn('FlareSolverr', `${host}: could not solve${body && body.message ? ` (${body.message})` : ''}`);
    throw new Error(`FlareSolverr could not solve the challenge${body && body.message ? `: ${body.message}` : ''}`);
  }
  if (sol.status >= 400) {
    logger.warn('FlareSolverr', `${host}: its browser was refused too (HTTP ${sol.status})`);
    throw new Error(`FlareSolverr's own browser was refused too (HTTP ${sol.status})`);
  }
  const cookies = (sol.cookies || []).filter(c => c && c.name && c.value && (!c.domain || host === c.domain.replace(/^\./, '') || host.endsWith(`.${c.domain.replace(/^\./, '')}`)));
  const exp = cookies.map(c => (c.expires > 0 ? c.expires * 1000 : 0)).filter(Boolean);
  const entry = {
    cookie: cookies.map(c => `${c.name}=${c.value}`).join('; '),
    ua: sol.userAgent || '',
    expires: exp.length ? Math.min(...exp) - 60000 : Date.now() + FALLBACK_TTL_MS,
  };
  logger.info('FlareSolverr', `${host}: ok in ${Date.now() - started} ms, cookies [${cookies.map(c => c.name).join(', ')}], ${cookies.some(c => c.name === 'cf_clearance') ? 'challenge solved' : 'no challenge shown to its browser, using its User-Agent'}`);
  if (entry.expires > Date.now()) cache.set(host, entry);
  return entry;
}

function forget(host) { cache.delete(host); }

const unescapeHtml = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&');

/**
 * Fetch a JSON endpoint with FlareSolverr's own browser (real TLS fingerprint), for sites that reject a clearance replayed by
 * Node. Only for small JSON bodies; `cookies` ([{name, value}]) are set for the URL's host, which is how a login token is carried
 * because request.get cannot send custom headers. Returns the parsed body whatever the HTTP status (callers read error JSON).
 */
async function fetchJson(url, cookies = []) {
  const host = new URL(url).hostname;
  if (!enabled() || !hostAllowed(host)) throw new Error('FlareSolverr is not enabled for this host');
  const timeout = Number(process.env.FLARESOLVERR_TIMEOUT_MS) || 60000;
  let body;
  try {
    const res = await fetch(`${baseUrl()}/v1`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cmd: 'request.get', url, maxTimeout: timeout, cookies: cookies.map(c => ({ name: c.name, value: c.value, domain: host, path: '/' })) }),
      signal: AbortSignal.timeout(timeout + 15000),
    });
    body = await res.json();
  } catch (e) { throw new Error(`FlareSolverr is not reachable (${e.message})`); }
  const sol = body && body.solution;
  if (!body || body.status !== 'ok' || !sol) throw new Error(`FlareSolverr could not load the page${body && body.message ? `: ${body.message}` : ''}`);
  const text = unescapeHtml(String(sol.response || ''));
  try { return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }
  catch { throw new Error(`FlareSolverr's browser got HTTP ${sol.status} and no JSON (still challenged?)`); }
}

module.exports = { fetchJson, enabled, hostAllowed, clearanceFor, solve, forget, _cache: cache };
