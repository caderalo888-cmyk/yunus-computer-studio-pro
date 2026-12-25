const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");
initializeApp();
const db = getFirestore();
function requireAdmin(req) {
  if (!req.auth || req.auth.token.admin !== true) throw new HttpsError("permission-denied", "Admin access required.");
}
exports.createEmployeeProfile = onCall(async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Login required.");
  const uid = req.auth.uid;
  const ref = db.doc(`users/${uid}`);
  const snap = await ref.get();
  if (snap.exists) return { ok: true, existing: true };
  await ref.set({
    uid, role: "employee", trialStartedAt: FieldValue.serverTimestamp(),
    subscriptionUntil: null, createdAt: FieldValue.serverTimestamp(),
    displayName: String(req.data.displayName || "").slice(0, 80)
  });
  await getAuth().setCustomUserClaims(uid, { employee: true });
  return { ok: true };
});
exports.approvePayment = onCall(async (req) => {
  requireAdmin(req);
  const { requestId, days = 30 } = req.data || {};
  if (!requestId || !Number.isInteger(days) || days < 1 || days > 365) throw new HttpsError("invalid-argument", "Invalid payment request.");
  const ref = db.doc(`paymentRequests/${requestId}`);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data().status !== "pending") throw new HttpsError("failed-precondition", "Request not pending.");
    const uid = snap.data().uid;
    const userRef = db.doc(`users/${uid}`);
    const until = Timestamp.fromMillis(Date.now() + days * 86400000);
    tx.update(ref, { status: "approved", approvedAt: FieldValue.serverTimestamp(), approvedBy: req.auth.uid, days });
    tx.set(userRef, { subscriptionUntil: until }, { merge: true });
  });
  return { ok: true };
});
exports.rejectPayment = onCall(async (req) => {
  requireAdmin(req);
  const { requestId } = req.data || {};
  if (!requestId) throw new HttpsError("invalid-argument", "Request ID required.");
  const ref = db.doc(`paymentRequests/${requestId}`);
  const snap = await ref.get();
  if (!snap.exists || snap.data().status !== "pending") throw new HttpsError("failed-precondition", "Request not pending.");
  await ref.update({ status: "rejected", reviewedAt: FieldValue.serverTimestamp(), reviewedBy: req.auth.uid });
  return { ok: true };
});
