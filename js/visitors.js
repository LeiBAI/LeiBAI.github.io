// Never submit a filesystem path or count a local preview as a visit.
(() => {
  const endpoint = "https://bsz.iirose.cn/api";
  const key = "leibai.bsz-id";
  const output = document.querySelector("[data-visits]");
  const live = location.hostname === "leibai.site" && /^https?:$/.test(location.protocol);
  const optedOut = navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  const page = live ? location.origin + location.pathname.replace(/\/index\.html$/, "/")
    : "http://leibai.site/";
  const format = new Intl.NumberFormat("en").format;
  const count = (n, label) => format(n) + " " + label + (n === 1 ? "" : "s");

  async function request(method) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const headers = { "x-bsz-referer": page };
      if (method === "POST") {
        const id = localStorage.getItem(key);
        if (id) headers.Authorization = "Bearer " + id;
      }
      const response = await fetch(endpoint, {
        method, headers, signal: controller.signal, credentials: "omit",
        referrerPolicy: "no-referrer", cache: "no-store", redirect: "error"
      });
      if (!response.ok) throw new Error("Visitor service unavailable");
      const { success, data } = await response.json();
      const fields = ["site_uv", "site_pv", "page_pv"];
      if (!success || !fields.every(k => Number.isSafeInteger(data?.[k]) && data[k] >= 0)) {
        throw new Error("Invalid visitor counts");
      }
      const id = response.headers.get("Set-Bsz-Identity");
      if (method === "POST" && id) localStorage.setItem(key, id);
      return { visitors: data.site_uv, views: data.site_pv, pageViews: data.page_pv };
    } finally {
      clearTimeout(timeout);
    }
  }

  window.siteStats = Object.freeze({
    read: () => optedOut ? Promise.resolve(null) : request("GET")
  });

  async function display() {
    if (optedOut) {
      output.textContent = "Visitor statistics disabled";
      return;
    }
    const icon = document.createElement("i");
    icon.className = "fas fa-chart-bar fa-fw";
    icon.setAttribute("aria-hidden", "true");
    const numbers = document.createElement("span");
    numbers.textContent = "Visitors — · Views —";
    output.replaceChildren(icon, numbers);
    const note = document.createElement("small");
    if (!live) {
      note.textContent = "Live site · Preview not counted";
      output.append(note);
    }
    try {
      const { visitors, views, pageViews } = await request(live ? "POST" : "GET");
      numbers.textContent = count(visitors, "visitor") + " · " + count(views, "view");
      output.title = "Estimated visitors and total page views on leibai.site · Busuanzi";
      const reads = document.querySelector("[data-reads]");
      if (live && reads) {
        reads.textContent = count(pageViews, "view");
        reads.hidden = false;
      }
    } catch {
      note.textContent = live ? "Statistics unavailable" : "Offline · Preview not counted";
      output.append(note);
    }
  }

  if (!output) return;
  if (document.prerendering) {
    document.addEventListener("prerenderingchange", display, { once: true });
  } else {
    display();
  }
})();
