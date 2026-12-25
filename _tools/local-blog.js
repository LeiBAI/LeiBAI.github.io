(() => {
  const panel = document.getElementById("preview");
  const landing = panel.cloneNode(true);
  const files = document.getElementById("files");
  const posts = new Map();
  const sync = document.getElementById("sync");
  const live = location.hostname === "127.0.0.1";

  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function add(name, source) {
    const text = source.replace(/\r\n/g, "\n");
    const front = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
    const meta = {};
    // The editor emits one JSON-compatible YAML value per line.
    for (const line of (front?.[1] || "").split("\n")) {
      const pair = line.match(/^(title|tags|lang|description|published):\s*(.*)$/);
      if (!pair) continue;
      try { meta[pair[1]] = JSON.parse(pair[2]); }
      catch { meta[pair[1]] = pair[2].replace(/^'|'$/g, ""); }
    }
    const date = name.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || "";
    let body = text.slice(front?.[0].length || 0).trim();
    if (/^false$/i.test(meta.published)) return;
    const heading = !meta.title && body.match(/^#{1,3}[ \t]+([^\n]+)(?:\n|$)/);
    if (heading) body = body.slice(heading[0].length).trimStart();
    posts.set(name, { name, date, body, title: meta.title || heading?.[1] || name, lang: meta.lang || "zh-CN",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      summary: meta.description || body.split(/\n/)[0].slice(0, 180) });
  }

  function metadata(post) {
    const meta = element("div", null, "meta");
    meta.append(element("time", post.date));
    for (const tag of post.tags) meta.append(element("span", "#" + tag));
    return meta;
  }

  function link(post) {
    const a = element("a", post.title);
    a.href = "#post=" + encodeURIComponent(post.name);
    return a;
  }

  // Render Markdown with local site images only. Never inject raw author HTML.
  function markdown(body) {
    const renderer = new marked.Renderer();
    renderer.html = token => element("span", token.text).outerHTML;
    renderer.image = token => {
      if (!/^\/img\/[\w./-]+$/.test(token.href) || token.href.includes("..")) {
        return element("span", token.text || token.href).outerHTML;
      }
      const img = element("img");
      img.src = ".." + token.href;
      img.alt = token.text;
      return img.outerHTML;
    };
    renderer.link = token => {
      const a = element("a", token.text);
      if (/^(https?:\/\/|mailto:)/i.test(token.href)) a.href = token.href;
      return a.outerHTML;
    };
    const prose = element("div", null, "prose");
    prose.innerHTML = marked.parse(body, { renderer });
    return prose;
  }

  function render() {
    const ordered = [...posts.values()].sort((a, b) => b.name.localeCompare(a.name));
    const current = posts.get(new URLSearchParams(location.hash.slice(1)).get("post"));
    document.title = (current?.title || "Blog") + " | Lei Bai";
    if (!current) {
      panel.replaceChildren(...landing.cloneNode(true).childNodes);
      const list = panel.querySelector(".posts");
      if (!ordered.length) panel.append(element("p", "暂无文章。", "empty"));
      for (const post of ordered) {
        const item = element("li");
        item.lang = post.lang;
        const heading = element("h2");
        heading.append(link(post));
        item.append(metadata(post), heading, element("p", post.summary));
        list.append(item);
      }
      return;
    }
    const article = element("article");
    article.lang = current.lang;
    const back = element("a", "← All posts");
    back.href = "#all";
    article.append(back, element("h1", current.title), metadata(current), markdown(current.body));
    const related = element("nav", null, "siblings");
    const index = ordered.indexOf(current);
    for (const offset of [1, -1]) {
      if (!ordered[index + offset]) continue;
      const a = link(ordered[index + offset]);
      a.rel = offset === 1 ? "prev" : "next";
      a.textContent = offset === 1 ? "← " + a.textContent : a.textContent + " →";
      related.append(a);
    }
    panel.replaceChildren(article, related);
  }

  document.getElementById("choose").onclick = () => files.click();
  files.onchange = async () => {
    if (!files.files.length) return;
    posts.clear();
    for (const file of files.files) add(file.name, await file.text());
    files.value = "";
    location.hash = "all";
    render();
  };
  window.addEventListener("hashchange", () => {
    render();
    if (location.hash !== "#page-top") panel.scrollIntoView();
  });
  // The local launcher exposes only this read-only, conditional feed.
  // Browsers opened via file:// require an explicit file selection.
  if (live) {
    document.getElementById("choose").hidden = true;
    document.getElementById("hint").hidden = true;
    let etag;
    let pending = false;
    async function update() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const response = await fetch("/blog/posts.json", {
          cache: "no-store", headers: etag ? { "If-None-Match": etag } : {}
        });
        if (response.status !== 304) {
          if (!response.ok) throw new Error();
          const articles = await response.json();
          posts.clear();
          for (const [name, source] of Object.entries(articles)) add(name, source);
          render();
          etag = response.headers.get("ETag");
        }
        document.getElementById("hint").hidden = true;
        sync.textContent = "本地预览 · 自动同步中";
      } catch {
        sync.textContent = "同步失败，请检查预览服务和 Markdown 编码。";
        document.getElementById("hint").hidden = false;
      } finally {
        pending = false;
      }
    }
    update();
    document.addEventListener("visibilitychange", update);
    setInterval(update, 1500);
  } else {
    render();
  }
})();
