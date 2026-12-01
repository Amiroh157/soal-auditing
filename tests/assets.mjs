import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1,reducedMotion:'reduce'});
await page.goto('http://127.0.0.1:4400/soal-auditing/');
await page.evaluate(()=>document.fonts.ready);
await page.addStyleTag({content:`
  .header{min-height:85px}.hero-meta{margin-top:20px}
  .hero-grid{padding:35px 0;gap:30px}.hero-copy h1{font-size:79px}
  .hero-desc{font-size:14px;max-width:430px;margin-top:20px}
  .actions,.hero-note,.scene-caption,.facts,.curriculum,.exam-section,.source-teaser,.footer{display:none!important}
  .file-scene{scale:.85;transform-origin:center right;margin-top:-15px}
  .hero-grid{grid-template-columns:1.3fr 1fr}
`});
await page.screenshot({path:'public/og.png'});
await browser.close();
