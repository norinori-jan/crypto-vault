const { webkit, devices } = require('playwright');

async function contrastFailures(page) {
  return page.evaluate(() => {
    const parse = s => {
      const m=s.match(/rgba?\(([^)]+)\)/);
      if(!m)return [255,255,255,1];
      const p=m[1].split(',').map(x=>parseFloat(x));
      return [p[0],p[1],p[2],p.length>3?p[3]:1];
    };
    const lum=rgb=>{const v=rgb.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
    const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    const bg=el=>{let cur=el;while(cur){const c=parse(getComputedStyle(cur).backgroundColor);if(c[3]>0)return c;cur=cur.parentElement}return [255,255,255,1]};
    const rows=[];
    for(const el of document.querySelectorAll('body *')){
      const text=Array.from(el.childNodes).some(n=>n.nodeType===3&&n.textContent.trim());
      if(!text)continue;
      const cs=getComputedStyle(el),r=el.getBoundingClientRect();
      if(r.width<2||r.height<2||cs.visibility==='hidden'||cs.display==='none')continue;
      const cr=ratio(parse(cs.color),bg(el));
      if(cr<4.5)rows.push({text:(el.textContent||'').trim().slice(0,60),color:cs.color,ratio:+cr.toFixed(2)});
    }
    return rows;
  });
}

(async()=>{
  const browser=await webkit.launch({headless:true});
  const context=await browser.newContext({...devices['iPhone 13']});
  const page=await context.newPage();
  const base=process.env.CRYPTO_VAULT_URL||'https://norinori-jan.github.io/crypto-vault';
  const runtimeErrors=[];
  page.on('console',m=>{if(m.type()==='error')runtimeErrors.push(m.text())});
  page.on('pageerror',e=>runtimeErrors.push(e.message));
  await page.goto(base+'/lab.html',{waitUntil:'networkidle'});
  const contrast=await contrastFailures(page);
  await page.locator('[data-action="purpose-trouble"]').tap();
  const troubleCount=await page.locator('[data-trouble]').count();
  await page.goto(base+'/lab.html',{waitUntil:'networkidle'});
  await page.locator('[data-action="skill-theme"][data-theme="attack"]').tap();
  await page.reload({waitUntil:'networkidle'});
  const skillText=await page.locator('[data-action="skill-theme"][data-theme="attack"] span').textContent();
  await page.goto(base+'/index.html',{waitUntil:'networkidle'});
  await page.addScriptTag({url:base+'/core/crypto.js'});
  const compatibility=await page.evaluate(async()=>{
    const blob=await VaultCrypto.encryptData({demo:'dummy'},'dummy-passcode');
    const clear=await VaultCrypto.decryptData(blob,'dummy-passcode');
    let wrong=false;
    try{await VaultCrypto.decryptData(blob,'wrong-passcode')}catch(_){wrong=true}
    return {clear:clear.demo==='dummy',wrongRejected:wrong};
  });
  console.log(JSON.stringify({runtimeErrors,contrastFail:contrast,skillText,troubleCount,compatibility},null,2));
  await browser.close();
})();
