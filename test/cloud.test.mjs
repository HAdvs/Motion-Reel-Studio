/* End-to-end test of the web cloud sync against the Firebase emulators, with the
   repository's real security rules. Three browser contexts stand in for three devices. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8000/test.html';
const results = [];
const LOG = [];
const _log = console.log; console.log = (...a) => { LOG.push(a.join(' ')); _log(...a); };
const ok = (name, pass, info = '') => { results.push({ name, pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 20000, step = 400) { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await fn(); if (v) return v; } catch (e) {} await sleep(step); } return null; }

const browser = await chromium.launch();
async function device(name) {
  const ctx = await browser.newContext(); const pg = await ctx.newPage();
  pg.on('framenavigated', (f) => { if (f === pg.mainFrame()) console.log(`[${name}] navigated`, f.url()); });
  pg.on('crash', () => console.log(`[${name}] CRASH`));
  pg.on('close', () => console.log(`[${name}] page closed`));
  pg.on('popup', (p) => console.log(`[${name}] popup`, p.url()));
  pg.on('pageerror', (e) => console.log(`[${name}] pageerror`, String(e).slice(0, 300)));
  pg.on('console', (m) => { if (m.type() === 'error' || /sync|cloud|storage/i.test(m.text())) console.log(`[${name}]`, m.type(), m.text().slice(0, 300)); });
  await pg.goto(URL); await pg.waitForFunction(() => typeof window.__ev === 'function', null, { timeout: 30000 }).catch(() => {});
  const ev = async (code) => { try { return await pg.evaluate((c) => window.__ev(c), code); } catch (e) {
      if (!/context was destroyed/.test(String(e))) throw e;
      console.log(`[${name}] context destroyed during: ${code.slice(0, 80)} — url ${pg.url()}`);
      await sleep(2500); await pg.waitForFunction(() => typeof window.__ev === 'function', null, { timeout: 20000 });
      console.log(`[${name}] page alive again, CL.user=${await pg.evaluate(() => !!window.__ev('CL.user'))}`);
      return pg.evaluate((c) => window.__ev(c), code); } };
  await until(() => ev('CL.on'), 30000);
  return { ctx, pg, ev, name };
}
async function signIn(d, email, pass, create) {
  await d.ev('projDlg(true)');
  await d.pg.fill('#cEmail', email); await d.pg.fill('#cPass', pass);
  await d.pg.click(create ? '#cUp' : '#cIn');
  return until(() => d.ev('CL.user&&CL.ready&&CL.user.uid'), 20000);
}
async function rename(d, name) { await d.ev('projDlg(true)'); await d.pg.fill('#projName', name); await sleep(2200); }
const names = (d) => d.ev('pAll().then(L=>L.map(r=>r.name).sort())');

try {
  const A = await device('A'), B = await device('B');
  ok('cloud SDK loads on the page', await A.ev('CL.on') === true, String(await A.ev('CL.err')));

  const uid = await signIn(A, 'owner@test.mrs', 'secret-pass-1', true);
  ok('1 sign-in (create account, email)', !!uid, uid || '');

  await A.ev(`(async()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle='#c33';g.fillRect(0,0,64,64);
    const b=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([b],'dot.png',{type:'image/png'});const m=await loadImage(f);m.file=f;media=[m];isSample=false;S.tpl='slFlap';await projSave()})()`);
  await rename(A, 'Test reel');
  const pid = await A.ev('curPid');
  const up = await until(() => A.ev(`(()=>{const c=CL.docs.get(${JSON.stringify(pid)});return c&&!c._pending&&c.name==='Test reel'&&c.files&&c.files.media&&c.files.media[0]&&c.files.media[0].u?c.rev:0})()`));
  ok('2 project saved to Firestore with its photo in Storage', !!up, 'rev ' + up);
  ok('   sync status shows synced', await until(() => A.ev("CL.phase==='synced'"), 10000) === true, String(await A.ev('CL.phase')));

  const uidB = await signIn(B, 'owner@test.mrs', 'secret-pass-1', false);
  const restored = await until(() => B.ev(`pGet(${JSON.stringify(pid)}).then(r=>r&&r.name==='Test reel'&&r.media.length===1&&r.state.tpl==='slFlap')`), 25000);
  ok('3+5 project restored on a second device, photo included', !!restored && uidB === uid);

  await rename(A, 'Test reel 2');
  const synced = await until(() => B.ev(`pGet(${JSON.stringify(pid)}).then(r=>r&&r.name==='Test reel 2')`), 20000);
  ok('4 edit on one device reaches the other', !!synced);

  await A.ev('S.lang="ar";save();applyLang()');
  ok('   display settings follow the account', !!(await until(() => B.ev("S.lang==='ar'"), 20000)));

  await A.ctx.setOffline(true);
  await A.pg.evaluate(() => window.dispatchEvent(new Event('offline')));
  await rename(A, 'Offline edit');
  const offLocal = await A.ev(`pGet(${JSON.stringify(pid)}).then(r=>r.name)`);
  ok('7a offline: the edit is kept on the device', offLocal === 'Offline edit', 'phase ' + (await A.ev('CL.phase')));
  await A.ctx.setOffline(false);
  await A.pg.evaluate(() => window.dispatchEvent(new Event('online')));
  ok('7b back online: the offline edit syncs', !!(await until(() => B.ev(`pGet(${JSON.stringify(pid)}).then(r=>r&&r.name==='Offline edit')`), 30000)));

  /* conflict: both change the same project before syncing */
  await A.ctx.setOffline(true); await A.pg.evaluate(() => window.dispatchEvent(new Event('offline')));
  await rename(A, 'A version');
  await B.ev(`setTimeout(()=>projOpen(${JSON.stringify(pid)},true),0);1`); await until(() => B.ev(`curPid===${JSON.stringify(pid)}&&!projBusy`), 15000); await rename(B, 'B version');
  await until(() => B.ev(`(()=>{const c=CL.docs.get(${JSON.stringify(pid)});return c&&c.name==='B version'&&!c._pending})()`), 20000);
  await A.ctx.setOffline(false); await A.pg.evaluate(() => window.dispatchEvent(new Event('online')));
  const both = await until(async () => { const n = await names(B); return n.includes('B version') && n.some((x) => x.startsWith('A version (')) ? n : null; }, 40000);
  ok('   conflict: both versions kept, nothing lost', !!both, JSON.stringify(both || (await names(B))));

  /* another account cannot read or write the first one's data */
  const C = await device('C');
  const uidC = await signIn(C, 'other@test.mrs', 'secret-pass-2', true);
  const deny = await C.ev(`(async()=>{const {F,ST}=CL.fb,out={};
    try{await F.getDocs(F.collection(CL.db,'users',${JSON.stringify(uid)},'projects'));out.read='allowed'}catch(e){out.read=e.code}
    try{await F.setDoc(F.doc(CL.db,'users',${JSON.stringify(uid)},'projects','x'),{name:'x',state:'{}',updated:1});out.write='allowed'}catch(e){out.write=e.code}
    try{await F.getDoc(F.doc(CL.db,'users',${JSON.stringify(uid)}));out.user='allowed'}catch(e){out.user=e.code}
    const own=await F.getDocs(F.collection(CL.db,'users',CL.user.uid,'projects'));out.own=own.size;
    try{const L=await ST.listAll(ST.ref(CL.st,'users/${uid}/media'));out.media='allowed '+L.items.length}catch(e){out.media=e.code}
    return out})()`);
  ok('6 another account cannot reach this account\'s projects, profile or media',
    !!uidC && uidC !== uid && /permission/.test(deny.read) && /permission/.test(deny.write) && /permission/.test(deny.user) && /unauthorized|permission/.test(String(deny.media)), JSON.stringify(deny));

  /* sessions: sign out everywhere */
  const devs = await A.ev('CL.devices.filter(d=>!d.revoked).length');
  ok('   devices listed for the account', devs >= 2, String(devs));
  await A.ev('projDlg(true)'); await A.pg.click('#cOutAll'); await A.pg.click('#cOutAll');
  const outB = await until(() => B.ev('!CL.user'), 20000), outA = await until(() => A.ev('!CL.user'), 20000);
  ok('   sign out of all devices ends every session', !!outB && !!outA);

  /* Google sign-in through the emulator's account picker */
  const D = await device('D');
  await D.ev('projDlg(true)');
  const [popup] = await Promise.all([D.pg.waitForEvent('popup', { timeout: 15000 }), D.pg.click('#cGoogle')]);
  await popup.waitForLoadState();
  await popup.click('text=Add new account').catch(() => {});
  await popup.fill('#email-input', 'google.user@test.mrs').catch(() => {});
  await popup.fill('#display-name-input', 'Google User').catch(() => {});
  await popup.click('#sign-in').catch(() => {});
  const g = await until(() => D.ev("CL.user&&CL.user.providerData.some(p=>p.providerId==='google.com')&&CL.user.email"), 20000);
  ok('1b Google sign-in', !!g, String(g));
} catch (e) { ok('test run', false, String(e && e.stack || e).slice(0, 400) + ' LOG: ' + LOG.filter((l) => !/^(PASS|FAIL)|DISCONNECTED|status of 404/.test(l)).slice(-25).join(' ## ')); }
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
_log('::notice title=Cloud tests ' + (results.length - failed.length) + '/' + results.length + '::' + results.map((r) => (r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.pass ? '' : ' [' + String(r.info).slice(0, 4000).replace(/\n/g, ' ') + ']')).join(' || '));
process.exit(failed.length ? 1 : 0);
