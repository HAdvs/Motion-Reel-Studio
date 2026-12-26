"""Buys in the app like a person would, against the Firebase emulators with the real functions and rules.
Usage: python3 android/tools/store_drive.py <debug apk> <out dir>. Fails on a crash or if a step does not work."""
import json,os,re,subprocess,sys,time,urllib.request
import xml.etree.ElementTree as ET
APK,OUT=sys.argv[1:3];PKG='com.hadvs.motionreelstudio';ACT=PKG+'/sa.yourmark.motionreel.MainActivity';os.makedirs(OUT,exist_ok=True);bad=[]
def adb(*a,t=90,b=False):
    try:r=subprocess.run(['adb',*a],capture_output=True,timeout=t);return r.stdout if b else r.stdout.decode('utf8','replace')+r.stderr.decode('utf8','replace')
    except subprocess.TimeoutExpired:return b'' if b else 'timeout'
n=0
def shot(name):
    global n;n+=1;open(f'{OUT}/{n:02d}_{name}.png','wb').write(adb('exec-out','screencap','-p',b=True))
def nodes():
    for _ in range(3):
        adb('shell','rm','-f','/sdcard/d.xml');adb('shell','uiautomator','dump','/sdcard/d.xml',t=40);x=adb('exec-out','cat','/sdcard/d.xml',b=True)
        try:return[(e.attrib,[int(v) for v in re.findall(r'\d+',e.attrib['bounds'])]) for e in ET.fromstring(x).iter('node')]
        except Exception:time.sleep(1)
    return[]
def find(q):
    for a,b in nodes():
        if a.get('resource-id','').split('/')[-1]==q or a.get('text','')==q or a.get('content-desc','')==q or (q.endswith('*') and (a.get('text','').startswith(q[:-1]) or a.get('content-desc','').startswith(q[:-1]))):return b
