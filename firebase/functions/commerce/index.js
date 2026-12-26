/* Public entry points of the commerce service. */
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { onMessagePublished } = require('firebase-functions/v2/pubsub');
const { defineSecret, defineString } = require('firebase-functions/params');
const { timingSafeEqual, createHash } = require('crypto');
const admin = require('firebase-admin');
const { moyasar } = require('./moyasar');
const { play } = require('./play');
const { Refused } = require('./core');
const KEY = defineSecret('MOYASAR_SECRET_KEY'); const HOOK = defineSecret('MOYASAR_WEBHOOK_SECRET'); const OWNER = defineString('OWNER_EMAIL'); const PKG = 'com.hadvs.motionreelstudio';
const LOCAL = process.env.FUNCTIONS_EMULATOR === 'true'; // links cannot be signed and Moyasar is not reachable in the emulator
let G; const bearer = async () => { if (LOCAL) return 'emulator'; const { GoogleAuth } = require('google-auth-library'); G = G || new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/androidpublisher' }); return G.getAccessToken(); };
let S; const svc = () => S || (S = require('./service')({ db: admin.firestore(), provider: moyasar(KEY.value(), LOCAL && process.env.MOYASAR_BASE || undefined), auth: admin.auth(),
  play: play({ pkg: PKG, base: LOCAL && process.env.PLAY_BASE || undefined, bearer }),
  exists: async (p) => (await admin.storage().bucket().file(p).exists())[0],
  sign: async (p) => LOCAL ? `http://127.0.0.1:9199/signed/${p}` : (await admin.storage().bucket().file(p).getSignedUrl({ version: 'v4', action: 'read', expires: Date.now() + 300000 }))[0] }));

const wrap = (check, fn) => onCall({ secrets: [KEY] }, async (r) => {
  if (!r.auth) throw new HttpsError('unauthenticated', 'sign_in');
  if (check && r.auth.token.admin !== true) throw new HttpsError('permission-denied', 'admin_only');
  try { return await fn(svc(), r.auth.uid, r.data || {}); }
  catch (e) { if (e instanceof Refused) throw new HttpsError('failed-precondition', e.code); console.error(e); throw new HttpsError('internal', 'try_again'); }
});
const user = (fn) => wrap(false, fn); const boss = (fn) => wrap(true, fn);

exports.createOrder = user((s, u, d) => s.createOrder(u, d));
exports.confirmPayment = user((s, u, d) => s.confirmPayment(d.paymentId, u));
exports.submitTransferProof = user((s, u, d) => s.submitProof(u, d));
exports.cancelRenewal = user((s, u) => s.cancelRenewal(u));
exports.resumeRenewal = user((s, u) => s.resumeRenewal(u));
exports.downgradePlan = user((s, u, d) => s.downgrade(u, d));
exports.startTrial = user((s, u, d) => s.startTrial(u, d));
exports.claimPlayPurchase = user((s, u, d) => s.claimPlay(u, d));
exports.getDownload = user((s, u, d) => s.download(u, d));

exports.adminSave = boss((s, u, d) => s.adminSave(u, d));
exports.adminAttachFile = boss((s, u, d) => s.attachFile(u, d));
exports.adminReviewTransfer = boss((s, u, d) => s.reviewTransfer(u, d));
exports.adminRefund = boss((s, u, d) => s.refund(u, d));
exports.adminExtend = boss((s, u, d) => s.extend(u, d));
exports.adminSuspend = boss((s, u, d) => s.suspend(u, d));
exports.adminStats = boss((s) => s.stats());
exports.adminReport = boss((s, u, d) => s.report(d));
exports.adminFindUser = boss((s, u, d) => s.findUser(d));
exports.adminSetUser = boss((s, u, d) => s.setUser(u, d));
exports.adminNotify = boss((s, u, d) => s.notify(u, d));

/* The studio owner becomes the first administrator: only the verified address set at deployment. */
exports.claimOwner = onCall(async (r) => {
  const t = r.auth && r.auth.token; if (!t || !t.email_verified || !OWNER.value() || String(t.email).toLowerCase() !== OWNER.value().toLowerCase()) throw new HttpsError('permission-denied', 'admin_only');
  const u = await admin.auth().getUser(r.auth.uid); await admin.auth().setCustomUserClaims(r.auth.uid, { ...(u.customClaims || {}), admin: true });
  await admin.firestore().collection('auditLogs').add({ actor: r.auth.uid, action: 'admin.claim', target: r.auth.uid, detail: {}, at: Date.now() }); return { ok: true };
});

const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
exports.moyasarWebhook = onRequest({ secrets: [KEY, HOOK] }, async (req, res) => {
  const b = req.body || {}; if (req.method !== 'POST' || !HOOK.value() || !same(b.secret_token || '', HOOK.value())) return res.status(401).send('no');
  try { if (/^payment_/.test(b.type) && b.data && b.data.id) await svc().confirmPayment(b.data.id, null); res.status(200).send('ok'); }
  catch (e) { if (e instanceof Refused) return res.status(200).send(e.code); console.error(e); res.status(500).send('retry'); } // the provider sends it again
});
/* Play Console → Monetization setup → this topic. An error makes Pub/Sub deliver the message again. */
exports.playNotifications = onMessagePublished({ topic: 'play-billing', secrets: [KEY], retry: true }, async (e) => {
  const n = e.data.message.json; if (!n || n.packageName !== PKG || Date.now() - Date.parse(e.data.message.publishTime || e.time) > 3 * 864e5) return;
  try { console.log('play', await svc().playNotice(n)); } catch (x) { if (x instanceof Refused) { console.log('play', x.code); return; } throw x; }
});
exports.commerceSchedule = onSchedule({ schedule: 'every 60 minutes', timeZone: 'Asia/Riyadh', secrets: [KEY], timeoutSeconds: 540, retryCount: 1 }, async () => { console.log('commerce', await svc().daily()); });
