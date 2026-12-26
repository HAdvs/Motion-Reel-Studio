import subprocess,sys,time,re
APK=sys.argv[1];P='com.hadvs.motionreelstudio';ACT=P+'/sa.yourmark.motionreel.MainActivity'
def adb(*a,t=60):
    try:r=subprocess.run(['adb',*a],capture_output=True,timeout=t);return (r.stdout+r.stderr).decode('utf8','replace')
    except subprocess.TimeoutExpired:return 'timeout'
print(adb('root'));time.sleep(3);adb('wait-for-device');adb('shell','settings','put','global','hide_error_dialogs','1');print(adb('install','-r','-g',APK,t=240));bad=0
for i in range(45):
    if i%3!=2:adb('shell','pm','clear',P)
    else:adb('shell','am','force-stop',P)
    adb('shell','appops','set',P,'REQUEST_INSTALL_PACKAGES','allow');adb('logcat','-c');t0=time.time();o=adb('shell','am','start','-W','-n',ACT,t=30)
    ok=False
    for _ in range(14):
        time.sleep(1)
        if 'Displayed '+P in adb('logcat','-d','-s','ActivityTaskManager:I'):ok=True;break
    pid=adb('shell','pidof',P).split()
    print(i,'clear' if i%3!=2 else 'stop','drawn' if ok else 'STUCK',round(time.time()-t0,1),pid,flush=True)
    if not ok or not pid:
        bad+=1
        if pid:
            d=adb('shell','debuggerd','-j',pid[0],t=60) if 0 else ''
            adb('shell','rm -f /data/anr/*');adb('shell','kill','-3',pid[0]);time.sleep(6);x=adb('shell','cat /data/anr/*');m=x.find('"main"')
            print(x[m:m+5000] if m>=0 else 'no trace '+adb('shell','ls -la /data/anr'),flush=True)
            for mm in re.finditer(r'\n"[^"]+"[^\n]*Blocked[\s\S]{0,1200}',x):print(mm.group(0)[:1200])
        print(adb('logcat','-b','crash','-d')[-2500:]);print(adb('logcat','-d','-t','60'))
        if bad>2:break
print('stuck',bad)
