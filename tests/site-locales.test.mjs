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
      // Navigate to the interactive scene, then choose another example.
      await p.evaluate(()=>scrollTo(0,4*document.querySelector('.stop').offsetHeight));
      await p.waitForFunction(()=>document.querySelector('#p-lab').classList.contains('on'));
      await p.locator('#lab-lang').selectOption('ja');
      await p.frameLocator('#frame').locator('html[lang=ja]').waitFor({state:'attached'});
      await p.waitForFunction(()=>document.querySelector('#found').textContent.trim().length>0);
      assert.equal(await p.locator('html').getAttribute('lang'),'ko');
      if(lang==='ja'){
        await p.evaluate(()=>scrollTo(0,3*document.querySelector('.stop').offsetHeight));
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
