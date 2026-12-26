/* Shared by the store and the dashboard: account, language, formatting, server calls. Same Firebase app name as the studio, so one sign-in serves all three. */
const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';
const UI = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('mrs-ui') || '{}'); } catch (e) {} return { lang: o.lang === 'en' ? 'en' : 'ar', theme: o.theme === 'night' ? 'night' : 'day' }; })();
const t = (ar, en) => (UI.lang === 'ar' ? ar : en);
const tx = (o) => (o ? o[UI.lang] || o.ar || o.en || '' : '');
class Html { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (v) => (v instanceof Html ? v.s : Array.isArray(v) ? v.map(put).join('') : v === false || v == null ? '' : esc(v));
/* Every value placed in markup is escaped unless it was itself built with h``. */
const h = (s, ...v) => new Html(s.reduce((a, x, i) => a + x + (i < v.length ? put(v[i]) : ''), ''));
const link = (u) => (/^https:\/\//.test(u || '') || /^http:\/\/127\.0\.0\.1/.test(u || '') || /^store\//.test(u || '') ? u : '');
const $ = (q, r = document) => r.querySelector(q); const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const loc = () => (UI.lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB');
const money = (n, cur = 'SAR') => cur === 'SAR' && UI.lang === 'ar' ? new Intl.NumberFormat(loc(), { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(n / 100) + ' ريال' : new Intl.NumberFormat(loc(), { style: 'currency', currency: cur, minimumFractionDigits: n % 100 ? 2 : 0 }).format(n / 100);
const num = (n) => new Intl.NumberFormat(loc()).format(n || 0);
const days = (n) => t(`${num(n)} ${n >= 3 && n <= 10 ? 'أيام' : 'يوماً'}`, `${num(n)} days`);
const day = (ms) => (ms ? new Date(ms).toLocaleDateString(loc(), { dateStyle: 'medium' }) : '—');
const when = (ms) => (ms ? new Date(ms).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' }) : '—');
const bytes = (n) => (n >= 1e9 ? num(+(n / 1e9).toFixed(1)) + ' GB' : n >= 1e6 ? num(+(n / 1e6).toFixed(1)) + ' MB' : num(Math.ceil((n || 0) / 1e3)) + ' KB');

const FB = { on: false, user: null, admin: false, known: false, err: '' };
async function boot(onUser) {
  const cfg = window.MRS_FB;
  try {
    if (!cfg || !cfg.apiKey) throw new Error('no config');
    const [A, U, F, ST, FN] = await Promise.all(['app', 'auth', 'firestore', 'storage', 'functions'].map((f) => import(`${SDK}firebase-${f}.js`)));
    const c = { ...cfg }; delete c.emulator; const app = A.initializeApp(c, 'mrs'); Object.assign(FB, { A, U, F, ST, FN, auth: U.initializeAuth(app,{persistence:[U.browserLocalPersistence,U.indexedDBLocalPersistence,U.browserSessionPersistence],popupRedirectResolver:U.browserPopupRedirectResolver}), db: F.getFirestore(app), st: ST.getStorage(app), fn: FN.getFunctions(app) });
    const e = cfg.emulator; if (e) { U.connectAuthEmulator(FB.auth, e.auth, { disableWarnings: true }); F.connectFirestoreEmulator(FB.db, e.host, e.firestore); ST.connectStorageEmulator(FB.st, e.host, e.storage); FN.connectFunctionsEmulator(FB.fn, e.host, 5001); }
    FB.auth.languageCode = UI.lang; FB.on = true;
    U.onAuthStateChanged(FB.auth, async (u) => { FB.user = u; FB.admin = u ? (await u.getIdTokenResult().catch(() => ({ claims: {} }))).claims.admin === true : false; FB.known = true; if (u) F.setDoc(F.doc(FB.db, 'users', u.uid), { name: u.displayName || '' }, { merge: true }).catch(() => {}); onUser(u); });
  } catch (e) { console.warn('account service', e); FB.err = String(e); FB.known = true; onUser(null); }
}
const SAY = {
  sign_in: ['سجّل الدخول أولاً.', 'Sign in first.'], admin_only: ['هذه الصفحة للمديرين فقط.', 'This page is for administrators only.'], try_again: ['تعذّر إتمام العملية. حاول مرة أخرى.', 'That did not go through. Try again.'],
  coupon_invalid: ['هذا الكوبون غير صالح.', 'This coupon is not valid.'], coupon_expired: ['انتهت صلاحية هذا الكوبون.', 'This coupon has expired.'], coupon_used: ['استخدمت هذا الكوبون من قبل.', 'You have already used this coupon.'], coupon_used_up: ['استُنفد عدد مرات استخدام هذا الكوبون.', 'This coupon has been fully used.'], coupon_not_for_item: ['هذا الكوبون لا يشمل هذا العنصر.', 'This coupon does not cover this item.'],
  plan_unavailable: ['هذه الباقة غير متاحة حالياً.', 'This plan is not available now.'], product_unavailable: ['هذا المنتج غير متاح حالياً.', 'This product is not available now.'], already_owned: ['اشتريت هذا المنتج من قبل. ستجده في حسابك.', 'You already own this. It is in your account.'], downgrade_at_period_end: ['الانتقال إلى باقة أصغر يبدأ مع نهاية المدة الحالية. اختره من صفحة حسابك.', 'A smaller plan starts when the current period ends. Choose it from your account.'], credit_exceeds_price: ['رصيد باقتك الحالية أكبر من سعر هذه المدة. اختر المدة السنوية.', 'Your unused balance is more than this price. Choose the yearly period.'],
  bank_unavailable: ['التحويل البنكي غير متاح حالياً.', 'Bank transfer is not available now.'], order_not_found: ['لم نجد هذا الطلب في حسابك.', 'This order is not in your account.'], already_reviewed: ['تمت مراجعة هذا التحويل من قبل.', 'This transfer has already been reviewed.'], receipt_missing: ['لم يصل ملف الإيصال. ارفعه مرة أخرى.', 'The receipt did not arrive. Upload it again.'], amount_mismatch: ['المبلغ المدخل لا يطابق مبلغ الطلب.', 'The amount entered does not match the order.'],
  no_plan_on_sale: ['اعرض باقة مدفوعة للبيع أولاً، حتى يجد العميل ما يشترك به.', 'Put a paid plan on sale first, so customers have something to subscribe to.'], no_subscription: ['لا يوجد اشتراك فعّال.', 'There is no active subscription.'], no_card: ['لا توجد بطاقة محفوظة للتجديد.', 'There is no saved card to renew with.'], trial_used: ['استخدمت الفترة التجريبية من قبل.', 'You have already had a trial.'], trial_unavailable: ['لا توجد فترة تجريبية لهذه الباقة.', 'This plan has no trial.'],
  needs_plan: ['يحتاج هذا الملف إلى اشتراك فعّال.', 'This file needs an active subscription.'], needs_purchase: ['اشترِ هذا المنتج لتنزيله.', 'Buy this product to download it.'], download_limit: ['وصلت إلى حد التنزيلات لهذا الشهر.', 'You have reached this month’s download limit.'], file_missing: ['لم يُرفع ملف هذا المنتج بعد.', 'This product has no file yet.'],
  managed_by_play: ['هذا الاشتراك من Google Play، ويُدار من هناك.', 'This plan was bought in Google Play and is managed there.'],
  not_refundable: ['لا يمكن استرداد هذا الطلب.', 'This order cannot be refunded.'], refund_latest_first: ['استرد أحدث دفعة لهذا الاشتراك أولاً.', 'Refund the latest payment of this subscription first.'], refund_failed: ['لم يقبل مزود الدفع الاسترداد.', 'The payment provider did not accept the refund.'], confirm_bank_refund: ['حوّل المبلغ إلى العميل ثم أكّد ذلك.', 'Send the money back first, then confirm it.'], user_not_found: ['لا يوجد حساب بهذا البريد.', 'No account uses this email.'], not_yourself: ['لا يمكنك إيقاف حسابك.', 'You cannot disable your own account.'], bad_request: ['راجع الحقول المدخلة.', 'Check the fields.'],
  offline: ['الخدمة غير متاحة الآن. تحقق من الاتصال وحاول مرة أخرى.', 'The service is not reachable. Check your connection and try again.'],
};
const say = (c) => { const k = String(c || '').split(':'); const m = SAY[k[0]]; if (m) return t(...m); if (/^(bad_field|missing)$/.test(k[0])) return t('راجع الحقل: ', 'Check the field: ') + k[1]; return t(...SAY.try_again); };
async function call(name, data = {}) { if (!FB.on) throw new Error(say('offline')); try { return (await FB.FN.httpsCallable(FB.fn, name)(data)).data; } catch (e) { const x = new Error(/not-found|unavailable/.test(e.code) || e.message === 'internal' ? say('offline') : say(e.message)); x.code = e.message; throw x; } }
const rows = async (q) => (await FB.F.getDocs(q)).docs.map((d) => ({ id: d.id, ...d.data() }));
const one = async (p) => { const s = await FB.F.getDoc(FB.F.doc(FB.db, p)); return s.exists() ? { id: s.id, ...s.data() } : null; };
const col = (p) => FB.F.collection(FB.db, p); const mine = (c) => rows(FB.F.query(col(c), FB.F.where('uid', '==', FB.user.uid)));
const newest = (k) => (a, b) => (b[k] || 0) - (a[k] || 0);

let toastT; function toast(m) { const e = $('#toast'); e.textContent = m; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 5000); }
/* Runs a button's work once: the button is locked until the answer arrives, and a failure is shown next to it. */
async function busy(b, fn) { if (b && b.disabled) return; const er = b && (b.closest('form,dialog,.box') || document).querySelector('.err'); if (er) er.textContent = ''; if (b) b.disabled = true; try { return await fn(); } catch (e) { console.warn(e); if (er) er.textContent = e.message; else toast(e.message); } finally { if (b) b.disabled = false; } }
function dialog(body, big, onClose) { const d = document.createElement('dialog'); d.className = big ? 'big' : ''; d.innerHTML = String(body); document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); d.addEventListener('close', () => { d.remove(); if (onClose) onClose(); }); d.showModal(); return d; }
const head = (s) => h`<div class="row sp" style="flex-wrap:nowrap"><h2>${s}</h2><button type="button" class="x" data-x aria-label="${t('إغلاق', 'Close')}">×</button></div>`;
const formData = (f) => Object.fromEntries(new FormData(f));

const AUTH = { 'auth/invalid-credential': ['البريد أو كلمة المرور غير صحيحة.', 'The email or password is not right.'], 'auth/email-already-in-use': ['هذا البريد مسجّل. سجّل الدخول به.', 'This email already has an account. Sign in with it.'], 'auth/weak-password': ['اختر كلمة مرور من 8 أحرف أو أكثر.', 'Choose a password of 8 characters or more.'], 'auth/invalid-email': ['اكتب بريداً إلكترونياً صحيحاً.', 'Enter a valid email address.'], 'auth/popup-blocked': ['المتصفح منع نافذة الدخول. اسمح بها وحاول مرة أخرى.', 'The browser blocked the sign-in window. Allow it and try again.'], 'auth/too-many-requests': ['محاولات كثيرة. انتظر قليلاً ثم حاول.', 'Too many attempts. Wait a little and try again.'], 'auth/user-disabled': ['هذا الحساب موقوف.', 'This account is disabled.'], 'auth/operation-not-allowed': ['طريقة الدخول هذه غير مفعّلة.', 'This sign-in method is not turned on.'] };
function signIn(apple, up = false) {
  if (!FB.on) return toast(say('offline'));
  const d = dialog(h`<form class="dlg" novalidate>${head(up ? t('إنشاء حساب', 'Create an account') : t('تسجيل الدخول', 'Sign in'))}
    <p class="mut sm">${t('حساب واحد للاستوديو والمتجر وتطبيق الجوال.', 'One account for the studio, the store and the phone app.')}</p>
    <button type="button" class="btn wide" data-g="google">${t('المتابعة بحساب Google', 'Continue with Google')}</button>${apple && h`<button type="button" class="btn wide" data-g="apple">${t('المتابعة بحساب Apple', 'Continue with Apple')}</button>`}
    <label class="f">${t('البريد الإلكتروني', 'Email')}<input name="email" type="email" autocomplete="username" dir="ltr" required></label>
    <label class="f">${t('كلمة المرور', 'Password')}<input name="pass" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" dir="ltr" required></label><p class="err" role="alert"></p>
    <button class="btn pri wide">${up ? t('إنشاء الحساب', 'Create account') : t('دخول', 'Sign in')}</button>
    <div class="row sp"><button type="button" class="lnk" data-sw>${up ? t('لديّ حساب', 'I have an account') : t('إنشاء حساب جديد', 'Create an account')}</button>${!up && h`<button type="button" class="lnk" data-fg>${t('نسيت كلمة المرور', 'Forgot password')}</button>`}</div></form>`);
  const U = FB.U; const go = (b, fn) => busy(b, async () => { try { await fn(); } catch (e) { if (/popup-closed|cancelled-popup/.test(e.code || '')) return; throw new Error(AUTH[e.code] ? t(...AUTH[e.code]) : say(e.code ? 'try_again' : e.message)); } });
  d.addEventListener('submit', (e) => { e.preventDefault(); const f = formData(e.target); go(e.submitter, async () => { if (up) { if (f.pass.length < 8) throw { code: 'auth/weak-password' }; const c = await U.createUserWithEmailAndPassword(FB.auth, f.email.trim(), f.pass); U.sendEmailVerification(c.user).catch(() => {}); toast(t('أُنشئ الحساب. أرسلنا رابط تأكيد إلى بريدك.', 'Account created. We sent a confirmation link to your email.')); } else await U.signInWithEmailAndPassword(FB.auth, f.email.trim(), f.pass); d.close(); }); });
  d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) go(b, async () => { await U.signInWithPopup(FB.auth, b.dataset.g === 'apple' ? new U.OAuthProvider('apple.com') : new U.GoogleAuthProvider()); d.close(); });
    if ('sw' in b.dataset) { d.close(); signIn(apple, !up); }
    if ('fg' in b.dataset) go(b, async () => { await U.sendPasswordResetEmail(FB.auth, $('[name=email]', d).value.trim()); toast(t('إن كان البريد مسجّلاً فسيصلك رابط لتغيير كلمة المرور.', 'If this email has an account, a reset link is on its way.')); d.close(); }); });
}
function frame() { const r = document.documentElement; r.lang = UI.lang; r.dir = UI.lang === 'ar' ? 'rtl' : 'ltr'; r.dataset.theme = UI.theme; }
function setUI(k, v) { UI[k] = v; try { localStorage.setItem('mrs-ui', JSON.stringify(UI)); } catch (e) {} frame(); if (FB.auth) FB.auth.languageCode = UI.lang; }
const uiButtons = () => h`<button type="button" class="icb" data-ui="theme" aria-label="${UI.theme === 'day' ? t('الوضع الليلي', 'Night mode') : t('الوضع النهاري', 'Day mode')}">${UI.theme === 'day' ? '☾' : '☀'}</button><button type="button" class="icb" data-ui="lang" aria-label="${UI.lang === 'ar' ? 'English' : 'العربية'}">${UI.lang === 'ar' ? 'EN' : 'ع'}</button>`;
const uiClick = (b, repaint) => { const k = b.dataset.ui; setUI(k, k === 'lang' ? t('en', 'ar') : UI.theme === 'day' ? 'night' : 'day'); repaint(); };
const STATE = { pending: ['بانتظار الدفع', 'Awaiting payment', 'warn'], paid: ['مدفوع', 'Paid', 'ok'], failed: ['لم ينجح', 'Failed', 'bad'], refunding: ['قيد الاسترداد', 'Refunding', 'warn'], refunded: ['مسترد', 'Refunded', ''], mismatch: ['مبلغ غير مطابق', 'Amount mismatch', 'bad'], duplicate: ['دفعة مكررة', 'Duplicate payment', 'bad'], awaiting_transfer: ['بانتظار التحويل', 'Awaiting transfer', 'warn'], proof_received: ['تم استلام الإثبات', 'Receipt received', 'warn'], verifying: ['قيد التحقق', 'Being checked', 'warn'], accepted: ['مقبول', 'Accepted', 'ok'], rejected: ['مرفوض', 'Rejected', 'bad'], active: ['فعّال', 'Active', 'ok'], trial: ['تجريبي', 'Trial', 'ok'], past_due: ['تعذّر التجديد', 'Renewal failed', 'bad'], expired: ['منتهي', 'Ended', ''], suspended: ['موقوف', 'Suspended', 'bad'], draft: ['مسودة', 'Draft', ''], scheduled: ['مجدول', 'Scheduled', 'warn'], published: ['منشور', 'Published', 'ok'], archived: ['مسحوب من البيع', 'Withdrawn', ''], on: ['مفعّل', 'On', 'ok'], off: ['متوقف', 'Off', ''], late: ['انتهت مهلة الدفع', 'Payment window closed', ''] };
const tag = (s) => { const x = STATE[s] || [s, s, '']; return h`<span class="tag ${x[2]}">${t(x[0], x[1])}</span>`; };
const KINDS = { template: ['قالب موشن', 'Motion template'], logo: ['حركة شعار', 'Logo animation'], 'video-template': ['قالب فيديو', 'Video template'], reel: ['ريلز', 'Social reel'], ad: ['إعلان منتج', 'Product ad'], type: ['حركة نص', 'Typography'], transition: ['انتقالات ومؤثرات', 'Transitions & effects'], background: ['خلفيات', 'Backgrounds'], video: ['فيديو', 'Stock video'], photo: ['صور', 'Stock photos'], sfx: ['مؤثرات صوتية', 'Sound effects'], music: ['موسيقى', 'Music'], pack: ['حزمة', 'Creative pack'] };
const per = (p) => (p === 'yearly' ? t('سنوي', 'Yearly') : p === 'monthly' ? t('شهري', 'Monthly') : '');
frame();
