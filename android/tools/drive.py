import subprocess,time,re,sys,os
PKG='com.hadvs.motionreelstudio';ACT=PKG+'/sa.yourmark.motionreel.MainActivity'
APK=sys.argv[1]
def adb(*a,t=60):return subprocess.run(['adb',*a],capture_output=True,timeout=t).stdout.decode(errors='replace')
def say(*a):print('PROBE',*a,flush=True)
def texts():
    adb('shell','uiautomator','dump','/sdcard/d.xml');x=adb('exec-out','cat','/sdcard/d.xml')
    return [t for t in re.findall(r'(?:text|content-desc)="([^"]+)"',x)][:60]
def notif():
    n=adb('shell','dumpsys','notification','--noredact')
    return [l.strip()[:200] for l in n.splitlines() if 'android.title=' in l or 'android.bigText=' in l or ('NotificationRecord' in l and PKG in l)]
def log():
    uid=re.search(r'userId=(\d+)|appId=(\d+)',adb('shell','dumpsys','package',PKG))
    pid=adb('shell','pidof',PKG).strip()
    return [l[18:240] for l in adb('logcat','-d').splitlines() if (pid and f' {pid} ' in l[:40] and re.search(r'WM-|Sync|Notif|Firebase|Exception|Error',l)) or 'sa.yourmark' in l][-40:]
def job():
    d=adb('shell','dumpsys','jobscheduler');i=d.find(f'/{"SystemJobService"}')
    return [l.strip()[:200] for l in d.splitlines() if PKG in l and 'JOB #' in l],re.findall(r'(?:Required constraints|Satisfied constraints|Unsatisfied constraints|Run time|Ready|Enqueue time).*',d[d.find(PKG+'/androidx'):][:3000])[:10]
time.sleep(30)
say(adb('install','-r','-g',APK,t=240).strip());adb('logcat','-c')
adb('shell','am','start','-W','-n',ACT)
for w in (20,70):
    time.sleep(w);say('after',w,'notifications',notif());say('job',job())
for l in log():say('log',l)
adb('shell','am','start','-W','-n',ACT,'--es','update','open');time.sleep(8);say('updates page',texts())
def tapnode(word):
    adb('shell','uiautomator','dump','/sdcard/d.xml');x=adb('exec-out','cat','/sdcard/d.xml')
    for n in re.findall(r'<node [^>]*>',x):
        if word in n:
            a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n).groups());adb('shell','input','tap',str((a+c)//2),str((b+d)//2));return True
    return False
def shade(word,label):
    adb('shell','input','keyevent','3');time.sleep(2);adb('shell','cmd','statusbar','expand-notifications');time.sleep(4)
    say(label,'tap',word,tapnode(word));time.sleep(9);say(label,'page',texts()[:30])
shade('تحديث جديد','warm')
adb('shell','am','force-stop',PKG);adb('shell','am','start','-W','-n',ACT,'--es','update','open');time.sleep(12);say('cold page',texts()[:30])
ids=re.findall(r'#androidx\.work\.systemjobscheduler:u0a\d+/(\d+)',adb('shell','dumpsys','jobscheduler'))
adb('shell','input','keyevent','3');time.sleep(2);adb('logcat','-c')
for i in sorted(set(ids)):say('force',i,adb('shell','cmd','jobscheduler','run','-f','-n','androidx.work.systemjobscheduler',PKG,i).strip())
time.sleep(25);say('after force',notif())
for l in log():say('log2',l)
