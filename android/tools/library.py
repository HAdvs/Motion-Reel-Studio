"""Builds the app's template library: moving previews, posters and library.json, all drawn by
the real engine in headless Chrome. Usage: python3 src/build.py && python3 android/tools/library.py [ids…]
Needs playwright, Pillow and Chrome (CHROME=path)."""
import asyncio,base64,io,json,os,re,sys,threading,http.server,functools
from playwright.async_api import async_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));DIST=os.path.join(HERE,'../../dist');AS=os.path.join(HERE,'../app/src/main/assets');OUT=os.path.join(AS,'library')
W=240;FPS=10;SEC=4
# logo motions whose middle frame is nearly empty: the poster shows the finished logo
END={'lmDraw','lmCounters','lmParticles','lmSlices','lmAssemble','lmGlitch','lmExtrude','lmKern'}
MOCK="window.MRSNative={platform(){return'android'},appVersion(){return''},lang(){return'ar'},openProject(){return''},saveProject(){},emit(t,j){(window.__e=window.__e||{})[t]=j}}"
HOOK="requestAnimationFrame(t=>{last=t;tick(t)});"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
async def main(only):
    os.makedirs(OUT,exist_ok=True)
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=DIST));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/'
    html=open(os.path.join(DIST,'index.html')).read();assert HOOK in html;html=html.replace(HOOK,HOOK+'window.__ev=c=>eval(c);')
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'));c=await b.new_context(viewport={'width':300,'height':300},locale='ar');await c.add_init_script(MOCK);pg=await c.new_page()
        async def r(route):
            u=route.request.url
            if u==base+'index.html':return await route.fulfill(body=html,content_type='text/html')
            if 'fonts.googleapis.com/css2' in u:return await route.fulfill(path=AS+'/fonts/fonts.css',content_type='text/css')
            if u.startswith('https://appassets.androidplatform.net/fonts/'):return await route.fulfill(path=AS+'/fonts/'+u.split('/')[-1],content_type='font/woff2',headers={'access-control-allow-origin':'*'})
            if u.startswith(base) or u.startswith('data:') or u.startswith('blob:'):return await route.continue_()
            return await route.abort()
        await c.route('**/*',r);pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto(base+'index.html');await pg.wait_for_function('window.__e&&__e.ready!==undefined');await pg.wait_for_timeout(2500)
        cat=json.loads(await pg.evaluate('__e.catalog'));json.dump(cat,open(os.path.join(OUT,'library.json'),'w'),ensure_ascii=False,separators=(',',':'));tot=0
        for it in cat['items']:
            i=it['id']
            if only and i not in only:continue
            m=await pg.evaluate("""async ([id,w,fps,sec])=>{const E=__ev;await NAT.open({tpl:id});NAT.play(false);await new Promise(r=>setTimeout(r,220));await E('loadFonts()');E('SELK=null');
              const z=E('size()'),TL=E('TL'),f=E('S.fps'),h=Math.round(w*z.h/z.w/2)*2,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),T=E('TPL')[id];
              window.__c=c;window.__g=g;window.__h=h;const beh=id==='lsBeh',n=beh?7:Math.max(1,Math.round(Math.min(sec,TL.length/f)*fps));
              let pv=Math.min(TL.length-1,Math.floor(TL.length*(E('CARDPV')[id]||T.pv||.5)));while(pv<TL.length-1&&TL[pv]&&(TL[pv].ph==='black'||TL[pv].logo))pv++;
              return{n,step:beh?75:f/fps,h,len:TL.length,pv,beh}}""",[i,W,FPS,SEC])
            async def shot(f,w,q):
                d=await pg.evaluate("([f,w])=>{const z=__ev('size()'),h=Math.round(w*z.h/z.w/2)*2;if(__c.width!==w||__c.height!==h){__c.width=w;__c.height=h}__ev('render')(__g,w,h,f);return __c.toDataURL('image/png').slice(22)}",[f,w])
                return Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')
            fr=[await shot(min(m['len']-1,round(k*m['step'])),W,0) for k in range(m['n'])]
            ps=await shot(round(m['len']*.86) if i in END else m['pv'],400,0);ps.save(f'{OUT}/{i}.jpg',quality=82,progressive=True)
            fn=f'{OUT}/{i}.webp';fr[0].save(fn,save_all=True,append_images=fr[1:],duration=900 if m['beh'] else round(1000/FPS),loop=0,quality=36,method=4);tot+=os.path.getsize(fn);print(i,m['n'],m['h'],os.path.getsize(fn)//1024,'KB',flush=True)
        print('total',tot//1024,'KB');await b.close()
asyncio.run(main(set(sys.argv[1:])))
