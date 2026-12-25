const form = document.querySelector("form");
const frame = document.querySelector("iframe");
const byId = id => document.getElementById(id);
const fields = ["title", "date", "slug", "lang", "tags", "description", "body"];
const draftKey = "leibai.local-draft.v1";
const statusText = message => byId("status").textContent = message;
const values = () => Object.fromEntries(fields.map(id => [id, byId(id).value]));
const filename = data => data.date + (data.slug ? "-" + data.slug : "") + ".md";
const today = () => new Intl.DateTimeFormat("sv-SE", {timeZone: "Asia/Shanghai"}).format(new Date());
let dirty = false;
let timer;

function preview() {
  const data = values();
  const title = document.createElement("h1");
  title.textContent = data.title || "文章标题";
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = data.date + "    " + data.tags;
  // Keep the preview isolated. Never run embedded scripts or contact remote image hosts.
  const renderer = new marked.Renderer();
  const plain = text => {
    const span = document.createElement("span");
    span.textContent = text;
    return span.outerHTML;
  };
  renderer.html = token => plain(token.text);
  renderer.image = token => plain("〔图片 · " + (token.text || token.href) + "〕");
  const html = marked.parse(data.body, { renderer });
  frame.srcdoc = `<!doctype html><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
    <style>
      body{margin:0;padding:6px;overflow-wrap:anywhere;color:#303d49;font:17px/1.85 system-ui,sans-serif}
      h1,h2,h3{line-height:1.35}h1{font-size:1.9rem;margin:.6em 0 .4em}
      .meta{white-space:pre-wrap;color:#607080;font-size:.9rem;margin-bottom:2rem}
      a{pointer-events:none;color:#224b8d}pre,code{background:#f4f6f9;font-size:.95em}
      pre{overflow:auto;padding:1em}blockquote{border-left:3px solid #224b8d;margin:1em 0;padding-left:1em}
      table{display:block;overflow:auto;border-collapse:collapse}td,th{border:1px solid #e2e8ee;padding:.4em .75em}
    </style>
    ${title.outerHTML}${meta.outerHTML}<div class="prose">${html}</div>`;
}

function remember() {
  const data = values();
  try {
    localStorage.setItem(draftKey, JSON.stringify(data));
    statusText(data.slug ? "本机草稿 · " + filename(data) : "草稿已暂存到本机浏览器");
  } catch {
    statusText("浏览器无法暂存草稿，请及时保存文件。");
  }
}

function load(data) {
  for (const key of fields) byId(key).value = data[key] || "";
  byId("date").value ||= today();
  byId("lang").value ||= "zh-CN";
  dirty = Boolean(data.body || data.title);
  preview();
}

form.addEventListener("input", event => {
  if (event.target.type === "file") return;
  dirty = true;
  remember();
  clearTimeout(timer);
  timer = setTimeout(preview, 180);
});

function canReplace() {
  return !dirty || confirm("当前内容将被替换。如需保留，请先保存 Markdown。继续吗？");
}

byId("new").onclick = () => {
  if (!canReplace()) return;
  load({});
  try { localStorage.removeItem(draftKey); } catch {}
  statusText("新文章");
  byId("title").focus();
};

byId("open").onclick = () => byId("file").click();
byId("file").onchange = async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file || !canReplace()) return;
  try {
    // Accept only this editor's format so unfamiliar YAML fields aren't lost on save.
    const match = file.name.match(/^(\d{4}-\d{2}-\d{2})(?:-([a-z0-9]+(?:-[a-z0-9]+)*))?\.md$/);
    const text = (await file.text()).replace(/\r\n/g, "\n");
    const parts = text.match(/^---\ntitle: (.+)\nlang: (.+)\ntags: (.+)\ndescription:[ \t]*(.*)\n---\n([\s\S]*)$/);
    if (!match || !parts) throw new Error();
    const [, date, slug] = match;
    const [, title, lang, tags, description, body] = parts;
    const field = value => value.startsWith('"') ? JSON.parse(value) : value;
    load({ date, slug, title: field(title), lang: field(lang),
      tags: JSON.parse(tags).join(", "), description: description === "null" ? "" : field(description), body: body.trimEnd() });
    remember();
    dirty = false;
  } catch {
    statusText("请选择本工具保存的 Markdown 文件。其他格式请用文本编辑器打开。");
  }
};

form.onsubmit = async event => {
  event.preventDefault();
  const data = values();
  if (!data.title.trim() || !data.body.trim()) return statusText("请填写文章标题和正文。");
  const meta = { title: data.title.trim(), lang: data.lang,
    tags: data.tags.split(/[,，]/).map(tag => tag.trim()).filter(Boolean),
    description: data.description.trim() || null };
  const yaml = Object.entries(meta).map(([k, v]) => k + ": " + JSON.stringify(v)).join("\n");
  const blob = new Blob(["---\n", yaml, "\n---\n", data.body.trimEnd(), "\n"], {type: "text/markdown"});
  const name = filename(data);
  try {
    if (window.showSaveFilePicker) {
      const handle = await window.showSaveFilePicker({id: "blog", suggestedName: name});
      if (handle.name !== name) return statusText("请使用生成的文件名 " + name + "，否则博客无法正确识别文章。");
      const writer = await handle.createWritable();
      await writer.write(blob);
      await writer.close();
      statusText("已保存 " + name + "。请确认文件位于 blog/。");
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      statusText("请把下载的 " + name + " 放入 blog/。");
    }
    dirty = false;
  } catch (error) {
    if (error.name !== "AbortError") statusText("保存失败，请检查目录写入权限后重试。");
  }
};

let restored;
try { restored = JSON.parse(localStorage.getItem(draftKey)); } catch {}
load(restored || {});
if (restored) statusText("已恢复上次编辑的内容");
