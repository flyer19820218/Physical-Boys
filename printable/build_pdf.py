#!/usr/bin/env python3
"""把 printable/<課>.md 轉成白底黑字 A4 PDF。用法：python3 build_pdf.py astronomy_universe_1.md
需要 pandoc 與 google-chrome。排版規則：短章節整段不跨頁、表格與題目不被切開、
標題「八、」開頭與「練習題」從新頁開始、「八、九、練習題」章節允許跨頁（省紙）。"""
import re, subprocess, sys, tempfile, pathlib
here = pathlib.Path(__file__).parent
md = here / sys.argv[1]
title = md.read_text(encoding='utf-8').splitlines()[0].lstrip('# ').strip()
tmp = pathlib.Path(tempfile.mkdtemp())
html = tmp / (md.stem + '.html')
subprocess.run(['pandoc', str(md), '-f', 'gfm+hard_line_breaks', '-t', 'html5', '-s',
                '--section-divs', '--metadata', f'title={title}', '-c', str(here / 'print.css'),
                '-o', str(html)], check=True)
s = html.read_text(encoding='utf-8')
s = re.sub(r'<header id="title-block-header">.*?</header>', '', s, flags=re.S)
for m in list(re.finditer(r'<section id="[^"]*" class="level2">\s*<h2[^>]*>(.*?)</h2>', s, flags=re.S))[::-1]:
    t = re.sub('<[^>]+>', '', m.group(1))
    cls = None
    if t.startswith(('八、', '練習題')): cls = 'level2 flow newpage'
    elif t.startswith('九、'): cls = 'level2 flow'
    if cls: s = s[:m.start()] + m.group(0).replace('level2', cls, 1) + s[m.end():]
html.write_text(s, encoding='utf-8')
out = here / (md.stem + '.pdf')
subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
                f'--print-to-pdf={out}', f'file://{html}'], check=True, stderr=subprocess.DEVNULL)
print('完成：', out)
