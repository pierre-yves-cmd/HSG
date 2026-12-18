from playwright.sync_api import sync_playwright
import os,json,statistics
url=os.getenv('URL','http://localhost:8111/')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium') or None,args=['--no-sandbox'])
 p=b.new_page(locale='fr-FR',has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 p.set_default_timeout(3000)
 p.add_init_script('''let now=0;performance.now=()=>now; window.requestAnimationFrame=f=>window.tick=ms=>{now+=ms;f(now)}''')
 p.goto(url)
 click=lambda k:p.eval_on_selector('#'+k,'e=>e.click()')
 tick=lambda ms:p.evaluate('v=>{tick(v)}',ms)
 def snap(k):
  p.evaluate('document.fonts.ready');tick(0)
  p.screenshot(path='docs/'+k+'.jpg',quality=90)
 for w,h in [(1920,1080),(1366,768),(1024,768),(820,1180),(430,932),(375,667),(360,800),(844,390),(390,844),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h));p.evaluate('window.onresize()');tick(1)
  for lang in ['fr','en']:
   assert p.locator('html').get_attribute('lang')==lang
   for k in ['home','settings','stats','help']:
    if k!='home':click(k)
    assert p.evaluate('''[...document.querySelectorAll("button,h1")].every(e=>{let r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&(e.closest("section")||r.bottom<=innerHeight)})'''),(w,h,k)
    if lang=='fr' and w in [390,1280,844] and k in ['home','settings']:snap(k+str(w))
    if k!='home':click('back')
   click('language')
  click('day');tick(1560)
  if w in [390,1280,844]:snap('play'+str(w))
  p.keyboard.press('p');tick(500);click('resume');p.touchscreen.tap(100,120);tick(350)
  assert p.locator('.hud').inner_text()!='0'
  tick(12000);click('home');tick(0)
 click('day')
 for n in range(18):
  ms=p.evaluate('''async n=>{let {level,aimTime}=await import('./js/core.js');let l=level(+new Date().toISOString().slice(0,10).replaceAll('-',''),n);return 1000*aimTime(l)}''',n)
  tick(ms-(50 if n else 0))
  if n==3:
   assert 'Gravité' in p.inner_text('.hint')
   snap('gravity')
   p.set_viewport_size(dict(width=390,height=844));p.evaluate('window.onresize()');snap('gravity-mobile')
   p.set_viewport_size(dict(width=1280,height=720));p.evaluate('window.onresize()')
  if n==15:snap('double')
  p.keyboard.press('Space');tick(150);tick(220)
  if n==4:snap('combo')
  if n==17:snap('advanced')
 p.dispatch_event('canvas','pointerdown',dict(isPrimary=True,button=0));tick(100);tick(300);snap('record')
 assert '18' in p.inner_text('section')
 click('again');p.keyboard.press('Space');tick(400);snap('loss')
 click('home');click('settings');click('reduce');click('back');click('language');p.reload()
 assert p.locator('html').get_attribute('lang')=='en'
 assert p.evaluate('JSON.parse(localStorage.nova1).combo')==18
 p.evaluate('localStorage.nova1="{"');p.reload();click('play')
 p.evaluate('window.dispatchEvent(new Event("blur"))');click('resume')
 for i in range(15):p.keyboard.press('Space')
 tick(400);click('again')
 p.add_init_script('Object.defineProperty(window,"localStorage",{get(){throw Error()}})')
 p.reload();click('play');tick(9000);click('again')
 assert not errors,errors
 print('OK',url)
 q=b.new_page();q.goto(url);q.click('#play')
 print(q.evaluate('''async()=>{let a=[],t=performance.now();for(let i=0;i<100;i++){await new Promise(requestAnimationFrame);let n=performance.now();a.push(n-t);t=n}return [100000/a.reduce((x,y)=>x+y),a.sort((x,y)=>x-y)[94]]}'''))
