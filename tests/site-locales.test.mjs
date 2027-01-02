import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPlaywright } from '../skills/cjk-ui-audit/scripts/cjk_ui_audit.mjs';
let chromium, reason = false;
try { chromium = await loadPlaywright(); await (await chromium.launch()).close(); }
catch (e) { reason = 'no browser: '+e.message.split('\n')[0]; }
const url = new URL('../docs/index.html',import.meta.url).href;
test('site language preference, switcher, live samples and translated rule text', {skip:reason},async()=>{
  const browser = await chromium.launch();
  try {
    for(const lang of ['zh-TW','zh-CN','ja','ko','en']){
      const context=await browser.newContext({locale:lang==='ja'?'ja-JP':lang==='ko'?'ko-KR':lang,viewport:{width:390,height:844},reducedMotion:'reduce'});
      const p=await context.newPage();
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      await p.goto(url);
      await p.waitForFunction(l=>document.documentElement.lang===l,lang);
      assert.equal(await p.locator('#lang option').count(),5);
      await p.waitForFunction(()=>document.querySelector('#found').textContent.trim().length>0);
      const sample=lang==='en'?'zh-TW':lang;
      assert.equal(await p.locator('#lab-lang').inputValue(),sample);
      assert.equal(await p.frameLocator('#frame').locator('html').getAttribute('lang'),sample);
      await p.locator('#lang').selectOption('ko');
      assert.equal(await p.locator('html').getAttribute('lang'),'ko');
      assert.ok(p.url().includes('lang=ko'));
      assert.equal(await p.locator('#lab-lang').inputValue(),'ko');
      // Navigate to the interactive page, then choose another example.
      await p.evaluate(()=>go(2,false));
      await p.waitForFunction(()=>document.querySelector('#p-lab').classList.contains('on'));
      await p.locator('#lab-lang').selectOption('ja');
      await p.frameLocator('#frame').locator('html[lang=ja]').waitFor({state:'attached'});
      await p.waitForFunction(()=>document.querySelector('#found').textContent.trim().length>0);
      assert.equal(await p.locator('html').getAttribute('lang'),'ko');
      if(lang==='ja'){
        await p.evaluate(()=>go(1,false));
        await p.waitForFunction(()=>document.querySelector('#p-map').classList.contains('on'));
        await p.locator('#map-lang').selectOption('zh-CN');
        await p.waitForFunction(()=>document.querySelector('#rows').classList.contains('ready'));
        assert.ok(await p.locator('#rows .row').count()>0);
        assert.equal(await p.locator('#map-lang').inputValue(),'zh-CN');
      }
      assert.deepEqual(errors,[],lang);
      await context.close();
    }
  } finally {await browser.close();}
});

const settled=(p)=>async n=>{
  await p.waitForFunction(n=>step===n&&Math.abs(reel.scrollTop-n*size)<=2,n,{timeout:6000});
  await p.waitForTimeout(230);
  assert.ok(await p.evaluate(n=>step===n&&Math.abs(reel.scrollTop-n*size)<=2,n));
};
test('the opening sentence really wraps differently at 390 and 416px', {skip:reason},async()=>{
  const browser=await chromium.launch();
  const p=await browser.newPage({viewport:{width:402,height:713},reducedMotion:'reduce'});
  try {
    await p.goto(url+'?lang=zh-TW'); await p.waitForFunction(()=>document.querySelector('.page.on'));
    const broken=async w=>{await p.locator('#edge').fill(String(w));return p.evaluate(()=>document.querySelector('#p-open').classList.contains('broken'));};
    assert.equal(await broken(390),false); assert.equal(await broken(416),true);
  } finally { await browser.close(); }
});

test('desktop does not stop between pages when wheels cross language or result controls', {skip:reason},async()=>{
  const browser=await chromium.launch();
  const p=await browser.newPage({viewport:{width:1004,height:762},reducedMotion:'no-preference'});
  const errors=[]; p.on('pageerror',e=>errors.push(e.message));
  const at=settled(p);
  try {
    await p.goto(url+'?lang=zh-TW'); await p.waitForFunction(()=>document.querySelector('.page.on'));
    await p.evaluate(()=>go(2,false));
    await at(2); await p.waitForFunction(()=>document.querySelector('#found').textContent.trim().length>0);
    await p.locator('#found').hover(); await p.mouse.wheel(0,320); await at(3);
    await p.waitForTimeout(800); await p.locator('#lang').hover(); await p.mouse.wheel(0,-320); await at(2);
    // Native scrolling that does not go through the wheel handler must settle too.
    await p.evaluate(()=>reel.scrollTo(0,2.42*size)); await at(2);
    // Changing language during a move lands on a whole page and keeps the new language.
    await p.waitForTimeout(800); await p.mouse.move(300,100); await p.mouse.wheel(0,320);
    await at(3); await p.locator('#lang').selectOption('ja'); await at(3);
    assert.equal(await p.locator('html').getAttribute('lang'),'ja');
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});

test('the page bar can be dragged, clicked and moved with arrow keys', {skip:reason},async()=>{
  const browser=await chromium.launch();
  const p=await browser.newPage({viewport:{width:1004,height:762},reducedMotion:'no-preference'});
  const errors=[]; p.on('pageerror',e=>errors.push(e.message));
  const at=settled(p);
  try {
    await p.goto(url+'?lang=en'); await p.waitForFunction(()=>document.querySelector('.page.on'));
    const r=await p.locator('.bar').boundingBox(), y=r.y+r.height/2, x=n=>r.x+8+20*(n+.5);
    await p.mouse.move(x(0),y); await p.mouse.down(); await p.mouse.move(x(4),y,{steps:6}); await at(4);
    assert.equal(await p.locator('.bar').getAttribute('aria-valuetext'),'Install');
    await p.mouse.up(); await at(4);
    await p.mouse.click(x(2),y); await at(2);
    await p.locator('.bar').press('ArrowRight'); await at(3);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
