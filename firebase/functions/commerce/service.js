/* Commerce service: every change of money or access goes through here, in transactions, on the server.
   deps = { db, provider, play, sign(path) -> url, exists(path) -> bool, auth, now() }. Nothing here trusts a price, a status or a date sent by a client. */
const { randomBytes } = require('crypto');
const C = require('./core');
const { stableId } = require('./moyasar');
const G = require('./play');
const { refuse, DAY } = C;
const FREE = { id: 'free', rank: 0, limits: { downloadsPerMonth: 0, exportsPerMonth: -1, maxExportHeight: 1920, storageBytes: 0 }, commercial: false };
const CONFIG = { currency: 'SAR', graceDays: 3, bankDays: 7, bank: null, siteUrl: 'https://hadvs.github.io/Motion-Reel-Studio/' };

module.exports = function service({ db, provider, play, sign, exists, auth, now = Date.now }) {
  const doc = (p) => db.doc(p);
  const val = (s) => (s.exists ? { id: s.id, ...s.data() } : null);
  const id = (x) => { if (typeof x !== 'string' || !/^[\w-]{1,80}$/.test(x)) refuse('bad_request'); return x; };
  const text = (x, n) => { if (typeof x !== 'string' || !x.trim() || x.length > n) refuse('bad_request'); return x.trim(); };
  const config = async (tx) => ({ ...CONFIG, ...((await (tx ? tx.get(doc('config/commerce')) : doc('config/commerce').get())).data() || {}) });
  const audit = (tx, actor, action, target, detail = {}) => tx.create(db.collection('auditLogs').doc(), { actor, action, target, detail, at: now() });
  const tell = (tx, uid, type, data = {}) => tx.create(db.collection(`users/${uid}/notifications`).doc(), { type, data, read: false, at: now() });

  /* Everything an entitlement depends on, read inside the transaction before any write. */
  async function account(tx, uid) {
    const [s, f, p] = await Promise.all([tx.get(doc(`subscriptions/${uid}`)), tx.get(doc('plans/free')), tx.get(db.collection('purchases').where('uid', '==', uid))]);
    const sub = val(s); const plan = sub ? val(await tx.get(doc(`plans/${sub.plan}`))) : null;
    return { sub, plan, free: val(f) || FREE, purchases: p.docs.map((d) => d.data()) };
  }
  const writeEnt = (tx, uid, a) => tx.set(doc(`entitlements/${uid}`), { ...C.entitlement({ ...a, now: now() }), updatedAt: now() });

  /* ---------- orders ---------- */
  async function createOrder(uid, q) {
    const kind = q.kind; if (!['plan', 'product'].includes(kind)) refuse('bad_request');
    const method = q.method; if (!['card', 'bank'].includes(method)) refuse('bad_request');
    const itemId = id(q.itemId); const code = q.coupon ? id(String(q.coupon).toUpperCase()) : null;
    const ref = db.collection('orders').doc();
    const out = await db.runTransaction(async (tx) => {
      const cfg = await config(tx); const t = now(); const a = await account(tx, uid);
      const coupon = code ? val(await tx.get(doc(`coupons/${code}`))) : null; if (code && !coupon) refuse('coupon_invalid');
      if (code && (await tx.get(doc(`couponUses/${code}_${uid}`))).exists) refuse('coupon_used');
      let price; const item = val(await tx.get(doc(`${kind === 'plan' ? 'plans' : 'products'}/${itemId}`)));
      if (kind === 'plan') price = C.quotePlan({ plan: item, period: q.period, sub: a.sub, currentPlan: a.plan, coupon, now: t });
      else price = C.quoteProduct({ product: item, owned: a.purchases.some((p) => p.productId === itemId && p.status === 'owned'), coupon, now: t });
      if (kind === 'plan' && a.sub && a.sub.source === 'play' && C.live(a.sub, t)) refuse('managed_by_play');
      if (method === 'bank' && price.amount > 0 && !(cfg.bank && cfg.bank.iban)) refuse('bank_unavailable');
      const order = { uid, kind, itemId, name: item.name || null, period: kind === 'plan' ? q.period : null, method, coupon: code, ...price, currency: cfg.currency,
        status: 'pending', reference: 'MRS-' + randomBytes(5).toString('hex').toUpperCase(), createdAt: t, expiresAt: t + (method === 'bank' ? cfg.bankDays : 1) * DAY };
      tx.create(ref, order);
      if (method === 'bank' && order.amount > 0) tx.create(doc(`bankTransfers/${ref.id}`), { uid, orderId: ref.id, reference: order.reference, amount: order.amount, currency: order.currency, bank: cfg.bank, status: 'awaiting_transfer', createdAt: t });
      audit(tx, uid, 'order.create', `orders/${ref.id}`, { kind, itemId, amount: order.amount, method });
      return { orderId: ref.id, reference: order.reference, amount: order.amount, currency: order.currency, bank: method === 'bank' ? cfg.bank : null };
    });
    if (out.amount === 0) { await settle(out.orderId, { id: 'free_' + out.orderId, amount: 0, currency: out.currency, method: 'coupon' }, uid); out.paid = true; }
    return out;
  }

  /* Turn a verified payment into access. Safe to call any number of times for the same payment. */
  async function settle(orderId, pay, actor) {
    return db.runTransaction(async (tx) => {
      const oRef = doc(`orders/${orderId}`); const o = val(await tx.get(oRef)); if (!o) refuse('order_not_found');
      if (['paid', 'refunding', 'refunded'].includes(o.status)) {
        if (o.paymentId !== pay.id) { tx.set(doc(`payments/${pay.id}`), { orderId, uid: o.uid, amount: pay.amount, currency: pay.currency, method: pay.method, status: 'duplicate', at: now() }); audit(tx, actor, 'payment.duplicate', `orders/${orderId}`, { paymentId: pay.id }); }
        return { status: o.status };
      }
      const t = now(); const a = await account(tx, o.uid); const cfg = await config(tx);
      if (pay.amount !== o.amount || pay.currency !== o.currency) {
        tx.set(doc(`payments/${pay.id}`), { orderId, uid: o.uid, amount: pay.amount, currency: pay.currency, method: pay.method, status: 'mismatch', at: t });
        audit(tx, actor, 'payment.mismatch', `orders/${orderId}`, { paymentId: pay.id, got: pay.amount, want: o.amount }); return { status: 'mismatch' };
      }
      // A Play subscription started after this order was made: keep one subscription and flag the money for a refund.
      if (o.kind === 'plan' && a.sub && a.sub.source === 'play' && C.live(a.sub, t)) {
        tx.set(doc(`payments/${pay.id}`), { orderId, uid: o.uid, amount: pay.amount, currency: pay.currency, method: pay.method, status: 'duplicate', at: t }); audit(tx, actor, 'payment.duplicate', `orders/${orderId}`, { paymentId: pay.id }); return { status: 'duplicate' };
      }
      const useRef = o.coupon ? doc(`couponUses/${o.coupon}_${o.uid}`) : null; const cRef = o.coupon ? doc(`coupons/${o.coupon}`) : null;
      const used = useRef ? await tx.get(useRef) : null; const coupon = cRef ? val(await tx.get(cRef)) : null;
      // Nothing was paid, so the coupon is the payment: it must still be good at this instant.
      if (o.amount === 0 && o.coupon) { if (used.exists) refuse('coupon_used'); C.couponDiscount(coupon, o.base, { kind: o.kind, itemId: o.itemId, period: o.period, now: t }); }
      const plan = o.kind === 'plan' ? val(await tx.get(doc(`plans/${o.itemId}`))) : null;
      const item = plan || val(await tx.get(doc(`products/${o.itemId}`))) || { name: null };
      const nRef = doc('counters/invoices'); const n = ((await tx.get(nRef)).get('n') || 0) + 1;
      const mRef = doc(`paymentMethods/${o.uid}`); const method = pay.token ? { token: pay.token } : val(await tx.get(mRef));
      const change = { status: 'paid', paymentId: pay.id, paidAt: t };

      if (o.kind === 'plan') {
        const s = a.sub; const same = C.live(s, t) && s.status !== 'trial' && s.plan === o.itemId;
        const start = o.renewal && s && s.periodEnd === o.from ? o.from : same ? s.periodEnd : t; const end = C.addPeriod(start, o.period);
        const autoRenew = o.method === 'card' && !!(method && method.token);
        const sub = { uid: o.uid, plan: o.itemId, period: o.period, status: 'active', source: o.method, periodStart: start, periodEnd: end, paid: o.amount + o.credit,
          autoRenew, attempt: 0, pendingPlan: null, pendingPeriod: null, validUntil: end + (autoRenew ? cfg.graceDays * DAY : 0), nextActionAt: end, lastOrderId: orderId, trialUsed: !!(s && s.trialUsed), updatedAt: t };
        // Extending early: the current period keeps running, access simply lasts longer.
        if (same && !o.renewal) sub.periodStart = s.periodStart, sub.paid = s.paid + sub.paid;
        change.periodStart = start; change.periodEnd = end;
        tx.set(doc(`subscriptions/${o.uid}`), sub); a.sub = { id: o.uid, ...sub }; a.plan = plan;
      } else {
        const p = { uid: o.uid, productId: o.itemId, orderId, status: 'owned', license: item.license || 'personal', name: item.name || null, at: t };
        tx.set(doc(`purchases/${o.uid}_${o.itemId}`), p);
        tx.set(doc(`licenses/${orderId}`), { uid: o.uid, productId: o.itemId, orderId, type: p.license, key: randomBytes(12).toString('hex').toUpperCase(), status: 'active', at: t });
        a.purchases = a.purchases.filter((x) => x.productId !== o.itemId).concat(p);
      }
      tx.update(oRef, change);
      tx.set(doc(`payments/${pay.id}`), { orderId, uid: o.uid, amount: pay.amount, currency: pay.currency, method: pay.method, status: o.test ? 'test' : 'paid', at: t });
      if (!o.test) tx.set(nRef, { n });
      if (!o.test) tx.set(doc(`invoices/${orderId}`), { uid: o.uid, orderId, number: 'INV-' + String(n).padStart(6, '0'), item: item.name || null, kind: o.kind, method: o.method, coupon: o.coupon, renewal: !!o.renewal, itemId: o.itemId, period: o.period, base: o.base, discount: o.discount, credit: o.credit, amount: o.amount, currency: o.currency, at: t });
      if (o.coupon && !used.exists) { tx.set(useRef, { uid: o.uid, code: o.coupon, orderId, at: t }); if (coupon) tx.update(cRef, { uses: (coupon.uses || 0) + 1 }); }
      if (pay.token) tx.set(mRef, { token: pay.token, updatedAt: t });
      if (o.method === 'bank' && o.amount > 0) tx.update(doc(`bankTransfers/${orderId}`), { status: 'accepted', reviewedAt: t, reviewedBy: actor });
      writeEnt(tx, o.uid, a); tell(tx, o.uid, o.method === 'bank' && o.amount > 0 ? 'bank_accepted' : 'payment_paid', { orderId, amount: o.amount, currency: o.currency });
      audit(tx, actor, 'order.paid', `orders/${orderId}`, { paymentId: pay.id, amount: pay.amount });
      return { status: 'paid' };
    });
  }

  /* A payment id from the customer's browser or the webhook is only a hint: the provider is asked. */
  async function confirmPayment(paymentId, uid) {
    const p = await provider.fetch(id(paymentId)); const orderId = p.metadata && p.metadata.order_id; if (!orderId) refuse('order_not_found');
    const o = val(await doc(`orders/${id(orderId)}`).get()); if (!o || (uid && o.uid !== uid)) refuse('order_not_found');
    if (p.status === 'refunded') { await finishRefund(orderId, 'provider'); return { status: 'refunded' }; }
    if (['paid', 'captured'].includes(p.status)) return settle(orderId, { id: p.id, amount: p.amount, currency: p.currency, method: (p.source && p.source.type) || 'card', token: (p.source && p.source.token) || null }, uid || 'provider');
    if (p.status === 'failed' && o.status === 'pending' && !o.renewal) await db.runTransaction(async (tx) => {
      const ref = doc(`payments/${p.id}`); if ((await tx.get(ref)).exists) return;
      tx.set(ref, { orderId, uid: o.uid, amount: p.amount, currency: p.currency, method: (p.source && p.source.type) || 'card', status: 'failed', at: now() }); tell(tx, o.uid, 'payment_failed', { orderId }); });
    return { status: p.status };
  }

  /* ---------- bank transfer: a receipt is evidence, never access ---------- */
  async function submitProof(uid, q) {
    const orderId = id(q.orderId); const sender = text(q.sender, 120); const bankRef = text(q.bankRef, 60);
    if (!/^\d{4}-\d\d-\d\d$/.test(q.date || '')) refuse('bad_request');
    const path = `receipts/${uid}/${orderId}/${id(q.receipt)}`; if (!(await exists(path))) refuse('receipt_missing');
    return db.runTransaction(async (tx) => {
      const ref = doc(`bankTransfers/${orderId}`); const b = val(await tx.get(ref));
      if (!b || b.uid !== uid) refuse('order_not_found'); if (!['awaiting_transfer', 'rejected', 'proof_received'].includes(b.status)) refuse('already_reviewed');
      tx.update(ref, { status: 'proof_received', sender, bankRef, date: q.date, receipt: path, submittedAt: now(), reason: null });
      audit(tx, uid, 'bank.proof', `bankTransfers/${orderId}`, { bankRef }); return { status: 'proof_received' };
    });
  }
  async function reviewTransfer(admin, q) {
    const orderId = id(q.orderId);
    if (q.decision === 'accept') {
      // The reviewer states the amount seen in the bank account; it has to match the order exactly.
      const b = val(await doc(`bankTransfers/${orderId}`).get()); if (!b) refuse('order_not_found');
      if (!['proof_received', 'verifying', 'awaiting_transfer'].includes(b.status)) refuse('already_reviewed');
      if (!C.isPrice(q.receivedAmount) || q.receivedAmount !== b.amount) refuse('amount_mismatch');
      return settle(orderId, { id: 'bank_' + orderId, amount: q.receivedAmount, currency: b.currency, method: 'bank' }, admin);
    }
    const to = { verify: 'verifying', reject: 'rejected' }[q.decision]; if (!to) refuse('bad_request');
    const reason = to === 'rejected' ? text(q.reason, 300) : null;
    return db.runTransaction(async (tx) => {
      const ref = doc(`bankTransfers/${orderId}`); const b = val(await tx.get(ref)); if (!b) refuse('order_not_found');
      if (!['proof_received', 'verifying'].includes(b.status)) refuse('already_reviewed');
      tx.update(ref, { status: to, reason, reviewedAt: now(), reviewedBy: admin }); if (to === 'rejected') tell(tx, b.uid, 'bank_rejected', { orderId, reason });
      audit(tx, admin, 'bank.' + to, `bankTransfers/${orderId}`, { reason }); return { status: to };
    });
  }

  /* ---------- Google Play ---------- */
  const DEAD = 60 * 60000; // Google may renew a moment late; the hourly run settles the rest
  /* The app sends a token; what it is worth is asked from Google. Nothing is acknowledged before access is
     written, so a purchase that cannot be honoured is returned to the buyer by Google by itself. */
  async function claimPlay(uid, q) {
    const token = q.token; if (typeof token !== 'string' || token.length < 10 || token.length > 2000) refuse('bad_request');
    if (!['plan', 'product'].includes(q.kind)) refuse('bad_request');
    return q.kind === 'plan' ? syncPlaySub(uid, token, uid) : syncPlayProduct(uid, token, uid);
  }
  const ownToken = async (tx, uid, key, tag) => {
    const k = val(await tx.get(doc(`playTokens/${key}`))); if (k ? k.uid !== uid : tag && tag !== G.accountTag(uid)) refuse('purchase_of_other_account'); return k;
  };
  const gone = (e) => { if ([400, 404, 410].includes(e.status)) refuse('purchase_not_found'); throw e; };

  async function syncPlaySub(uid, token, actor) {
    const s = await play.sub(token).catch(gone); const key = G.tokenKey(token); const st = String(s.subscriptionState || '').replace('SUBSCRIPTION_STATE_', '');
    if (['PENDING', 'PENDING_PURCHASE_CANCELED'].includes(st)) refuse('payment_pending');
    const line = (s.lineItems || []).filter((l) => l.expiryTime).sort((a, b) => Date.parse(b.expiryTime) - Date.parse(a.expiryTime))[0]; if (!line) refuse('purchase_not_found');
    const end = Date.parse(line.expiryTime); const auto = !!(line.autoRenewingPlan && line.autoRenewingPlan.autoRenewEnabled); const period = line.offerDetails && line.offerDetails.basePlanId; const planId = id(line.productId);
    const gp = line.latestSuccessfulOrderId || s.latestOrderId || null; const oId = gp && G.orderKey(gp); const test = !!s.testPurchase;
    const known = oId && (await doc(`orders/${oId}`).get()).exists; const gOrder = oId && !known ? await play.order(gp) : null; const tag = s.externalAccountIdentifiers && s.externalAccountIdentifiers.obfuscatedExternalAccountId;
    const out = await db.runTransaction(async (tx) => {
      const t = now(); await ownToken(tx, uid, key, tag); const a = await account(tx, uid); const was = a.sub; const open = C.live(was, t);
      const on = ['ACTIVE', 'CANCELED', 'IN_GRACE_PERIOD'].includes(st) && (end > t || (st !== 'CANCELED' && end + DEAD > t));
      const plan = val(await tx.get(doc(`plans/${planId}`))); if (!plan) refuse('plan_unavailable');
      const mineNow = was && was.source === 'play' && was.playKey === key;
      if (!mineNow) {
        if (!on) return { status: 'expired', skipped: true }; // an old, finished purchase says nothing about today
        if (open && was.source !== 'play' && was.source !== 'trial') refuse('has_other_subscription');
        if (open && was.source === 'play' && G.tokenKey(s.linkedPurchaseToken || '') !== was.playKey && was.periodEnd >= end) return { status: was.status, skipped: true };
      } else if (was.status === 'suspended') return { status: 'suspended' };
      const oRef = oId ? doc(`orders/${oId}`) : null; const have = oRef ? (await tx.get(oRef)).exists : true; const nRef = doc('counters/invoices'); const n = ((await tx.get(nRef)).get('n') || 0) + 1;
      const start = gOrder && gOrder.createTime ? Date.parse(gOrder.createTime) : mineNow ? was.periodStart : Date.parse(s.startTime) || t;
      const sub = { uid, plan: planId, period: ['monthly', 'yearly'].includes(period) ? period : null, status: !on ? 'expired' : st === 'IN_GRACE_PERIOD' ? 'past_due' : 'active', source: 'play', playKey: key, periodStart: start, periodEnd: end, paid: 0, autoRenew: on && auto, attempt: 0, pendingPlan: null, pendingPeriod: null,
        validUntil: on ? (st === 'CANCELED' ? end : Math.max(end, t) + DEAD) : Math.min(end, t), nextActionAt: on ? Math.max(end, t + DEAD) : null, lastOrderId: oId || (mineNow ? was.lastOrderId : null), trialUsed: true, updatedAt: t };
      tx.set(doc(`subscriptions/${uid}`), sub); tx.set(doc(`playTokens/${key}`), { uid, kind: 'plan', token, at: t }, { merge: true });
      a.sub = { id: uid, ...sub }; a.plan = plan; writeEnt(tx, uid, a);
      if (oRef && !have && gOrder) {
        const amount = G.minor(gOrder.total); const currency = (gOrder.total && gOrder.total.currencyCode) || 'SAR'; const renewal = !!mineNow;
        tx.create(oRef, { uid, kind: 'plan', itemId: planId, name: plan.name || null, period: sub.period, method: 'play', coupon: null, base: amount, discount: 0, credit: 0, amount, currency, status: 'paid', paymentId: oId, playOrderId: gp, playKey: key, reference: gp, renewal, test, createdAt: start, paidAt: t, periodStart: start, periodEnd: end, expiresAt: end });
        tx.set(doc(`payments/${oId}`), { orderId: oId, uid, amount, currency, method: 'play', status: test ? 'test' : 'paid', at: t });
        if (!test) { tx.set(nRef, { n }); tx.set(doc(`invoices/${oId}`), { uid, orderId: oId, number: 'INV-' + String(n).padStart(6, '0'), item: plan.name || null, kind: 'plan', method: 'play', coupon: null, renewal, itemId: planId, period: sub.period, base: amount, discount: 0, credit: 0, amount, currency, at: t }); }
        tell(tx, uid, 'payment_paid', { orderId: oId, amount, currency }); audit(tx, actor, 'order.paid', `orders/${oId}`, { playOrderId: gp, amount, test });
      }
      if (mineNow && open && !on) { tell(tx, uid, 'subscription_ended', { plan: planId }); audit(tx, 'system', 'sub.expire', `subscriptions/${uid}`, { play: st }); }
      if (mineNow && was.status === 'active' && sub.status === 'past_due') { tell(tx, uid, 'renewal_failed', { until: end }); audit(tx, 'system', 'sub.past_due', `subscriptions/${uid}`, { play: st }); }
      return { status: sub.status, plan: planId, periodEnd: end, ack: on };
    });
    if (out.ack && s.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING') await play.ackSub(planId, token);
    return { status: out.status, plan: out.plan || null, periodEnd: out.periodEnd || null };
  }

  async function syncPlayProduct(uid, token, actor) {
    const p = await play.product(token).catch(gone); const key = G.tokenKey(token); const st = p.purchaseStateContext && p.purchaseStateContext.purchaseState; const line = (p.productLineItem || [])[0]; if (!line || !p.orderId) refuse(st === 'PENDING' ? 'payment_pending' : 'purchase_not_found');
    const pid = id(line.productId); const oId = G.orderKey(p.orderId);
    if (st === 'CANCELLED') { await finishRefund(oId, 'provider'); return { status: 'refunded' }; }
    if (st !== 'PURCHASED') refuse('payment_pending');
    const exists_ = (await doc(`orders/${oId}`).get()).exists; const g = exists_ ? null : await play.order(p.orderId); const t = now();
    await db.runTransaction(async (tx) => {
      const tag = p.obfuscatedExternalAccountId; await ownToken(tx, uid, key, tag); const item = val(await tx.get(doc(`products/${pid}`))); if (!item) refuse('product_unavailable'); const oRef = doc(`orders/${oId}`); if ((await tx.get(oRef)).exists) return;
      const amount = G.minor(g && g.total); tx.set(doc(`playTokens/${key}`), { uid, kind: 'product', token, at: t }, { merge: true });
      tx.create(oRef, { uid, kind: 'product', itemId: pid, name: item.name || null, period: null, method: 'play', coupon: null, base: amount, discount: 0, credit: 0, amount, currency: (g && g.total && g.total.currencyCode) || 'SAR', status: 'pending', playOrderId: p.orderId, playKey: key, reference: p.orderId, test: !!p.testPurchaseContext, createdAt: t, expiresAt: t + DAY });
    });
    const o = (await doc(`orders/${oId}`).get()).data(); if (o.uid !== uid) refuse('purchase_of_other_account');
    const r = await settle(oId, { id: oId, amount: o.amount, currency: o.currency, method: 'play' }, actor);
    if (r.status === 'paid' && p.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING') await play.ackProduct(pid, token);
    return { status: r.status, productId: pid };
  }

  /* Google's own messages. They only say "look again"; a token nobody has claimed waits for the app to bring it. */
  async function playNotice(n) {
    const v = n.voidedPurchaseNotification; const x = n.subscriptionNotification || n.oneTimeProductNotification || v; if (!x || !x.purchaseToken) return 'ignored';
    const k = val(await doc(`playTokens/${G.tokenKey(x.purchaseToken)}`).get()); if (!k) return 'unclaimed';
    if (v && v.orderId && v.refundType !== 2) await finishRefund(G.orderKey(v.orderId), 'provider');
    if (k.kind === 'plan') await syncPlaySub(k.uid, x.purchaseToken, 'provider'); else if (!v) await syncPlayProduct(k.uid, x.purchaseToken, 'provider'); return 'done';
  }

  /* ---------- subscription life ---------- */
  const editSub = (uid, actor, action, fn) => db.runTransaction(async (tx) => {
    const a = await account(tx, uid); const patch = await fn(a, tx); const ref = doc(`subscriptions/${uid}`);
    tx.set(ref, { ...patch, uid, updatedAt: now() }, { merge: true }); a.sub = { ...(a.sub || {}), ...patch };
    writeEnt(tx, uid, a); audit(tx, actor, action, `subscriptions/${uid}`, {}); return { status: a.sub.status, autoRenew: a.sub.autoRenew, periodEnd: a.sub.periodEnd };
  });
  const notPlay = (sub) => { if (sub && sub.source === 'play') refuse('managed_by_play'); }; // Google holds the renewal, so only Google can change it
  const cancelRenewal = (uid, actor = uid) => editSub(uid, actor, 'sub.cancel', ({ sub }) => { if (!C.live(sub, now())) refuse('no_subscription'); notPlay(sub);
    return sub.status === 'past_due' ? { autoRenew: false, status: 'expired', validUntil: now(), nextActionAt: null } : { autoRenew: false, validUntil: sub.periodEnd, pendingPlan: null, pendingPeriod: null }; });
  const resumeRenewal = (uid) => editSub(uid, uid, 'sub.resume', async ({ sub }, tx) => { notPlay(sub); if (!C.live(sub, now()) || sub.status !== 'active') refuse('no_subscription');
    if (!(await tx.get(doc(`paymentMethods/${uid}`))).exists) refuse('no_card'); const cfg = await config(tx); return { autoRenew: true, validUntil: sub.periodEnd + cfg.graceDays * DAY }; });
  const downgrade = (uid, q) => editSub(uid, uid, 'sub.downgrade', async ({ sub, plan }, tx) => { notPlay(sub); if (!C.live(sub, now()) || !sub.autoRenew) refuse('no_subscription');
    const to = val(await tx.get(doc(`plans/${id(q.plan)}`))); if (!to || !to.active || !['monthly', 'yearly'].includes(q.period) || !to[q.period]) refuse('plan_unavailable'); if (to.rank > plan.rank) refuse('use_upgrade');
    return { pendingPlan: to.id, pendingPeriod: q.period }; });
  const extend = (admin, q) => { const days = q.days; if (!Number.isInteger(days) || days < 1 || days > 400) refuse('bad_request');
    return editSub(id(q.uid), admin, 'sub.extend', ({ sub }) => { notPlay(sub); if (!C.live(sub, now())) refuse('no_subscription'); const end = sub.periodEnd + days * DAY; return { periodEnd: end, validUntil: sub.validUntil + days * DAY, nextActionAt: end }; }); };
  const suspend = (admin, q) => editSub(id(q.uid), admin, 'sub.suspend', ({ sub }) => { if (!sub) refuse('no_subscription'); return { status: 'suspended', autoRenew: false, validUntil: now(), nextActionAt: null }; });

  const startTrial = (uid, q) => db.runTransaction(async (tx) => {
    const a = await account(tx, uid); const plan = val(await tx.get(doc(`plans/${id(q.plan)}`))); const t = now();
    if (!plan || !plan.active || !(plan.trialDays > 0)) refuse('trial_unavailable'); if (a.sub) refuse('trial_used');
    const end = t + plan.trialDays * DAY;
    a.sub = { uid, plan: plan.id, period: null, status: 'trial', source: 'trial', periodStart: t, periodEnd: end, validUntil: end, nextActionAt: end, paid: 0, autoRenew: false, attempt: 0, pendingPlan: null, pendingPeriod: null, trialUsed: true, updatedAt: t };
    a.plan = plan; tx.set(doc(`subscriptions/${uid}`), a.sub); writeEnt(tx, uid, a); audit(tx, uid, 'sub.trial', `subscriptions/${uid}`, { plan: plan.id }); return { status: 'trial', periodEnd: end };
  });

  const expire = (uid) => db.runTransaction(async (tx) => { const a = await account(tx, uid); if (!a.sub || !['active', 'trial', 'past_due'].includes(a.sub.status) || a.sub.nextActionAt > now()) return;
    const patch = { status: 'expired', autoRenew: false, validUntil: Math.min(a.sub.validUntil, now()), nextActionAt: null, updatedAt: now() };
    tx.update(doc(`subscriptions/${uid}`), patch); Object.assign(a.sub, patch); writeEnt(tx, uid, a); tell(tx, uid, 'subscription_ended', { plan: a.sub.plan }); audit(tx, 'system', 'sub.expire', `subscriptions/${uid}`, {}); });

  async function renewOne(uid) {
    const cfg = await config(); const s = val(await doc(`subscriptions/${uid}`).get()); const t = now();
    if (!s || !['active', 'trial', 'past_due'].includes(s.status) || !(s.nextActionAt <= t)) return 'skip';
    if (s.source === 'play') {
      const k = val(await doc(`playTokens/${s.playKey}`).get());
      try { return (await syncPlaySub(uid, k.token, 'system')).status; }
      catch (e) { if (e.code === 'purchase_not_found') { await expire(uid); return 'expired'; } await doc(`subscriptions/${uid}`).update({ nextActionAt: t + DEAD }); return 'unknown'; }
    }
    const card = val(await doc(`paymentMethods/${uid}`).get());
    if (!s.autoRenew || !card) { await expire(uid); return 'expired'; }
    const plan = val(await doc(`plans/${s.pendingPlan || s.plan}`).get()); const period = s.pendingPeriod || s.period;
    if (!plan || !plan.active || !plan[period]) { await expire(uid); return 'expired'; }
    const orderId = `rn_${uid}_${s.periodEnd}_${s.attempt || 0}`; const oRef = doc(`orders/${orderId}`); const payId = stableId(orderId);
    await db.runTransaction(async (tx) => { if ((await tx.get(oRef)).exists) return;
      tx.create(oRef, { uid, kind: 'plan', itemId: plan.id, name: plan.name || null, period, method: 'card', coupon: null, base: plan[period], discount: 0, credit: 0, amount: plan[period], currency: cfg.currency, status: 'pending', renewal: true, from: s.periodEnd, reference: 'MRS-' + randomBytes(5).toString('hex').toUpperCase(), createdAt: t, expiresAt: t + 30 * DAY }); });
    const o = (await oRef.get()).data(); let p;
    try { p = await provider.find(payId) || await provider.charge({ id: payId, amount: o.amount, currency: o.currency, token: card.token, orderId, description: `${plan.id} ${period}`, callback: cfg.siteUrl }); }
    catch (e) { if (!(e.status >= 400 && e.status < 500 && e.status !== 429 && e.status !== 401 && e.status !== 403)) { await doc(`subscriptions/${uid}`).update({ nextActionAt: t + 3600000 }); return 'unknown'; } p = { status: 'failed' }; } // no answer: ask again later about the same payment
    if (['paid', 'captured'].includes(p.status)) return (await settle(orderId, { id: p.id, amount: p.amount, currency: p.currency, method: 'card' }, 'system')).status;
    const next = t + DAY; const last = s.periodEnd + cfg.graceDays * DAY;
    if (next >= last) { await oRef.update({ status: 'failed' }); await expire(uid); return 'expired'; }
    await db.runTransaction(async (tx) => { const a = await account(tx, uid); if (a.sub.periodEnd !== s.periodEnd || !['active', 'past_due'].includes(a.sub.status)) return; const patch = { status: 'past_due', attempt: (s.attempt || 0) + 1, nextActionAt: next, updatedAt: t };
      tx.update(oRef, { status: 'failed' }); tx.update(doc(`subscriptions/${uid}`), patch); Object.assign(a.sub, patch); writeEnt(tx, uid, a); tell(tx, uid, 'renewal_failed', { until: last }); audit(tx, 'system', 'sub.past_due', `subscriptions/${uid}`, { attempt: patch.attempt }); });
    return 'past_due';
  }
  async function daily() {
    const t = now(); const out = {};
    const due = await db.collection('subscriptions').where('nextActionAt', '<=', t).orderBy('nextActionAt').limit(300).get();
    for (const d of due.docs) { let r; try { r = await renewOne(d.id); } catch (e) { r = 'error'; console.error('renew', d.id, e.message); } out[r] = (out[r] || 0) + 1; }
    const soon = await db.collection('subscriptions').where('nextActionAt', '>', t).where('nextActionAt', '<=', t + 3 * DAY).get();
    for (const d of soon.docs) { const s = d.data(); if (s.status === 'past_due' || s.reminded === s.periodEnd) continue;
      await db.runTransaction(async (tx) => { tx.update(d.ref, { reminded: s.periodEnd }); tell(tx, d.id, s.autoRenew ? 'renews_soon' : 'ends_soon', { at: s.periodEnd }); }); }
    const go = await db.collection('products').where('status', '==', 'scheduled').where('publishAt', '<=', t).get();
    for (const d of go.docs) await d.ref.update({ status: 'published', addedAt: t });
    return out;
  }

  /* ---------- refunds ---------- */
  async function refund(admin, q) {
    const orderId = id(q.orderId); const reason = text(q.reason, 300); const ref = doc(`orders/${orderId}`);
    const o = await db.runTransaction(async (tx) => { const x = val(await tx.get(ref)); if (!x) refuse('order_not_found'); if (!['paid', 'refunding'].includes(x.status)) refuse('not_refundable');
      if (x.kind === 'plan') { const s = val(await tx.get(doc(`subscriptions/${x.uid}`))); if (!s || s.lastOrderId !== orderId) refuse('refund_latest_first'); }
      tx.update(ref, { status: 'refunding', refundReason: reason }); audit(tx, admin, 'refund.start', `orders/${orderId}`, { reason }); return x; });
    if (o.method === 'play') { const g = await play.order(o.playOrderId); if (g.state !== 'REFUNDED') await play.refund(o.playOrderId); }
    else if (o.method === 'card' && o.amount > 0) { const p = await provider.fetch(o.paymentId); if (p.status !== 'refunded') { const r = await provider.refund(o.paymentId); if (r.status !== 'refunded') refuse('refund_failed'); } }
    else if (o.amount > 0 && !q.transferred) refuse('confirm_bank_refund'); // money goes back from the bank by hand first
    await finishRefund(orderId, admin); if (o.method === 'play' && o.kind === 'plan') await renewSoon(o.uid); return { status: 'refunded' };
  }
  /* Google ended the subscription with the refund: look now, and again within the hour if its answer lags. */
  const renewSoon = async (uid) => { await doc(`subscriptions/${uid}`).update({ nextActionAt: now() }); await renewOne(uid); };
  const finishRefund = (orderId, actor) => db.runTransaction(async (tx) => {
    const ref = doc(`orders/${orderId}`); const o = val(await tx.get(ref)); if (!o || !['paid', 'refunding'].includes(o.status)) return; const a = await account(tx, o.uid); const t = now();
    if (o.kind === 'plan' && o.method !== 'play' && a.sub && a.sub.lastOrderId === orderId) { const end = Math.max(t, o.periodStart); const patch = { autoRenew: false, periodEnd: end, validUntil: end, nextActionAt: end > t ? end : null, paid: Math.max(0, a.sub.paid - o.amount - o.credit), status: end > t ? a.sub.status : 'expired', updatedAt: t };
      tx.update(doc(`subscriptions/${o.uid}`), patch); Object.assign(a.sub, patch); }
    if (o.kind === 'product') { tx.set(doc(`purchases/${o.uid}_${o.itemId}`), { status: 'refunded' }, { merge: true }); tx.set(doc(`licenses/${orderId}`), { status: 'revoked' }, { merge: true }); a.purchases = a.purchases.filter((p) => p.productId !== o.itemId); }
    tx.update(ref, { status: 'refunded', refundedAt: t }); if (o.paymentId) tx.set(doc(`payments/${o.paymentId}`), { status: 'refunded', refundedAt: t }, { merge: true });
    if (o.method === 'bank' && o.amount > 0) tx.set(doc(`bankTransfers/${orderId}`), { status: 'refunded' }, { merge: true });
    if (!o.test) tx.set(doc(`invoices/${orderId}`), { refundedAt: t }, { merge: true });
    writeEnt(tx, o.uid, a); tell(tx, o.uid, 'refunded', { orderId, amount: o.amount, currency: o.currency }); audit(tx, actor, 'refund.done', `orders/${orderId}`, {});
  });

  /* ---------- paid files ---------- */
  async function download(uid, q) {
    const pid = id(q.productId);
    const path = await db.runTransaction(async (tx) => {
      const t = now(); const m = C.month(t); const dRef = doc(`downloads/${uid}_${pid}_${m}`); const uRef = doc(`usage/${uid}_${m}`);
      const [p, f, e, fr, k, d, u] = await Promise.all([tx.get(doc(`products/${pid}`)), tx.get(doc(`productFiles/${pid}`)), tx.get(doc(`entitlements/${uid}`)), tx.get(doc('plans/free')), tx.get(db.collection('products').where('items', 'array-contains', pid)), tx.get(dRef), tx.get(uRef)]);
      const ent = val(e); const free = val(fr) || FREE; const got = C.access(val(p), k.docs.map((x) => x.id), ent, free, t); if (!got.ok) refuse(got.why); if (!f.exists) refuse('file_missing');
      const used = u.get('downloads') || 0; const max = C.limitsNow(ent, free, t).downloadsPerMonth;
      if (!d.exists && got.by !== 'purchase' && max >= 0 && used >= max) refuse('download_limit');
      if (!d.exists) { tx.set(dRef, { uid, productId: pid, by: got.by, at: t }); if (got.by !== 'purchase') tx.set(uRef, { uid, month: m, downloads: used + 1 }, { merge: true }); tx.update(p.ref, { downloads: (p.get('downloads') || 0) + 1 }); }
      return f.get('path');
    });
    return { url: await sign(path), expiresIn: 300 };
  }

  /* ---------- administration ---------- */
  const str = (n) => (x) => typeof x === 'string' && x.length <= n; const int = (x) => Number.isInteger(x) && x >= 0; const bool = (x) => typeof x === 'boolean';
  const both = (n) => (x) => x && typeof x === 'object' && Object.keys(x).every((k) => k === 'en' || k === 'ar') && str(n)(x.en) && str(n)(x.ar); const oneOf = (...a) => (x) => a.includes(x); const ids = (x) => Array.isArray(x) && x.length <= 500 && x.every((i) => /^[\w-]{1,80}$/.test(i));
  const lim = (x) => x && Object.keys(x).sort().join() === 'downloadsPerMonth,exportsPerMonth,maxExportHeight,storageBytes' && Object.values(x).every((n) => Number.isInteger(n) && n >= -1);
  const pct = (x) => Number.isInteger(x) && x >= 0 && x <= 100;
  const SHAPES = {
    plans: { name: both(80), about: both(600), rank: int, monthly: int, yearly: int, limits: lim, commercial: bool, trialDays: int, active: bool },
    products: { name: both(120), about: both(2000), kind: oneOf('template', 'logo', 'video-template', 'reel', 'ad', 'type', 'transition', 'background', 'video', 'photo', 'sfx', 'music', 'pack'), category: str(80), price: int, access: oneOf('free', 'plan', 'purchase'), minRank: int, license: oneOf('personal', 'commercial'), items: ids, poster: str(500), preview: str(500), size: int, format: str(40), status: oneOf('draft', 'scheduled', 'published', 'archived'), publishAt: int },
    categories: { name: both(80), order: int, active: bool },
    coupons: { percent: pct, amount: int, active: bool, startsAt: int, endsAt: int, maxUses: int, kind: oneOf('', 'plan', 'product'), items: ids, period: oneOf('', 'monthly', 'yearly') },
    config: { currency: (x) => /^[A-Z]{3}$/.test(x), graceDays: (x) => int(x) && x <= 30, bankDays: (x) => int(x) && x >= 1 && x <= 60, siteUrl: (x) => /^https:\/\//.test(x), bank: (x) => x === null || (x && str(120)(x.name) && str(120)(x.holder) && /^SA\d{22}$/.test(x.iban) && Object.keys(x).length === 3) },
  };
  /* The public part of the settings: what the checkout page needs before anyone signs in. */
  SHAPES.store = { publishableKey: (x) => x === '' || /^pk_(test|live)_\w{10,80}$/.test(x), methods: (x) => Array.isArray(x) && x.every((m) => ['creditcard', 'applepay', 'stcpay'].includes(m)), bank: bool, appleLogin: bool, label: str(60) };
  /* Which studio templates ask for a plan when saved, and whether saving above 1080p does. Public: the studio and the app read it. */
  SHAPES.pro = { on: bool, hd: bool, templates: ids };
  async function adminSave(admin, q) {
    const shape = Object.hasOwn(SHAPES, q.type) ? SHAPES[q.type] : refuse('bad_request'); const key = q.type === 'config' ? 'commerce' : ['store', 'pro'].includes(q.type) ? q.type : q.type === 'coupons' ? id(String(q.id).toUpperCase()) : id(q.id);
    const data = q.data; if (!data || typeof data !== 'object') refuse('bad_request');
    for (const [k, v] of Object.entries(data)) if (!Object.hasOwn(shape, k) || !shape[k](v)) refuse('bad_field:' + k);
    return db.runTransaction(async (tx) => {
      /* nobody may be asked for a plan that is not on sale */
      if (q.type === 'pro' && data.on === true) { const p = await tx.get(db.collection('plans').where('active', '==', true)); if (!p.docs.some((d) => d.id !== 'free' && (d.get('monthly') > 0 || d.get('yearly') > 0))) refuse('no_plan_on_sale'); }
      const ref = doc(['store', 'pro'].includes(q.type) ? 'config/' + q.type : `${q.type}/${key}`); const old = await tx.get(ref);
      if (!old.exists && !['config', 'store', 'pro'].includes(q.type)) { const need = { plans: ['name', 'rank', 'monthly', 'yearly', 'limits', 'active'], products: ['name', 'kind', 'price', 'access', 'minRank', 'status'], categories: ['name', 'order'], coupons: ['active'] }[q.type]; for (const k of need) if (!(k in data)) refuse('missing:' + k); }
      const extra = !old.exists && q.type === 'products' ? { downloads: 0, addedAt: now() } : {}; tx.set(ref, { ...data, ...extra, updatedAt: now() }, { merge: true });
      audit(tx, admin, 'admin.save', `${q.type}/${key}`, { fields: Object.keys(data) }); return { id: key }; });
  }
  async function attachFile(admin, q) { const pid = id(q.productId); const path = `products/${pid}/${text(q.file, 120)}`; if (/\.\.|\/\//.test(path) || /\//.test(q.file)) refuse('bad_request');
    return db.runTransaction(async (tx) => { if (!(await tx.get(doc(`products/${pid}`))).exists) refuse('product_unavailable'); tx.set(doc(`productFiles/${pid}`), { path, updatedAt: now() }); audit(tx, admin, 'admin.file', `products/${pid}`, {}); return { ok: true }; }); }
  async function stats() {
    const t = now(); const since = Date.UTC(new Date(t + 3 * 3600000).getUTCFullYear(), new Date(t + 3 * 3600000).getUTCMonth(), 1) - 3 * 3600000; const n = async (q) => (await q.count().get()).data().count; const { AggregateField } = require('firebase-admin/firestore');
    const sum = async (q) => (await q.aggregate({ s: AggregateField.sum('amount') }).get()).data().s || 0; const S = db.collection('subscriptions'); const P = db.collection('payments').where('status', '==', 'paid').where('currency', '==', (await config()).currency);
    const [users, active, pastDue, expired, revenue, revenueMonth, purchases, pendingBank] = await Promise.all([n(db.collection('users')), n(S.where('status', '==', 'active')), n(S.where('status', '==', 'past_due')), n(S.where('status', '==', 'expired')), sum(P), sum(P.where('at', '>=', since)), n(db.collection('purchases').where('status', '==', 'owned')), n(db.collection('bankTransfers').where('status', 'in', ['proof_received', 'verifying']))]);
    return { users, active, pastDue, expired, revenue, revenueMonth, purchases, pendingBank };
  }
  /* ---------- customers, messages, reports ---------- */
  async function findUser(q) {
    const s = text(q.query, 200); let u;
    try { u = s.includes('@') ? await auth.getUserByEmail(s) : await auth.getUser(id(s)); } catch (e) { if (/user-not-found/.test(e.code || '')) refuse('user_not_found'); throw e; }
    const dev = await db.collection(`users/${u.uid}/devices`).get(); const act = await db.collection(`users/${u.uid}/activity`).orderBy('at', 'desc').limit(20).get();
    const ms = (x) => (x && x.toMillis ? x.toMillis() : x || null);
    return { uid: u.uid, email: u.email || null, name: u.displayName || null, verified: u.emailVerified, disabled: u.disabled, createdAt: Date.parse(u.metadata.creationTime), lastSignIn: Date.parse(u.metadata.lastSignInTime) || null,
      devices: dev.docs.map((d) => ({ model: d.get('model') || d.get('platform') || '', revoked: !!d.get('revoked'), lastSeen: ms(d.get('lastSeen')) })), activity: act.docs.map((d) => ({ type: d.get('type'), device: d.get('device') || '', at: ms(d.get('at')) })) };
  }
  async function setUser(admin, q) {
    const uid = id(q.uid); if (!bool(q.disabled)) refuse('bad_request'); if (uid === admin) refuse('not_yourself');
    await auth.updateUser(uid, { disabled: q.disabled }); if (q.disabled) await auth.revokeRefreshTokens(uid);
    await db.runTransaction(async (tx) => audit(tx, admin, q.disabled ? 'user.disable' : 'user.enable', `users/${uid}`)); return { disabled: q.disabled };
  }
  async function notify(admin, q) {
    if (!both(120)(q.title) || !both(500)(q.body) || !q.title.ar || !q.title.en) refuse('bad_request');
    const base = q.audience === 'all' ? db.collection('users').select() : db.collection('entitlements').where('plan', '==', id(q.audience)).where('validUntil', '>', now()).select();
    let last = null; let n = 0;
    for (;;) { let x = base.limit(400); if (last) x = x.startAfter(last); const s = await x.get(); if (s.empty) break; const b = db.batch();
      s.docs.forEach((d) => b.create(db.collection(`users/${d.id}/notifications`).doc(), { type: 'message', data: { title: q.title, body: q.body }, read: false, at: now() })); await b.commit(); n += s.size; last = s.docs[s.size - 1]; if (s.size < 400) break; }
    await db.runTransaction(async (tx) => audit(tx, admin, 'message.send', q.audience, { count: n })); return { count: n };
  }
  /* Everything is counted from invoices, so the report always adds up to the money that came in. */
  async function report(q) {
    const { from, to } = q; if (!int(from) || !int(to) || to <= from || to - from > 400 * DAY) refuse('bad_request'); const MAX = 10000;
    const s = await db.collection('invoices').where('at', '>=', from).where('at', '<', to).orderBy('at').limit(MAX).get(); const add = (o, k, v) => { const x = o[k] || (o[k] = { count: 0, amount: 0 }); x.count++; x.amount += v; };
    const out = { gross: 0, refunded: 0, net: 0, count: 0, renewals: 0, truncated: s.size === MAX, days: {}, items: {}, methods: {}, coupons: {}, names: {}, other: {} }; const payers = new Set(); const cur = (await config()).currency; // Play buyers abroad pay in their own money, which is never added to riyals
    s.docs.forEach((d) => { const i = d.data(); if (!i.amount) return; if (i.currency !== cur) { if (!i.refundedAt) add(out.other, i.currency, i.amount); return; } out.gross += i.amount; out.count++; payers.add(i.uid); if (i.renewal) out.renewals++; if (i.refundedAt) { out.refunded += i.amount; return; }
      add(out.days, new Date(i.at + 3 * 3600000).toISOString().slice(0, 10), i.amount); const k = `${i.kind}:${i.itemId}`; add(out.items, k, i.amount); out.names[k] = i.item; add(out.methods, i.method, i.amount); if (i.coupon) add(out.coupons, i.coupon, i.amount); });
    out.net = out.gross - out.refunded; out.payers = payers.size; out.average = out.count ? Math.round(out.gross / out.count) : 0;
    out.ended = (await db.collection('auditLogs').where('action', '==', 'sub.expire').where('at', '>=', from).where('at', '<', to).count().get()).data().count;
    out.top = (await db.collection('products').orderBy('downloads', 'desc').limit(10).get()).docs.map((d) => ({ id: d.id, name: d.get('name'), downloads: d.get('downloads') || 0 })).filter((x) => x.downloads); return out;
  }
  return { claimPlay, playNotice, findUser, setUser, notify, report, createOrder, confirmPayment, settle, submitProof, reviewTransfer, cancelRenewal, resumeRenewal, downgrade, extend, suspend, startTrial, renewOne, daily, refund, download, adminSave, attachFile, stats };
};
