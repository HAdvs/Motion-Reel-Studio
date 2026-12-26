/* Google Play Developer API: the only source of truth for what was bought inside the Android app.
   The function's own service account is invited in Play Console; there is no key file anywhere. */
const { createHash } = require('crypto');
const sha = (s) => createHash('sha256').update(s).digest('hex');
/* What the app attaches to a purchase, so a token can only be used by the account that paid. */
const accountTag = (uid) => sha('mrs:' + uid);
const tokenKey = (token) => sha(token);
const orderKey = (orderId) => 'gp_' + orderId.replace(/[^\w-]/g, '_');
/* Google's Money -> minor units. */
const minor = (m) => (m ? Number(m.units || 0) * 100 + Math.round((m.nanos || 0) / 1e7) : 0);

function play({ pkg, base = 'https://androidpublisher.googleapis.com', bearer, call = fetch }) {
  const root = `${base}/androidpublisher/v3/applications/${pkg}`; const E = encodeURIComponent;
  async function req(method, path, body) {
    const r = await call(root + path, { method, headers: { Authorization: 'Bearer ' + (await bearer()), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(25000) });
    const s = await r.text(); if (r.ok) return s ? JSON.parse(s) : {};
    const e = new Error('play ' + r.status); e.status = r.status; throw e;
  }
  return {
    sub: (token) => req('GET', `/purchases/subscriptionsv2/tokens/${E(token)}`),
    product: (token) => req('GET', `/purchases/productsv2/tokens/${E(token)}`),
    order: (orderId) => req('GET', `/orders/${E(orderId)}`),
    ackSub: (plan, token) => req('POST', `/purchases/subscriptions/${E(plan)}/tokens/${E(token)}:acknowledge`, {}),
    ackProduct: (pid, token) => req('POST', `/purchases/products/${E(pid)}/tokens/${E(token)}:acknowledge`, {}),
    refund: (orderId) => req('POST', `/orders/${E(orderId)}:refund?revoke=true`),
  };
}
module.exports = { play, accountTag, tokenKey, orderKey, minor };
