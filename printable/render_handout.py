#!/usr/bin/env python3
"""把課程網頁直接轉成白底黑字 A4 講義 PDF（含動畫畫面，黑白列印用）。
用法：python3 render_handout.py <repo 根目錄下的 html 檔名> [輸出.pdf]
做法：逐一點開每個分頁→把 canvas 畫面存成圖→全部分頁攤平成一份長文件→
      文字改黑、背景改白、canvas 反相轉灰階→Chrome 列印成 PDF。"""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PRINT_CSS = r"""
:root{--bg-blackboard:#fff;--bg-panel:#fff;--bg-panel-hover:#fff;--chalk-white:#000;--chalk-yellow:#000;
--chalk-cyan:#000;--chalk-orange:#000;--chalk-pink:#000;--chalk-green:#000;--chalk-purple:#000;--chalk-dim:#222;--chalk-line:#000}
html,body{background:#fff!important;background-image:none!important}
body{padding:0!important;font-size:19px!important}
*{color:#000!important;text-shadow:none!important;box-shadow:none!important;backdrop-filter:none!important;
  animation:none!important;transition:none!important}
*:not(canvas):not(img):not(svg):not(path){background:transparent!important;background-image:none!important}
.wrap{max-width:none!important}
header{margin-top:0!important}
h1{font-size:34px!important}
/* 不屬於紙本的介面 */
.home-fab,.back-fab,.intro-screen,#introScreen,.floating-lang-container,#pt-layer,#pt-menu,#pt-fab,#pt-bar,
.tabs,.mode-bar,[class*="mode-"],input,select,#audioBar,audio,
.quiz-block button{display:none!important}
button{display:none!important}
.quiz-block .quiz-options button{display:block!important;border:0!important;padding:1px 0!important;margin:0!important;
  font:inherit!important;text-align:left!important;cursor:default}
.quiz-block .quiz-q{break-inside:avoid;margin:10px 0}
.quiz-feedback{display:none!important}

.panel{display:block!important;opacity:1!important;visibility:visible!important;margin:0 0 18px!important;
  border:0!important;padding:0!important}
.hb-station{border:2px solid #000;border-radius:6px;padding:8px 14px;margin:26px 0 12px;font-weight:700;font-size:24px;
  break-after:avoid;border-left:10px solid #000}
canvas,.hb-img{filter:invert(1) grayscale(1) contrast(1.25) brightness(1.08);border:1.5px solid #000;border-radius:4px;
  max-width:100%;height:auto;display:block;margin:8px auto;break-inside:avoid}
img:not(.hb-img){filter:grayscale(1)}
table,tr,figure,.card,[class*="box"],[class*="note"],.concept,[class*="grid"]>*{break-inside:avoid}
h2,h3,h4{break-after:avoid}
table{border-collapse:collapse}th,td{border:1px solid #000!important}
[class*="note"],[class*="box"],[class*="card"],[class*="hook"],[class*="teacher"]{border:1.5px solid #000!important;border-radius:6px}
"""

async def main(html, out):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1100, 'height': 900})
        await pg.goto(f'file://{ROOT/html}', wait_until='load')
        await pg.wait_for_timeout(1200)
        await pg.evaluate("document.querySelector('#introScreen')&&document.querySelector('#introScreen').click()")
        await pg.wait_for_timeout(500)
        n = await pg.evaluate("document.querySelectorAll('.tab-btn').length")
        # 逐分頁：點開→等畫布畫好→把每個 canvas 轉成圖
        for i in range(n):
            await pg.evaluate(f"document.querySelectorAll('.tab-btn')[{i}].click()")
            await pg.wait_for_timeout(1800)
            await pg.evaluate("""(i)=>{
              const panel=document.querySelectorAll('.panel')[i]; if(!panel) return;
              panel.querySelectorAll('canvas').forEach(c=>{
                if(!c.offsetWidth) return;
                try{const im=new Image(); im.src=c.toDataURL('image/png'); im.className='hb-img';
                    im.style.width=c.offsetWidth+'px'; c.after(im); c.dataset.hb='1';}catch(e){}
              });
              const h=document.createElement('div'); h.className='hb-station';
              const t=document.querySelectorAll('.tab-btn')[i].innerText.replace(/\\n+/g,'　');
              h.textContent='第 '+(i+1)+' 站｜'+t; panel.prepend(h);
            }""", i)
        await pg.add_style_tag(content=PRINT_CSS + "canvas[data-hb]{display:none!important}")
        await pg.wait_for_timeout(500)
        await pg.pdf(path=str(out), format='A4', print_background=True, scale=0.72,
                     margin={'top': '12mm', 'bottom': '12mm', 'left': '10mm', 'right': '10mm'})
        await b.close()

if __name__ == '__main__':
    html = sys.argv[1]
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'printable' / (pathlib.Path(html).stem + '_page.pdf')
    asyncio.run(main(html, out)); print('完成：', out)
