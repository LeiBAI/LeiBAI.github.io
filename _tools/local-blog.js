// file:// cannot enumerate a directory. Read the optional local snapshot and
// let the author preview freshly saved Markdown files without running Jekyll.
(() => {
  const panel = document.getElementById("preview");
  const landing = panel.cloneNode(true);
  const files = document.getElementById("files");
  const posts = new Map();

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
      const pair = line.match(/^(title|tags|lang|description):\s*(.*)$/);
      if (!pair) continue;
      try { meta[pair[1]] = JSON.parse(pair[2]); }
      catch { meta[pair[1]] = pair[2].replace(/^'|'$/g, ""); }
    }
    const date = name.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || "";
    const body = text.slice(front?.[0].length || 0).trim();
    posts.set(name, { name, date, body, title: meta.title || name, lang: meta.lang || "zh-CN",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      summary: meta.description || body.split(/\n\s*\n/)[0].slice(0, 180) });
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
      if (!ordered.length) panel.append(element("p", "选择 Markdown 文件，即可在这里预览文章。", "empty"));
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
    for (const file of files.files) add(file.name, await file.text());
    files.value = "";
    location.hash = "all";
    render();
  };
  window.addEventListener("hashchange", () => {
    render();
    if (location.hash !== "#page-top") panel.scrollIntoView();
  });
  const snapshot = document.createElement("script");
  snapshot.src = "../_tools/posts.local.js";
  snapshot.onload = () => {
    for (const [name, source] of Object.entries(window.localPosts)) add(name, source);
    render();
  };
  snapshot.onerror = render;
  document.head.append(snapshot);
})();
