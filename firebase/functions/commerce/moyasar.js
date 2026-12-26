/* Moyasar REST client. The secret key lives in Secret Manager and never reaches a client. */
const { createHash } = require('crypto');
/* Same renewal attempt -> same id, so a repeated request can never charge twice. */
const stableId = (s) => { const h = createHash('sha256').update(s).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };

function moyasar(secret, base = 'https://api.moyasar.com/v1', call = fetch) {
  const auth = 'Basic ' + Buffer.from(secret + ':').toString('base64');
  async function req(method, path, body) {
    const r = await call(base + path, { method, headers: { Authorization: auth, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(25000) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const e = new Error('moyasar ' + r.status + ' ' + (j.type || '')); e.status = r.status; throw e;
  }
  return {
    name: 'moyasar',
    fetch: (id) => req('GET', '/payments/' + encodeURIComponent(id)),
    find: async (id) => { try { return await req('GET', '/payments/' + encodeURIComponent(id)); } catch (e) { if (e.status === 404) return null; throw e; } },
    refund: (id) => req('POST', `/payments/${encodeURIComponent(id)}/refund`),
    charge: ({ id, amount, currency, token, orderId, description, callback }) => req('POST', '/payments', {
      given_id: id, amount, currency, description, callback_url: callback, metadata: { order_id: orderId }, source: { type: 'token', token, '3ds': false, manual: false } }),
  };
}
module.exports = { moyasar, stableId };
