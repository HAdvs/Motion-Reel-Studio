/* Server side of Motion Reel Studio: work the client must not be trusted to do. */
const { onDocumentCreated, onDocumentWritten } = require('firebase-functions/v2/firestore');
const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

/* A new device signed in: tell the account's other devices. */
exports.newDeviceAlert = onDocumentCreated('users/{uid}/devices/{did}', async (ev) => {
  const { uid, did } = ev.params;
  const d = ev.data.data() || {};
  const others = await db.collection(`users/${uid}/devices`).get();
  const tokens = others.docs.filter((x) => x.id !== did && !x.get('revoked') && x.get('fcmToken')).map((x) => x.get('fcmToken'));
  if (!tokens.length) return;
  await admin.messaging().sendEachForMulticast({
    tokens,
    data: { kind: 'security', title: 'New sign-in · دخول جديد', body: `${d.model || d.platform || 'A device'} signed in to your account · تم الدخول إلى حسابك من ${d.model || 'جهاز'}` },
    android: { priority: 'high' },
  });
});

/* "Sign out of all devices": revoke every refresh token, so no session can be renewed. */
exports.signOutAll = onDocumentWritten('users/{uid}', async (ev) => {
  const before = ev.data.before.exists ? ev.data.before.get('signOutAllAt') : null;
  const after = ev.data.after.exists ? ev.data.after.get('signOutAllAt') : null;
  if (!after || (before && before.isEqual(after))) return;
  await admin.auth().revokeRefreshTokens(ev.params.uid);
  const devs = await db.collection(`users/${ev.params.uid}/devices`).get();
  const batch = db.batch();
  devs.forEach((x) => batch.update(x.ref, { revoked: true }));
  await batch.commit();
});

/* A device marked as signed out: revoke tokens when it is the only active session left is not needed;
   the device signs itself out on its next snapshot, and its token stops getting pushes. */
exports.deviceRevoked = onDocumentWritten('users/{uid}/devices/{did}', async (ev) => {
  const a = ev.data.after.exists ? ev.data.after.data() : null;
  if (a && a.revoked && a.fcmToken) await ev.data.after.ref.update({ fcmToken: admin.firestore.FieldValue.delete() });
});

/* Store, subscriptions, payments and paid files. */
Object.assign(exports, require('./commerce'));
