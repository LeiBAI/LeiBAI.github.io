#!/usr/bin/env python3
"""Rebuild the file:// preview without installing Jekyll or starting a server."""
import json
from pathlib import Path

tools = Path(__file__).resolve().parent
root = tools.parent
posts = {}
for folder in ("blog", "_posts"):
    for path in sorted((root / folder).glob("????-??-??-*.md")):
        posts[path.name] = path.read_text(encoding="utf-8-sig")
(tools / "posts.local.js").write_text(
    "window.localPosts = " + json.dumps(posts) + ";\n", encoding="utf-8"
)
print(f"本地预览已更新，共 {len(posts)} 篇。请刷新浏览器里的 Blog 页面。")
