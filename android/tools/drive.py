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
def find(rid=None,text=None,starts=None):
    for a,b in nodes():
        if rid and a.get('resource-id','').split('/')[-1]==rid:return b
        if text and text in(a.get('text',''),a.get('content-desc','')):return b
        if starts and(a.get('text','').startswith(starts) or a.get('content-desc','').startswith(starts)):return b
def tap(rid=None,text=None,wait=1.2,must=True,starts=None):
    b=find(rid,text,starts)
    if not b:
        say('NOT FOUND',rid or text or starts)
        if must:bad.append(rid or text or starts)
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
# a slow emulator may still be settling: no system dialogs over the app, and a moment to finish booting
adb('shell','settings','put','global','hide_error_dialogs','1');time.sleep(25);adb('shell','am','broadcast','-a','android.intent.action.CLOSE_SYSTEM_DIALOGS')
for i in(1,3,5):adb('push',os.path.join(os.path.dirname(os.path.abspath(__file__)),f'../../dist/ph/p{i:02d}.jpg'),f'/sdcard/Pictures/demo{i}.jpg')
adb('shell','content','call','--method','scan_volume','--uri','content://media','--arg','external_primary')
say(adb('install','-r','-g',APK,t=240).strip());adb('shell','appops','set',PKG,'REQUEST_INSTALL_PACKAGES','allow');adb('logcat','-c')
scale('1');adb('shell','am','start','-W','-n',ACT);time.sleep(3);shot('first');time.sleep(5);shot('library_moving')
scale('0')
for _ in range(3):
    adb('shell','am','force-stop',PKG);time.sleep(1);adb('shell','am','start','-W','-n',ACT);time.sleep(7)
    if find(starts='Pixel Launcher'):tap(text='Close app',must=False)
    if find('tab_library'):break
