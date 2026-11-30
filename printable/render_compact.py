#!/usr/bin/env python3
"""緊湊版講義：網頁 → 白底黑字、兩欄、9pt、動畫兩張並排、題目集中縮小。
用法：python3 render_compact.py <html 檔名> [輸出.pdf]"""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent

CSS = r"""
@page{size:A4;margin:9mm 9mm 10mm 9mm}
:root{--bg-blackboard:#fff;--bg-panel:#fff;--bg-panel-hover:#fff;--chalk-white:#000;--chalk-yellow:#000;--chalk-cyan:#000;
--chalk-orange:#000;--chalk-pink:#000;--chalk-green:#000;--chalk-purple:#000;--chalk-dim:#000;--chalk-line:#000}
html,body{background:#fff!important;background-image:none!important}
body{padding:0!important;margin:0!important;font-size:9pt!important;line-height:1.42!important}
*{color:#000!important;text-shadow:none!important;box-shadow:none!important;animation:none!important;transition:none!important;
  backdrop-filter:none!important;border-radius:0!important}
*:not(canvas):not(img){background:transparent!important;background-image:none!important}
.wrap{max-width:none!important;padding:0!important;margin:0!important}
/* 不上紙的東西 */
.home-fab,.back-fab,.intro-screen,#introScreen,.floating-lang-container,#pt-layer,#pt-menu,#pt-fab,#pt-bar,.tabs,.mode-bar,
[class*="mode-bar"],[class*="mode-sw"],.hook-box,.mission-row,.fs-row,.controls,.teach-bar,.ctrl-row,button:not(.planet-card),input,select,
audio,#audioBar,.quiz-feedback,.fs-stage,canvas[data-hb],.quiz-block{display:none!important}
header{margin:0 0 3mm!important;padding:0 0 1.5mm!important;border-bottom:1.2pt solid #000!important;text-align:left!important}
h1{font-size:17pt!important;margin:0!important;letter-spacing:0!important}
.subtitle{font-size:9.5pt!important;font-weight:400!important}
.panel{display:block!important;opacity:1!important;visibility:visible!important;margin:0!important;padding:0!important;border:0!important}
.hb-station{font-size:11pt!important;font-weight:700;border-top:1.2pt solid #000;border-bottom:.6pt solid #000;padding:1pt 0;margin:4mm 0 2mm;
  break-after:avoid}
.hb-body{font-size:9pt!important;column-count:2;column-gap:6mm;column-rule:.4pt solid #000;column-fill:balance}
.hb-body *{font-size:9pt!important;line-height:1.42!important;margin-top:0!important;margin-bottom:2pt!important;padding:0!important;
  max-width:100%!important;min-width:0!important;width:auto!important;height:auto!important;position:static!important}
.hb-body h2,.hb-body h3,.hb-body h4,.hb-body h5{font-size:10pt!important;font-weight:700;margin:3pt 0 1.5pt!important;break-after:avoid}
.hb-body h2{font-size:10.5pt!important;border-bottom:.5pt solid #000}
.hb-body ul,.hb-body ol{padding-left:12pt!important;margin-bottom:2pt!important}
.hb-body li{margin:0!important}
.hb-body div,.hb-body section,.hb-body span,.hb-body p{display:block}
.hb-body span,.hb-body strong,.hb-body b,.hb-body em,.hb-body a,.hb-body sub,.hb-body sup{display:inline!important}
.hb-body [class*="grid"],.hb-body .notes-grid,.hb-body .compare-grid,.hb-body .levels,.hb-body .table-wrap{display:block!important}
.hb-body .card,.hb-body .note-card,.hb-body .note-box,.hb-body .planet-card,.hb-body .ew-card,.hb-body .v5-notes{
  border:.5pt solid #000!important;padding:1.5pt 3pt!important;margin-bottom:2.5pt!important;break-inside:avoid;display:block!important;
  text-align:left!important;font:inherit!important;width:auto!important}
.hb-body .v5-notes{border:0!important;padding:0!important;break-inside:auto}
.hb-body .levels{border:.5pt solid #000;padding:2pt 3pt!important}
.hb-body .levels>*{display:inline!important}
.hb-body .levels .lv{font-weight:700}
.hb-body .levels .lv::after{content:" → "}
.hb-body .levels>*:last-child .lv::after{content:""}
table{border-collapse:collapse!important;width:100%!important;break-inside:avoid;margin:2pt 0!important}
th,td{border:.5pt solid #000!important;padding:.8pt 2pt!important;font-size:8pt!important;line-height:1.25!important;text-align:left}
th{font-weight:700}
.hb-body .hb-wide{column-span:all}
.hb-wide table{font-size:8pt}
/* 網頁自帶的 svg／img：縮小並轉灰階 */
.hb-body svg,.hb-body img{max-width:62mm!important;max-height:38mm!important;width:auto!important;height:auto!important;display:inline-block;filter:grayscale(1) contrast(1.1)}
.hb-body svg *{fill-opacity:1}
/* 圖：兩張一排，跨欄 */
.hb-body .hb-figs{display:grid!important;grid-template-columns:repeat(2,92mm);justify-content:center;gap:3mm;column-span:all;margin:2mm 0 1mm;break-inside:auto}
.hb-body .hb-figs.one{grid-template-columns:104mm}
.hb-body .hb-fig{break-inside:avoid;border:.5pt solid #000!important;padding:1.5pt!important;display:block!important}
.hb-body .hb-fig .t{font-size:8pt!important;font-weight:700;line-height:1.25!important;margin:0 0 1pt!important;display:block}
.hb-body .hb-fig img{width:100%!important;height:auto;display:block;filter:invert(1) grayscale(1) contrast(1.3) brightness(1.1)}
.hb-body .hb-fig .c{font-size:7.5pt!important;line-height:1.25!important;display:block;margin:1pt 0 0!important}
.wrap>*:not(.panel):not(header):not(.hb-quiz),.wrap>*:not(.panel):not(header):not(.hb-quiz) *{font-size:7.5pt!important;line-height:1.3!important;margin:1mm 0!important}
/* 題目 */
.hb-quiz{margin-top:4mm}
.hb-quiz h2{font-size:11pt;font-weight:700;border-top:1.2pt solid #000;border-bottom:.6pt solid #000;padding:1pt 0;margin:0 0 2mm}
.hb-quiz .cols{column-count:3;column-gap:5mm;column-rule:.4pt solid #000;font-size:7.5pt;line-height:1.32}
.hb-quiz .q{break-inside:avoid;margin:0 0 2pt;font-size:7.5pt}
.hb-quiz .q b{font-weight:700}
"""

