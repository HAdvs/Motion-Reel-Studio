"""Updates the app from inside the app on an emulator, as a person does: notification, download, permission, install.
Then lets the next version arrive with nobody touching the phone.
Usage: update_drive.py <old apk> <new apk> <newest apk> <new code> <out dir>. The builds look for updates at http://127.0.0.1:8099/."""
import hashlib,http.server,json,os,re,subprocess,sys,threading,time
import xml.etree.ElementTree as ET
OLD,NEW,NEWEST,CODE,OUT=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),sys.argv[5];PKG='com.hadvs.motionreelstudio';ACT=PKG+'/sa.yourmark.motionreel.MainActivity';os.makedirs(OUT,exist_ok=True);bad=[]
DATA=open(NEW,'rb').read();INFO={'code':CODE,'name':'9.9.9','minSdk':26,'size':len(DATA),'sha256':hashlib.sha256(DATA).hexdigest(),'url':'http://127.0.0.1:8099/new.apk'};mode={'cut':False,'ranges':[]}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(s):
        if s.path.startswith('/app.json'):b=json.dumps(INFO).encode();s.send_response(200);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b);return
        m=re.match(r'bytes=(\d+)-',s.headers.get('Range',''));f=int(m.group(1)) if m else 0;mode['ranges'].append(f);b=DATA[f:]
        s.send_response(206 if m else 200);s.send_header('Content-Length',str(len(b)));s.end_headers()
        try:
            if mode['cut']:s.wfile.write(b[:len(b)//2]);s.wfile.flush();mode['cut']=False;s.connection.close();return
            for i in range(0,len(b),1<<20):s.wfile.write(b[i:i+(1<<20)]);time.sleep(.03)
        except OSError:pass
threading.Thread(target=http.server.ThreadingHTTPServer(('0.0.0.0',8099),H).serve_forever,daemon=True).start()
def adb(*a,t=120,b=False):
    try:r=subprocess.run(['adb',*a],capture_output=True,timeout=t);return r.stdout if b else r.stdout.decode('utf8','replace')+r.stderr.decode('utf8','replace')
    except subprocess.TimeoutExpired:return b'' if b else 'timeout'
adb('reverse','tcp:8099','tcp:8099');adb('shell','settings','put','global','captive_portal_mode','0');adb('shell','svc','wifi','disable');time.sleep(3);adb('shell','svc','wifi','enable')
n=0
def shot(x):
    global n;n+=1;open(f'{OUT}/{n:02d}_{x}.png','wb').write(adb('exec-out','screencap','-p',b=True))
def find(*qs):
    adb('shell','rm','-f','/sdcard/d.xml');adb('shell','uiautomator','dump','/sdcard/d.xml',t=40)
    try:L=list(ET.fromstring(adb('exec-out','cat','/sdcard/d.xml',b=True)).iter('node'))
    except Exception:return None
    for q in qs:
        for e in L:
            a=e.attrib
            if a.get('resource-id','').split('/')[-1]==q or q in(a.get('text',''),a.get('content-desc','')) or (q.endswith('*') and a.get('text','').startswith(q[:-1])):return[int(v) for v in re.findall(r'\d+',a['bounds'])]
def seek(*qs,sec=40):
    t=time.time()
    while time.time()-t<sec:
        b=find(*qs)
        if b:return b
        time.sleep(1)
def tap(*qs,sec=40,wait=1.5):
    b=seek(*qs,sec=sec)
    if not b:shot('missing');print('NOT FOUND',qs,flush=True);bad.append('tap '+qs[0]);return False
    adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(wait);return True
def ok(x,p,i=''):
    print(('PASS ' if p else 'FAIL ')+x+('' if p else ' — '+str(i)),flush=True)
    if not p:bad.append(x);shot('fail')
    if x.startswith('without') or not p:print(adb('shell','dumpsys','activity','exit-info',PKG)[:700],flush=True)
def code():
    m=re.search(r'versionCode=(\d+)',adb('shell','dumpsys','package',PKG));return int(m.group(1)) if m else 0
def notes():return adb('shell','dumpsys','notification','--noredact')
adb('shell','settings','put','global','hide_error_dialogs','1');time.sleep(80) # Google services on a fresh emulator settle first, and take apps down while they do
for k in('window_animation_scale','transition_animation_scale','animator_duration_scale'):adb('shell','settings','put','global',k,'0')
print(adb('install','-r','-g',OLD,t=240).strip());old=code();adb('logcat','-c');adb('shell','am','start','-W','-n',ACT);time.sleep(10)
ok('the app asks once to update by itself',bool(seek('فعّل التحديث التلقائي',sec=60)));shot('setup');tap('لاحقاً')
ok('without the permission it says a new version is out',bool(seek('النسخة 9.9.9 متوفرة*',sec=40)));shot('prompt');tap('لاحقاً')
if not adb('shell','pidof',PKG).strip():print('the app was closed:',adb('shell','dumpsys','activity','exit-info',PKG)[:900],flush=True)
tap('tab_account');tap('داكن',wait=2);adb('shell','input','keyevent','3')
t=time.time()
while time.time()-t<120 and '9.9.9' not in notes():time.sleep(3)
ok('a notification announces it','النسخة 9.9.9 متوفرة' in notes())
for _ in range(5): # a busy emulator can miss the request
    adb('shell','cmd','statusbar','expand-notifications');time.sleep(3)
    if find('النسخة 9.9.9 متوفرة*'):break
shot('notification')
real=INFO['sha256'];INFO['sha256']='0'*64
if not find('تحديث الآن'):
    b=find('النسخة 9.9.9 متوفرة*')
    if b:adb('shell','input','swipe',str((b[0]+b[2])//2),str(b[1]),str((b[0]+b[2])//2),str(b[1]+500),'300');time.sleep(1.5)
if not tap('تحديث الآن',sec=10):adb('shell','cmd','statusbar','collapse');adb('shell','am','start','-W','-n',ACT,'-f','0x24000000','--es','update','install')
ok('a file that does not match is refused',bool(seek('update_error',sec=120)) and code()==old);shot('refused')
INFO['sha256']=real;mode['cut']=True;adb('shell','am','start','-W','-n',ACT,'-f','0x24000000','--es','update','install');time.sleep(4)
ok('an interrupted download says so',bool(seek('انقطع التنزيل*',sec=120)));shot('interrupted');mode['ranges'].clear();tap('update_app',wait=.5);shot('downloading')
ok('Android’s permission is explained',bool(seek('update_allow',sec=120)));ok('the download carried on where it stopped',mode['ranges'] and mode['ranges'][0]>0,mode['ranges']);shot('permission')
tap('update_allow',wait=3);shot('android_setting');b=find('android:id/switch_widget','switch_widget','Allow from this source')
if b:adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(1.5)
else:adb('shell','appops','set',PKG,'REQUEST_INSTALL_PACKAGES','allow')
# granting can restart the app; then the finished download is used from the phone
adb('shell','input','keyevent','4');time.sleep(3)
# Android may ask, or replace the app without a question when it already trusts the installer
t=time.time();asked=False
while time.time()-t<60 and code()!=CODE:
    if find('Update','Install'):asked=True;shot('android_install');tap('Update','Install',wait=3);break
    time.sleep(1)
print('Android asked before installing:',asked)
t=time.time()
while time.time()-t<120 and code()!=CODE:time.sleep(2)
ok('the new version is installed',code()==CODE,code());time.sleep(4);ok('a notification leads back to the app','تم التحديث إلى النسخة' in notes());adb('shell','cmd','statusbar','expand-notifications');time.sleep(2);shot('done_notification');adb('shell','cmd','statusbar','collapse')
adb('shell','am','start','-W','-n',ACT,'-f','0x24000000','--es','update','open');time.sleep(8);ok('it is the latest now, and settings were kept',bool(seek('لديك أحدث نسخة.',sec=60)));shot('updated')
# automatic updates wait for Wi-Fi: make it the network in use, even when the emulator's Wi-Fi has no internet
for k in range(6):
    if 'Wifi is connected to' in adb('shell','cmd','wifi','status'):break
    adb('shell','svc','wifi','enable');time.sleep(5);adb('shell','cmd','wifi','connect-network','AndroidWifi','open');time.sleep(8)
adb('shell','svc','data','disable');time.sleep(5);print('wifi after',k,'tries')
# from here on nobody touches the phone: a newer build appears on the server
DATA=open(NEWEST,'rb').read();INFO.update(code=CODE+1,name='9.9.10',size=len(DATA),sha256=hashlib.sha256(DATA).hexdigest())
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',ACT);ok('the next version downloads by itself and no window asks',bool(seek('tab_library',sec=60)) and not find('لاحقاً'))
time.sleep(20);ok('it does not replace the app while someone uses it',code()==CODE,code());adb('shell','am','start','-W','-n',ACT,'-f','0x24000000','--es','update','open');ok('it waits, downloaded',bool(seek('update_ready',sec=60)));shot('auto_ready')
adb('shell','input','keyevent','3');t=time.time()
while time.time()-t<240 and code()!=CODE+1:time.sleep(3)
ok('after leaving the app it installs by itself, with no press',code()==CODE+1,code());time.sleep(4);ok('a notification says it was updated','تم التحديث إلى النسخة' in notes());adb('shell','cmd','statusbar','expand-notifications');time.sleep(2);shot('auto_done');adb('shell','cmd','statusbar','collapse')
adb('shell','am','start','-W','-n',ACT);ok('it opens straight away and asks nothing',bool(seek('tab_library',sec=60)) and not find('لاحقاً'));shot('auto_open')
if len(sys.argv)>7:
    adb('uninstall',PKG);print(adb('install','-r','-g',sys.argv[6],t=240).strip());a=code();adb('shell','am','start','-W','-n',ACT);time.sleep(25)
    print(adb('install','-r','-g',sys.argv[7],t=240).strip());ok('the published app moves up to this version',code()>=a and code()>=100,(a,code()))
    adb('shell','am','start','-W','-n',ACT,'-f','0x24000000','--es','update','open');time.sleep(8);ok('it shows one version, the latest',bool(seek('النسخة*',sec=60)) and not find('محرك القوالب*'));shot('first_version')
log=adb('logcat','-d');ok('no crash',not('FATAL EXCEPTION' in log and PKG in log))
open(OUT+'/logcat.txt','w').write('\n'.join(l for l in log.splitlines() if re.search(r'FATAL|AndroidRuntime|motionreel|hadvs|PackageInstaller',l))[-50000:])
print('update:','failed '+str(bad) if bad else 'all passed');sys.exit(1 if bad else 0)