shot('library')
swipe(W//2,int(H*.75),W//2,int(H*.25));shot('library_scrolled');swipe(W//2,int(H*.25),W//2,int(H*.9),200);swipe(W//2,int(H*.25),W//2,int(H*.9),200)
def pause():adb('shell','input','keyevent','127');time.sleep(1)
def ready(sec=70):
    t=time.time()
    while time.time()-t<sec:
        pause();x=[a for a,_ in nodes() if a.get('resource-id','').endswith('export')]
        if x and x[0].get('enabled')=='true' and x[0].get('clickable')=='true':say('editor ready after',round(time.time()-t));return True
        time.sleep(1)
    say('editor never ready');bad.append('editor');return False
if tap('tpl_ctCut') or tap('tpl_flash'):
    shot('template');swipe(int(W*.3),int(H*.4),int(W*.8),int(H*.4));shot('template_next')
    tap('open_samples',wait=2);shot('editor_opening');time.sleep(6);shot('editor')
    ready();shot('editor_paused')
    tap('tool_tpl',wait=2);shot('tool_templates')
    if tap('pick_flash',wait=4,must=False):shot('picked');pause()
    for k in('media','text','color'):
        if tap('tool_'+k,wait=2):shot('tool_'+k)
        if k=='text': # templates carry no words until this switch is on
            w=[c for n,c in nodes() if n.get('content-desc')=='إظهار نصوص القالب']
            if w:adb('shell','input','tap',str((w[0][0]+w[0][2])//2),str((w[0][1]+w[0][3])//2));time.sleep(2);shot('words_on')
            else:bad.append('words switch')
        if k=='media':
            if tap(text='مكتبة الصور',wait=2.5):shot('photo_library');back(1.2)
            if tap(text='صورة 2',wait=1.5):shot('photo_menu');tap(text='تحرير',wait=2.5);shot('photo_edit');tap(text='تم',wait=1.5)
        if k=='color' and tap(starts='اللون #',wait=1.8):shot('color_sheet');back(1.2)
    if tap(text='اللون #000000',wait=1.5,must=False) or tap(text='#1c2b4a',wait=1.5,must=False):shot('color_changed');back(1)
    b=find('tool_text')
    if b:swipe(int(W*.2),(b[1]+b[3])//2,int(W*.8),(b[1]+b[3])//2,300)
    for k in('logo','scene','motion','sound'):
        if tap('tool_'+k,wait=2,must=k in('scene','motion')):shot('tool_'+k)
    back();pause();t=find(text='الخط الزمني');x=find('export');b=[int(W*.035),x[3]+20,int(W*.965),t[1]-20] if t and x else None
    if b:
        adb('shell','input','tap',str(t[2]-4),str((t[1]+t[3])//2));time.sleep(1.2);shot('first_frame')
        for fx,fy in((.49,.47),(.49,.5),(.49,.44),(.42,.335),(.55,.42),(.5,.55)):
            adb('shell','input','tap',str(int(b[0]+(b[2]-b[0])*fx)),str(int(b[1]+(b[3]-b[1])*fy)));time.sleep(1.2)
            if find(text='توسيط أفقي'):
                shot('element_selected');tap(text='تعديل النص',wait=2,must=False);shot('element_text');back(1);back(1);break
        else:bad.append('element selection')
    tap('export',wait=2.5);shot('export')
    tap('export_go',wait=2);shot('exporting')
    if wait_for('export_done',240):
        time.sleep(1.5);shot('export_done');say(adb('shell','ls -la "/sdcard/Movies/Motion Reel Studio/"'));adb('pull','/sdcard/Movies/Motion Reel Studio',OUT+'/exported',t=90)
    else:shot('export_stuck')
    back(1.5);shot('after_export')
for _ in range(6):
    if find('tab_library'):break
    pause();back(1.6)
tap('tab_library',wait=1.5,must=False);shot('library_with_project')
if tap(text='ريل جديد',wait=1.5):shot('new');tap(text='تصميم قالب جديد',wait=1.5,must=False);shot('new_template');back(1.2)
tap('tab_projects',wait=1.5);shot('projects')
if tap('project',wait=5):
    ready();shot('project_reopened')
    if tap('tool_media',wait=2) and tap(text='إضافة صور',wait=4):
        shot('system_photo_picker');p=[b for a,b in nodes() if a.get('content-desc','').startswith('Photo taken')]
        for b in p[:2]:adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(.8)
        if p and tap(starts='Add',wait=6):pause();shot('own_photos')
        else:say('picker photos',len(p));back(1.5)
    for _ in range(6):
        if find('tab_account'):break
        pause();back(1.6)
tap('tab_account',wait=1.5);shot('account')
tap(text='داكن',wait=1.5);shot('account_dark')
if tap('tab_library',wait=2):
    shot('library_dark');tap('tpl_ctCut',wait=1.5,must=False);shot('template_dark');tap('open_samples',wait=6,must=False);ready();tap('tool_color',wait=2,must=False);shot('editor_dark')
    for _ in range(6):
        if find('tab_account'):break
        pause();back(1.6)
tap('tab_account',wait=1.5,must=False);tap(text='تسجيل الدخول',wait=1.5,must=False);shot('auth');back();tap(text='قفل التطبيق',wait=1.5,must=False);shot('security');back()
tap(text='فاتح',wait=1.5,must=False);tap(text='English',wait=3,must=False);shot('account_en');tap('tab_library',wait=2,must=False);shot('library_en')
# the update screen, as a notification opens it, and any update notification the background check posted
adb('shell','am','start','-W','-n',ACT,'-f','0x24000000','--es','update','open');time.sleep(5);shot('updates')
n=adb('shell','dumpsys','notification','--noredact',t=60)
say('notifications:',[l.strip()[:160] for l in n.splitlines() if re.search(r'android\.(title|text|bigText)=.*(1\.\d|تحديث|[Uu]pdate)',l)][:8] or 'none')
log=adb('logcat','-d',t=60);open(OUT+'/logcat.txt','w').write('\n'.join(l for l in log.splitlines() if re.search(r'chromium|FATAL|AndroidRuntime|motionreel|hadvs|MediaCodec|ANR in',l))[-60000:])
crash='FATAL EXCEPTION' in log and PKG in log
say('missing:',bad);say('crash:',crash);say('alive:',adb('shell','pidof',PKG).strip())
sys.exit(1 if crash or bad else 0)