def seek(q,sec=30,scroll=False):
    t=time.time()
    while time.time()-t<sec:
        b=find(q)
        if b and b[3]<H*.97:return b
        if scroll:adb('shell','input','swipe',str(W//2),str(int(H*.7)),str(W//2),str(int(H*.4)),'300')
        time.sleep(.8)
def tap(q,sec=30,scroll=False,wait=1.2):
    b=seek(q,sec,scroll)
    if not b:
        shot('missing_'+re.sub(r'\W','',q));bad.append('tap '+q);print('NOT FOUND',q,flush=True)
        if len(bad)==1:print(adb('logcat','-b','crash','-d','-t','80'),adb('shell','dumpsys','activity','exit-info',PKG)[:1500],flush=True)
        if len(bad)>5:print('stopping: too much is missing');sys.exit(1)
        return False
    adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(wait);return True
def ok(name,p,info=''):
    print(('PASS ' if p else 'FAIL ')+name+('' if p else ' — '+str(info)),flush=True)
    if not p:
        bad.append(name);shot('fail')
        if len(bad)==1:print(adb('logcat','-b','crash','-d','-t','60'),flush=True)
def state():return json.load(urllib.request.urlopen('http://127.0.0.1:9557',timeout=20))
def until(f,sec=40):
    t=time.time()
    while time.time()-t<sec:
        s=state()
        if f(s):return s
        time.sleep(1.5)
    return None
def launch(wait):
    # Google services on a fresh emulator reconfigure themselves and take apps that use them down with them; start again then
    for _ in range(4):
        adb('shell','am','start','-W','-n',ACT,t=40);time.sleep(wait)
        if adb('shell','pidof',PKG).strip():return
        print('no process, starting again',flush=True)
W,H=map(int,re.search(r'(\d+)x(\d+)',adb('shell','wm','size')).groups())
adb('shell','settings','put','global','hide_error_dialogs','1');time.sleep(75)
for k in('window_animation_scale','transition_animation_scale','animator_duration_scale'):adb('shell','settings','put','global',k,'0')
print(adb('install','-r','-g',APK,t=240).strip());adb('shell','appops','set',PKG,'REQUEST_INSTALL_PACKAGES','allow');adb('logcat','-c');launch(12)
ok('the store tab appears once there are products',bool(seek('tab_store',60)))
tap('tab_store',wait=3);shot('store');ok('drafts stay hidden',find('منتج مفرد') is not None and find('مسودة') is None)
tap('product_one',wait=3);shot('product');ok('the price comes from Google Play',bool(find('buy')));ok('its picture loads',len(adb('exec-out','screencap','-p',b=True))>900000)
tap('buy',wait=2);tap('البريد الإلكتروني',wait=1);adb('shell','input','text','buyer@test.mrs');tap('كلمة المرور',wait=1);adb('shell','input','text','secretpass1');adb('shell','input','keyevent','66');time.sleep(5);shot('signed_in')
tap('buy',wait=2);tap('TEST CANCEL',wait=2);ok('cancelling buys nothing',state()['orders']==0)
tap('buy',wait=2);tap('TEST BUY',wait=1);s=until(lambda s:s['products']==['one']);ok('a product bought in the app is owned, and acknowledged',bool(s) and s['acks']==1 and s['amounts']==[2999],state())
ok('its button turns into a download',bool(seek('get',20)));shot('product_owned');tap('get',wait=4);ok('the download goes through the server',bool(until(lambda s:s['downloads']==1,15)),state())
adb('shell','input','keyevent','4');time.sleep(2);tap('product_subs',scroll=True,wait=2);ok('subscriber content is closed without a plan',find('get') is None);tap('احصل عليه بالاشتراك',wait=2);shot('plans')
tap('subscribe_pro',scroll=True,wait=2);tap('TEST BUY',wait=1);s=until(lambda s:s['plan']=='pro');ok('a subscription bought in the app opens the plan',bool(s) and s['products']==['one'] and s['methods']==['play','play'],state());time.sleep(2);shot('plans_active')
adb('shell','input','keyevent','4');time.sleep(2);ok('subscriber content opens by itself',bool(seek('get',20)));shot('subscriber_item')
for _ in range(4):
    if find('tab_account'):break
    adb('shell','input','keyevent','4');time.sleep(1.5)
tap('tab_account',wait=2);shot('account');tap('الاشتراك والمشتريات',wait=3);shot('purchases');ok('the account page shows the plan and its renewal',bool(find('يتجدد تلقائياً*')) and bool(find('الإدارة في Google Play')))
adb('shell','input','keyevent','4');time.sleep(1.5);tap('داكن',scroll=True,wait=2);tap('tab_store',wait=3);shot('store_dark');tap('tab_account',wait=1.5);tap('English',scroll=True,wait=4);tap('tab_store',wait=3);shot('store_en')
adb('shell','am','force-stop',PKG);launch(8);tap('tab_store',sec=60,wait=2);tap('product_subs',scroll=True,wait=2);ok('rights are still there after a restart',bool(seek('get',30)))
# Pro, as someone new: try it, be asked when saving, start the trial, and get the picture
adb('shell','pm','clear',PKG);adb('shell','appops','set',PKG,'REQUEST_INSTALL_PACKAGES','allow');adb('shell','pm','grant',PKG,'android.permission.POST_NOTIFICATIONS');launch(14)
seek('tpl_ctCut',60);time.sleep(3);ok('Pro templates carry the mark',find('Pro') is not None);shot('pro_library')
def edit(t):
    tap(t,scroll=True,wait=2);shot('pro_template');tap('open_samples',wait=10);t0=time.time()
    while time.time()-t0<90: # the page can only be read while the preview stands still
        adb('shell','input','keyevent','127');time.sleep(1)
        if any(a.get('resource-id','').endswith('export') and a.get('enabled')=='true' for a,_ in nodes()):return
def save():tap('export',wait=3);tap('صورة',wait=1.5);tap('export_go',wait=3)
edit('tpl_ctCut');save();ok('saving a Pro template asks for a plan',bool(seek('pro_wall',15)));shot('pro_wall')
tap('pro_trial',wait=3);tap('البريد الإلكتروني',wait=1);adb('shell','input','text','trier@test.mrs');tap('كلمة المرور',wait=1);adb('shell','input','text','secretpass1');adb('shell','input','keyevent','66');time.sleep(7)
ok('after signing in the same design is open and still waiting',bool(seek('pro_trial',40)));shot('pro_after_sign_in');tap('pro_buy_pro',wait=2);ok('the payment window opens from the same place',bool(seek('TEST CANCEL',10)));tap('TEST CANCEL',wait=2);ok('cancelling it keeps the design waiting, unpaid',bool(seek('pro_trial',15)) and state()['trial'] is None);tap('pro_trial',wait=2)
ok('the trial starts',bool(until(lambda s:s['trial']=='pro')),state());ok('and the save finishes by itself',bool(seek('export_done',60)));shot('pro_saved')
log=adb('logcat','-d',t=90);crash='FATAL EXCEPTION' in log and PKG in log;open(OUT+'/logcat.txt','w').write('\n'.join(l for l in log.splitlines() if re.search(r'FATAL|AndroidRuntime|motionreel|hadvs|Firestore|Functions|Exception',l))[-60000:]);ok('no crash',not crash)
print('store on Android:','failed '+str(bad) if bad else 'all passed');sys.exit(1 if bad else 0)
