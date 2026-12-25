"""Walks through the app on an emulator like a person would, taking a screenshot of each screen.
Usage: python3 android/tools/drive.py <apk> <out dir>. Fails on a crash or if a screen is missing."""
import os,re,subprocess,sys,time
import xml.etree.ElementTree as ET
APK,OUT=sys.argv[1:3];PKG='com.hadvs.motionreelstudio';ACT=PKG+'/sa.yourmark.motionreel.MainActivity';os.makedirs(OUT,exist_ok=True);LOG=open(OUT+'/drive.txt','w');bad=[]
def adb(*a,t=60,b=False):
    try:r=subprocess.run(['adb',*a],capture_output=True,timeout=t);return r.stdout if b else r.stdout.decode('utf8','replace')+r.stderr.decode('utf8','replace')
    except subprocess.TimeoutExpired:return b'' if b else 'timeout'
def say(*a):print(*a,flush=True);print(*a,file=LOG,flush=True)
n=0
def shot(name):
    global n;n+=1;d=adb('exec-out','screencap','-p',b=True);p=f'{OUT}/{n:02d}_{name}.png';open(p,'wb').write(d);say('shot',p,len(d))
def nodes():
    for k in range(3):
        adb('shell','rm','-f','/sdcard/d.xml');r=adb('shell','uiautomator','dump','/sdcard/d.xml',t=40);x=adb('exec-out','cat','/sdcard/d.xml',b=True)
        try:return[(e.attrib,[int(v) for v in re.findall(r'\d+',e.attrib['bounds'])]) for e in ET.fromstring(x).iter('node')]
        except Exception as ex:say('dump failed',r.strip()[:120]);time.sleep(1)
    return[]
def find(rid=None,text=None):
    for a,b in nodes():
        if rid and a.get('resource-id','').split('/')[-1]==rid:return b
        if text and text in(a.get('text',''),a.get('content-desc','')):return b
def tap(rid=None,text=None,wait=1.2,must=True):
    b=find(rid,text)
    if not b:
        say('NOT FOUND',rid or text)
        if must:bad.append(rid or text)
        return False
    adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(wait);return True
def wait_for(rid,sec=40,gone=False):
    t=time.time()
    while time.time()-t<sec:
        if bool(find(rid))!=gone:return True
        time.sleep(1)
    say('timeout waiting for',rid);bad.append('wait '+rid);return False
def back(w=1.0):adb('shell','input','keyevent','4');time.sleep(w)
def swipe(x1,y1,x2,y2,ms=300,w=1.0):adb('shell','input','swipe',*map(str,(x1,y1,x2,y2,ms)));time.sleep(w)
W,H=map(int,re.search(r'(\d+)x(\d+)',adb('shell','wm','size')).groups());say('screen',W,H)
def scale(v):
    for k in('window_animation_scale','transition_animation_scale','animator_duration_scale'):adb('shell','settings','put','global',k,v)
say(adb('install','-r',APK,t=240).strip());adb('logcat','-c')
scale('1');adb('shell','am','start','-W','-n',ACT);time.sleep(3);shot('first');time.sleep(5);shot('library_moving')
adb('shell','am','force-stop',PKG);scale('0');adb('shell','am','start','-W','-n',ACT);time.sleep(7);shot('library')
swipe(W//2,int(H*.75),W//2,int(H*.25));shot('library_scrolled');swipe(W//2,int(H*.25),W//2,int(H*.9),200);swipe(W//2,int(H*.25),W//2,int(H*.9),200)
if tap('tpl_ctCut') or tap('tpl_flash'):
    shot('template');swipe(int(W*.3),int(H*.4),int(W*.8),int(H*.4));shot('template_next')
    tap('open_samples',wait=2);shot('editor_opening');wait_for('play',5)
    t=time.time()
    while time.time()-t<70:
        b=find('undo');x=[a for a,_ in nodes() if a.get('resource-id','').endswith('export')]
        if x and x[0].get('enabled')=='true' and x[0].get('clickable')=='true':break
        time.sleep(1)
    say('editor ready after',round(time.time()-t));time.sleep(3);shot('editor')
    tap('play',wait=1);shot('editor_paused')
    tap('tool_tpl');shot('tool_templates')
    if tap('pick_flash',wait=5,must=False):shot('picked_flash')
    tap('play',wait=1)
    for k in('media','text','color'):tap('tool_'+k,wait=1.6);shot('tool_'+k)
    swipe(int(W*.8),int(H*.965),int(W*.2),int(H*.965),300)
    for k in('logo','scene','motion','sound'):
        if tap('tool_'+k,wait=1.6,must=k in('scene','motion')):shot('tool_'+k)
    back();tap('export',wait=2);shot('export')
    tap('export_go',wait=2);shot('exporting')
    if wait_for('export_done',150):time.sleep(1.5);shot('export_done')
    back(1.5);back(1.5);back(2.5);shot('after_editor')
tap('tab_library',wait=1.5,must=False);tap('tab_library',wait=1.5,must=False);shot('library_with_project')
tap('tab_projects',wait=1.5);shot('projects');tap('tab_account',wait=1.5);shot('account')
tap(text='داكن',wait=1.5);shot('account_dark')
if tap('tab_library',wait=2):shot('library_dark');tap('tpl_ctCut',wait=1.5,must=False);shot('template_dark');tap('open_samples',wait=9,must=False);tap('tool_color',wait=2,must=False);shot('editor_dark');back();back(2);back()
tap('tab_account',wait=1.5,must=False);tap(text='تسجيل الدخول',wait=1.5,must=False);shot('auth');back();tap(text='قفل التطبيق',wait=1.5,must=False);shot('security');back()
tap(text='فاتح',wait=1.5,must=False);tap(text='English',wait=3,must=False);shot('account_en');tap('tab_library',wait=2,must=False);shot('library_en')
log=adb('logcat','-d',t=60);open(OUT+'/logcat.txt','w').write('\n'.join(l for l in log.splitlines() if re.search(r'chromium|FATAL|AndroidRuntime|motionreel|hadvs|MediaCodec|ANR in',l))[-60000:])
crash='FATAL EXCEPTION' in log and PKG in log
say('missing:',bad);say('crash:',crash);say('alive:',adb('shell','pidof',PKG).strip())
sys.exit(1 if crash or bad else 0)
