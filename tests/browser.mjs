import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { exams, DURATION_MS, EXAM_VERSION } from '../src/data/questions.mjs';
import { createAttempt } from '../src/scripts/exam-core.mjs';
const url = process.env.TEST_URL || 'http://127.0.0.1:4400/soal-auditing/';
const out = `.shots/${process.env.QA_PASS || 'pass1'}`;
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch();
const failures = [], results = [], errors = [];
const paths = ['', 'modul/dasar-audit/', 'modul/perencanaan-audit/', 'modul/penjualan-piutang/', 'modul/kas-setara-kas/', 'modul/persediaan-utang/', 'modul/aset-investasi/', 'modul/evaluasi-opini/', 'modul/materialitas-going-concern/', 'modul/praton-atlas/', 'sumber/', 'ujian/a/', 'ujian/b/', '404.html'];
const check = async (page, name, axe=true) => {
  const overflow = await page.evaluate(()=>({width:innerWidth, scroll:document.documentElement.scrollWidth}));
  if (overflow.scroll > overflow.width + 1) failures.push(`${name}: overflow ${JSON.stringify(overflow)}`);
  const headings = await page.locator('h1').count();
  assert.equal(headings,1,`${name}: one h1`);
  const a11y = axe ? (await new AxeBuilder({page}).analyze()).violations : [];
  results.push({ name, overflow, a11y: a11y.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})) });
  if(a11y.some(v=>['serious','critical'].includes(v.impact))) failures.push(`${name}: serious a11y ${a11y.map(v=>v.id)}`);
};
try {
  for (const [mode,width,height] of [['desktop',1440,1000],['mobile',390,844],['reduced',390,844]]) {
    const context = await browser.newContext({viewport:{width,height}, reducedMotion:mode==='reduced'?'reduce':'no-preference'});
    const page=await context.newPage();
    page.on('pageerror', e=>errors.push(`${mode}: ${e.message}`));
    page.on('response',r=>{if(r.status()>=400 && !r.url().endsWith('/404.html')) errors.push(`${mode}: ${r.status()} ${r.url()}`);});
    for(const path of paths) {
      await page.goto(url+path);
      await page.evaluate(()=>document.fonts.ready);
      const name=`${mode}-${path.replaceAll('/','-')||'home'}`;
      await check(page,name);
      await page.screenshot({path:`${out}/${name}.png`,fullPage:true});
    }
    await context.close();
  }
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',dialog=>dialog.accept());
  await page.goto(url+'modul/dasar-audit/');
  await page.locator('#complete-chapter').click();
  assert.equal(await page.locator('#complete-chapter').getAttribute('aria-pressed'),'true');
  await page.goto(url);
  assert.match(await page.locator('#study-count').textContent(),/^1 dari 9/);
  await page.goto(url+'modul/evaluasi-opini/');
  await page.locator('#opinion-evidence').selectOption('limitation');
  await page.locator('#opinion-impact').selectOption('pervasive');
  assert.equal(await page.locator('#opinion-name').textContent(),'Tidak menyatakan pendapat');
  await page.locator('#opinion-evidence').selectOption('misstatement');
  assert.equal(await page.locator('#opinion-name').textContent(),'Opini tidak wajar');
  const legacy=createAttempt(exams[0]);
  legacy.version=EXAM_VERSION-1;
  legacy.finishedAt=Date.now();
  for(const q of exams[0].questions) legacy.answers[q.id]=q.answer;
  await page.evaluate(a=>localStorage.setItem('berkas-audit:exam-a',JSON.stringify(a)),legacy);
  await page.goto(url);
  assert.equal(await page.locator('[data-exam-status="a"]').textContent(),'Siap dikerjakan');
  assert.match(await page.locator('#study-count').textContent(),/^1 dari 9/);
  await page.goto(url+'ujian/a/');
  assert.equal(await page.locator('#exam-intro').isVisible(),true);
  await page.locator('#start-exam').click();
  const fresh=await page.evaluate(()=>JSON.parse(localStorage.getItem('berkas-audit:exam-a')));
  assert.equal(fresh.version,EXAM_VERSION);
  assert.deepEqual(fresh.answers,{});
  await page.locator('#question-options .option').nth(1).click();
  await page.locator('#flag-question').click();
  const first=await page.evaluate(()=>JSON.parse(localStorage.getItem('berkas-audit:exam-a')));
  assert.equal(Object.keys(first.answers).length,1);
  assert.equal(first.flags.length,1);
  await page.locator('#next-question').click();
  const secondPrompt=await page.locator('#question-prompt').textContent();
  await page.reload();
  assert.equal(await page.locator('#question-prompt').textContent(),secondPrompt);
  const resumed=await page.evaluate(()=>JSON.parse(localStorage.getItem('berkas-audit:exam-a')));
  assert.equal(resumed.deadline,first.deadline);
  await page.locator('#prev-question').click();
  assert.equal(await page.locator('input[name=answer]:checked').inputValue(),'1');
  await page.locator('#question-prompt').scrollIntoViewIfNeeded();
  await check(page,'mobile-active');
  await page.screenshot({path:`${out}/mobile-active-viewport.png`});
  await page.screenshot({path:`${out}/mobile-active.png`,fullPage:true});
  await page.locator('#submit-exam').click();
  await page.screenshot({path:`${out}/mobile-confirm.png`});
  await page.locator('#confirm-submit').click();
  assert.equal(await page.locator('.review-item').count(),40);
  assert.equal(await page.locator('.breakdown li').count(),9);
  await check(page,'mobile-results');
  await page.screenshot({path:`${out}/mobile-results-viewport.png`});
  await page.screenshot({path:`${out}/mobile-results.png`,fullPage:true});
  await page.locator('#review-filter').selectOption('flagged');
  assert.equal(await page.locator('.review-item').count(),1);
  await page.locator('#review-filter').selectOption('all');
  await page.locator('#review-chapter').selectOption('1');
  assert.equal(await page.locator('.review-item').count(),5);
  await page.locator('#toggle-reviews').click();
  assert.equal(await page.locator('.review-item details[open]').count(),5);
  await page.reload();
  assert.equal(await page.locator('.review-item').count(),40);
  await page.locator('#retry-exam').click();
  assert.equal(await page.locator('#exam-active').isVisible(),true);
  // Expired persisted session submits immediately on reload; wall-clock, not tick count.
  const expired=createAttempt(exams[1],Date.now()-DURATION_MS-10000);
  await page.evaluate(a=>localStorage.setItem('berkas-audit:exam-b',JSON.stringify(a)),expired);
  await page.goto(url+'ujian/b/');
  assert.equal(await page.locator('#exam-results').isVisible(),true);
  assert.match(await page.locator('#exam-results').textContent(),/Waktu habis/);
  assert.match(await page.locator('.score-details').textContent(),/40 kosong/);
  // Perfect-score end-to-end validation.
  const perfect=createAttempt(exams[1]);
  for(const q of exams[1].questions) perfect.answers[q.id]=q.answer;
  await page.evaluate(a=>localStorage.setItem('berkas-audit:exam-b',JSON.stringify(a)),perfect);
  await page.reload();
  await page.locator('#submit-exam').click();
  await page.locator('#confirm-submit').click();
  assert.match(await page.locator('.score-number').textContent(),/^100/);
  // Visible timer and question display on desktop as well.
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(url+'ujian/a/');
  await check(page,'desktop-active');
  await page.screenshot({path:`${out}/desktop-active.png`,fullPage:true});
  // Sync finished attempt into another tab.
  const other=await ctx.newPage();
  await other.goto(url+'ujian/a/');
  await page.locator('#submit-exam').click();await page.locator('#confirm-submit').click();
  await other.locator('#exam-results').waitFor({state:'visible'});
  await check(page,'desktop-results');
  await page.screenshot({path:`${out}/desktop-results.png`,fullPage:true});
  // Reject corrupted state.
  await page.evaluate(()=>localStorage.setItem('berkas-audit:exam-a','{"version":1,"order":null}'));
  await page.reload();
  assert.equal(await page.locator('#exam-intro').isVisible(),true);
  await ctx.close();
  // Main content is server-generated; no JS still exposes every chapter.
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const np=await nojs.newPage();await np.goto(url+'modul/praton-atlas/');
  assert.equal(await np.locator('.reading-section').count(),6);
  await np.screenshot({path:`${out}/nojs-chapter.png`,fullPage:true});
  await nojs.close();
  const small=await browser.newContext({viewport:{width:320,height:740},reducedMotion:'reduce'});
  const sp=await small.newPage();
  for(const path of ['', 'modul/materialitas-going-concern/', 'ujian/b/', 'sumber/']) {
    await sp.goto(url+path);
    await check(sp,`320-${path||'home'}`);
  }
  sp.on('dialog',d=>d.accept());
  for(const exam of exams) {
    const a=createAttempt(exam);
    a.order=exam.questions.map(q=>q.id);
    await sp.evaluate(a=>localStorage.setItem(`berkas-audit:exam-${a.examId}`,JSON.stringify(a)),a);
    await sp.goto(url+`ujian/${exam.id}/`);
    for(let index=0;index<exam.questions.length;index++) {
      const q=exam.questions[index];
      assert.equal(await sp.locator('#question-prompt').textContent(),q.prompt);
      assert.deepEqual(await sp.locator('.option-text').allTextContents(),q.options);
      const overflow=await sp.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
      assert.equal(overflow,false,`320px ${q.id}: no overflow`);
      if(index<exam.questions.length-1) await sp.locator('#next-question').click();
    }
    await check(sp,`320-cases-${exam.id}`);
    await sp.screenshot({path:`${out}/320-cases-${exam.id}.png`,fullPage:true});
    await sp.locator('#submit-exam').click();
    await sp.locator('#confirm-submit').click();
    assert.equal(await sp.locator('.review-item').count(),40);
    await sp.locator('#toggle-reviews').click();
    assert.equal(await sp.locator('.review-item details[open]').count(),40);
    await check(sp,`320-reviews-${exam.id}`);
  }
  await small.close();
  const blocked=await browser.newContext({viewport:{width:390,height:844}});
  await blocked.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Blocked','SecurityError');};});
  const bp=await blocked.newPage();
  await bp.goto(url+'ujian/b/');await bp.locator('#start-exam').click();
  assert.equal(await bp.locator('#exam-storage-warning').isVisible(),true);
  assert.equal(await bp.locator('#exam-active').isVisible(),true);
  await blocked.close();
} catch(e) { failures.push(e.stack); }
finally {
  await fs.writeFile(`${out}/browser-report.json`,JSON.stringify({results,errors,failures},null,2));
  await browser.close();
}
console.log(JSON.stringify({checked:results.length,errors,failures},null,2));
if(errors.length||failures.length) process.exitCode=1;
