#!/usr/bin/env python3
"""把 site/ 打成单文件 HTML（CSS / JS / 图片全部内联）。

用法：
    python3 tools/build-single-file.py

产物：site/picked_ash-单文件.html
给手机直接打开用（微信/QQ 里预览、文件管理器点开都能跑），
和 site/index.html 的功能完全一致，只是没有外部请求。
"""
from pathlib import Path
import base64
import html
import mimetypes
import re

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
OUT = SITE / "picked_ash-单文件.html"

page = (SITE / "index.html").read_text(encoding="utf-8")
css = (SITE / "css" / "style.css").read_text(encoding="utf-8")
data_js = (SITE / "js" / "data.js").read_text(encoding="utf-8")
main_js = (SITE / "js" / "main.js").read_text(encoding="utf-8")

# 1) 外链样式 -> <style>
page, n = re.subn(
    r'<link rel="stylesheet" href="css/style\.css">',
    "<style>\n" + css + "\n</style>",
    page,
)
assert n == 1, "没找到样式表引用"

# 2) 外部脚本 -> 内联脚本（保持 data.js 在 main.js 之前）
scripts = (
    "<script>\n" + data_js + "\n</script>\n"
    "<script>\n" + main_js + "\n</script>"
)
page, n = re.subn(
    r'<script src="js/data\.js" defer></script>\s*<script src="js/main\.js" defer></script>',
    scripts,
    page,
)
assert n == 1, "没找到脚本引用"

# 3) 图片 -> data URI（包括 HTML 里的 src/href 和 JS 里的字符串）
for asset in sorted((SITE / "assets").iterdir()):
    if not asset.is_file():
        continue
    mime = mimetypes.guess_type(asset.name)[0] or "application/octet-stream"
    b64 = base64.b64encode(asset.read_bytes()).decode("ascii")
    page = page.replace(f"assets/{asset.name}", f"data:{mime};base64,{b64}")

left = re.findall(r'(?:src|href)="(?!data:|#|https?:|tel:|mailto:)([^"]+)"', page)
OUT.write_text(page, encoding="utf-8")
print(f"写出 {OUT.relative_to(ROOT)}，{OUT.stat().st_size/1024:.0f} KB")
print("剩余外部引用：", left or "无")
