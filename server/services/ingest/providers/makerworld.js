const { fetchText, IngestError } = require('../fetchGuard');
const setting = require('../settings');
const flare = require('../flaresolverr');

// Metadata is public. Downloads are login-gated ("Please log in to download models."): the Bambu account access token
// (browser cookie `token` on makerworld.com, ~3 months) goes to api.bambulab.com, the documented Bearer endpoint family.
const PUBLIC_API = 'https://makerworld.com/api/v1/design-service';
const DL_API = 'https://api.bambulab.com/v1/design-service';
const token = () => setting('makerworld_token', 'MAKERWORLD_TOKEN');
const authHeaders = () => ({ authorization: `Bearer ${token()}` });

const tokenRequired = () => new IngestError(
  'MakerWorld downloads need a logged-in account token. Sign in at makerworld.com, copy the value of the "token" cookie (browser dev tools, Application/Storage, Cookies) and add it under Settings → System → Import credentials (or set MAKERWORLD_TOKEN on the server), then try again.',
  422, 'token_required');

/** The token is a JWT: its exp claim says when it lapsed (unverified decode, only to give a clearer message earlier). Non-JWT values are left to the server. */
const expiredAt = () => {
  try { const exp = JSON.parse(Buffer.from(token().split('.')[1], 'base64url').toString()).exp; return exp && exp * 1000 < Date.now() ? new Date(exp * 1000) : null; } catch { return null; }
};
const expiredError = d => new IngestError(
  `The MakerWorld account token (MAKERWORLD_TOKEN) expired on ${d.toISOString().slice(0, 10)}. Sign in at makerworld.com, copy a fresh "token" cookie and update it under Settings → System → Import credentials (MAKERWORLD_TOKEN).`, 422, 'bad_token');

const challenged = e => e.code === 'blocked' && /bot protection/i.test(e.message);

/**
 * GET JSON. If Cloudflare blocks Node even with a FlareSolverr clearance (it ties clearance to the TLS fingerprint), retry in
 * FlareSolverr's own browser: `via` = {url, cookies} is the request to make there (default: the same URL, no cookies).
 */
async function getJson(url, { headers, via } = {}) {
  try { return JSON.parse(await fetchText(url, { headers })); }
  catch (e) {
    const target = via?.url || url;
    if (!challenged(e) || !flare.enabled() || !flare.hostAllowed(new URL(target).hostname)) throw e;
    try { return await flare.fetchJson(target, via?.cookies); }
    catch (fe) { throw new IngestError(`${e.message}; the FlareSolverr browser fallback failed too: ${fe.message}`, 422, 'blocked'); }
  }
}

const safeName = s => String(s || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);

module.exports = {
  id: 'makerworld',
  matches: host => /(^|\.)makerworld\.(com|cn)$/.test(host),
  requiresToken: true,
  hasToken: () => !!token(),
  tokenRequired,

  /** /en/models/1000000-slug#profileId-123 carries the design id first. */
  parseId(url) {
    return new URL(url).pathname.match(/\/models\/(\d+)/)?.[1] || null;
  },

  async fetchMeta(url) {
    if (!token()) throw tokenRequired();
    const lapsed = expiredAt(); if (lapsed) throw expiredError(lapsed);
    const id = this.parseId(url);
    if (!id) throw new IngestError('Not a MakerWorld model URL (expected /models/<id>)', 400);
    const d = await getJson(`${PUBLIC_API}/design/${id}`);
    // unknown ids answer 200 with an all-empty design
    if (!d || !d.id || !d.title) throw new IngestError('MakerWorld model not found (private, deleted, or wrong id)', 422, 'not_found');
    return {
      title: d.title,
      description: `${d.summary || ''}${d.license ? `<p>License: ${d.license}</p>` : ''}`,
      url: `https://makerworld.com/models/${id}`,
      tags: d.tags || [],
      remoteModified: d.updateTime || '',
      coverUrl: d.coverUrl || '',
      // one .3mf per published print profile (instance); titles repeat, so the instance id keeps names unique
      files: (d.instances || []).filter(i => i.status === 1 && i.extention?.modelInfo?.f3mf).map(i => ({
        id: String(i.id), name: `${safeName(i.title) || 'profile'} [${i.id}].3mf`, size: i.extention.modelInfo.f3mf.size,
      })),
      _designId: id,
    };
  },

  /** Signed, short-lived URL for one profile's .3mf: {url, headers?}. */
  async resolveFile(meta, file) {
    if (!/^\d+$/.test(file.id)) throw new IngestError('Bad file id', 400);
    if (!token()) throw tokenRequired();
    const lapsed = expiredAt(); if (lapsed) throw expiredError(lapsed);
    let j;
    // Bearer against the API host; in the browser fallback the same call is made on makerworld.com with the token as its login cookie
    try {
      j = await getJson(`${DL_API}/instance/${file.id}/f3mf?type=download`, {
        headers: authHeaders(), via: { url: `${PUBLIC_API}/instance/${file.id}/f3mf?type=download`, cookies: [{ name: 'token', value: token() }] },
      });
      if (j.code === 1 && /log in/i.test(j.error || '')) throw Object.assign(new Error('login'), { httpStatus: 403 });
    }
    catch (e) {
      if (e.httpStatus === 401 || (e.httpStatus === 403 && !e.challenge)) {
        throw new IngestError('MakerWorld rejected the account token. Check the token under Settings → System → Import credentials (MAKERWORLD_TOKEN; copy a fresh "token" cookie after signing in again).', 422, 'bad_token');
      }
      throw e;
    }
    if (!j.url) throw new IngestError('MakerWorld did not provide a download link for this file');
    return { url: j.url };
  },
};