JS_BUILD = r"""()=>{
  const out=[]; const quizAll=[];
  document.querySelectorAll('.panel').forEach((panel,i)=>{
    const tab=document.querySelectorAll('.tab-btn')[i];
    // 圖
    const figs=[];
    panel.querySelectorAll('.fs-stage').forEach(st=>{
      const img=st.querySelector('img.hb-img'); if(!img) return;
      const h=st.querySelector('h2,h3,h4,.v5-title,.v5-head'); 
      const cap=[...st.querySelectorAll('.wb-status')].map(e=>e.innerText.trim()).filter(Boolean)[0]||'';
      const f=document.createElement('div'); f.className='hb-fig';
      f.innerHTML='<span class="t"></span><img><span class="c"></span>';
      f.querySelector('.t').textContent=(h?h.innerText:'').replace(/\s+/g,' ').trim();
      f.querySelector('img').src=img.src; f.querySelector('.c').textContent=cap.replace(/\s+/g,' ');
      figs.push(f);
    });
    // 題目
    panel.querySelectorAll('.quiz-q').forEach(q=>{
      const stem=q.querySelector('.quiz-stem').innerText.replace(/^\s*\d+\.\s*/,'').trim();
      const opts=[...q.querySelectorAll('.quiz-options button')].map(b=>b.innerText.trim().replace(/^([A-D])\.\s*/,'($1) '));
      quizAll.push({stem,opts});
    });
    // 站名 + 本文
    const body=document.createElement('div'); body.className='hb-body';
    [...panel.childNodes].forEach(n=>body.appendChild(n));
    const bar=document.createElement('div'); bar.className='hb-station';
    bar.textContent='第 '+(i+1)+' 站｜'+(tab?tab.innerText.replace(/\n+/g,'　'):'');
    panel.appendChild(bar); panel.appendChild(body);
    body.querySelectorAll('.fs-stage,.quiz-block').forEach(e=>e.remove());
    body.querySelectorAll('table').forEach(t=>{
      const cols=t.rows.length?t.rows[0].cells.length:0;
      if(cols>=6){const w=t.closest('.table-wrap')||t; w.classList.add('hb-wide');}
    });
    if(figs.length){const g=document.createElement('div'); g.className='hb-figs'+(figs.length%2?' one':''); figs.forEach(f=>g.appendChild(f)); body.appendChild(g);}
  });
  if(quizAll.length){
    const w=document.querySelector('.wrap'); const d=document.createElement('div'); d.className='hb-quiz';
    d.innerHTML='<h2>練習題</h2><div class="cols"></div>'; const c=d.querySelector('.cols');
    quizAll.forEach((q,k)=>{const e=document.createElement('div'); e.className='q';
      e.innerHTML='<b>'+(k+1)+'.</b> '+q.stem+'<br>'+q.opts.join('　'); c.appendChild(e)});
    w.appendChild(d);
  }
  return quizAll.length;
}"""

async def main(html, out):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1100, 'height': 900})
        await pg.goto(f'file://{ROOT/html}', wait_until='load'); await pg.wait_for_timeout(1200)
        await pg.evaluate("document.querySelector('#introScreen')&&document.querySelector('#introScreen').click()")
        await pg.wait_for_timeout(500)
        n = await pg.evaluate("document.querySelectorAll('.tab-btn').length")
        for i in range(n):
            await pg.evaluate(f"document.querySelectorAll('.tab-btn')[{i}].click()"); await pg.wait_for_timeout(1800)
            await pg.evaluate("""(i)=>{const panel=document.querySelectorAll('.panel')[i]; if(!panel)return;
              panel.querySelectorAll('canvas').forEach(c=>{ if(!c.offsetWidth)return;
                try{const im=new Image(); im.src=c.toDataURL('image/png'); im.className='hb-img'; c.after(im); c.dataset.hb='1';}catch(e){} });}""", i)
        nq = await pg.evaluate(JS_BUILD)
        await pg.add_style_tag(content=CSS); await pg.wait_for_timeout(500)
        await pg.pdf(path=str(out), format='A4', print_background=True, prefer_css_page_size=True)
        await b.close(); print('題數', nq)

if __name__ == '__main__':
    html = sys.argv[1]
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT/'printable'/(pathlib.Path(html).stem+'_compact.pdf')
    asyncio.run(main(html, out)); print('完成：', out)
