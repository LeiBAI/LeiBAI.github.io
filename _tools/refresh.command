#!/usr/bin/env python3
"""Preview the working tree on loopback. No generated article cache or writes."""
import hashlib
import json
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
BLOG = ROOT / "blog"


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def send_head(self):
        if self.headers.get("Host") != "127.0.0.1:%d" % self.server.server_port:
            return self.send_error(403)
        if urlsplit(self.path).path == "/blog/posts.json":
            try:
                return self.articles()
            except (OSError, UnicodeError):
                return self.send_error(503, "Cannot read blog files")
        path = Path(self.translate_path(self.path)).resolve()
        if path.is_dir():
            path = (path / "index.html").resolve()
        if not path.is_file() or ROOT not in path.parents:
            return self.send_error(404)
        rel = path.relative_to(ROOT)
        if not (rel.parts[0] in {"css", "img", "js", "vendor"}
                or (path.parent == ROOT and path.suffix == ".html")
                or str(rel) in {"blog/index.html", "_tools/write.html", "_tools/write.css",
                                "_tools/write.js", "_tools/local-blog.js", "_tools/marked.umd.js"}):
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def articles(self):
        files = sorted(p for p in BLOG.glob("*.md") if not p.name.startswith((".", "_"))
                       and p.is_file() and not p.is_symlink())
        version = [(p.name, p.stat().st_mtime_ns, p.stat().st_size) for p in files]
        etag = '"' + hashlib.sha256(repr(version).encode()).hexdigest() + '"'
        if self.headers.get("If-None-Match") == etag:
            self.send_response(304)
            self.end_headers()
            return
        posts = {p.name: p.read_text(encoding="utf-8-sig") for p in files}
        data = json.dumps(posts, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("ETag", etag)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command == "GET":
            self.wfile.write(data)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), Preview) as server:
        url = "http://127.0.0.1:%d/blog/" % server.server_port
        print("博客预览", url, "\n保存到 blog/ 后页面会自动更新。按 Ctrl+C 停止。", flush=True)
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
