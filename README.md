# Lei Bai 的个人主页

网站通过 GitHub Pages 从 master 分支根目录构建。所有博客文章只维护在 blog/ 目录中。

## 写作与预览

1. 在 Finder 中双击 [_tools/refresh.command](_tools/refresh.command)。它用 Python 3 启动仅限本机的预览并打开博客。预览期间保留终端窗口，结束时按 Ctrl+C。
2. 在 blog/ 里新建或修改 Markdown，也可点击预览页的「写博客」。保存到 blog/，浏览器下载的文件需移到该目录。直接打开 [_tools/write.html](_tools/write.html) 也可以写作。
3. 预览页自动跟随文章增删改。双击 HTML 受浏览器本地目录权限限制，可点「选择 Markdown 预览」临时读取文件。自动同步请使用第一步的入口。
4. 把要公开的文章及图片提交并推送到 master。GitHub Pages 会自动构建 [博客列表](http://leibai.site/blog/) 和文章页。无需维护文章清单、运行缓存生成脚本或提交构建产物。

## 文件格式

在 blog/ 顶层使用小写 .md 文件，建议命名为 2026-12-23.md 或 2026-12-23-agi.md。同日写多篇时加短名以免覆盖。列表按文件名倒序，改名会改变链接。最简单的文章可以直接从一级标题开始。

    # 我的研究笔记

    这里是正文。

也可以添加以下元数据。写作页支持重新打开这种格式的文章，其他格式可用文本编辑器修改。

    ---
    title: "我的研究笔记"
    lang: "zh-CN"
    tags: ["AI", "研究笔记"]
    description: null
    ---
    这里是正文。

图片放在 img/blog/，在文章中使用 Markdown 图片语法 `![说明](/img/blog/example.webp)`。本地预览使用 Marked，正式页面由 Jekyll 和 kramdown 生成。两者的复杂语法渲染可能略有差异。只有本地预览显示写作工具。

## 发布与隐私

本地写作页会在当前浏览器来源暂存最近一篇，关闭预览前请保存到文件。未公开的草稿留在仓库外或 Git 忽略的 _drafts/ 中。公开仓库里的文件可以直接访问。文件名中的日期仅用于展示和排序，不会延迟发布。

GitHub Pages 构建时排除本地 blog/index.html 和 _tools/，由 blog/archive.html 生成 /blog/index.html。文章 2026-12-23.md 对应 /blog/2026-12-23.html。即使没有文章，博客首页也能正常访问。

## 访客统计

[js/visitors.js](js/visitors.js) 在 leibai.site 的首页、博客和文章页自动记录每次页面加载。站内锚点跳转不重复计数。统计显示在个人资料下方。本地预览只向统计服务发送 GET 查询，使用固定的公开主页地址，不提交本机路径或增加浏览量。统计服务无法访问时显示占位符。启用 DNT 或 GPC 的浏览器不发送统计请求。

统计使用[不蒜子公共服务](https://busuanzi.9420.ltd/)，由外部服务持久化。服务能看到访问者 IP、浏览器请求信息、域名和路径。请求不带查询参数、页面锚点或 Cookie。浏览器在 localStorage 保存服务返回的访客标识，用于后续访问去重。访客数是估算值，更换设备或浏览器、清除存储或切换 HTTP 与 HTTPS 都可能重复计算。公开计数不适合作为精确审计数据。

在浏览器控制台可运行 `await window.siteStats.read()` 只读查询。返回的 `visitors` 为全站累计访客数，`views` 为全站累计浏览量，`pageViews` 为当前页面浏览量（本地预览统一查询正式站点首页）。禁用统计时返回 null，服务出错时 Promise 会被拒绝。

也可以直接查询，GET 不增加计数。

```sh
curl --compressed -fsS 'https://bsz.iirose.cn/api' -H 'x-bsz-referer: http://leibai.site/'
```

对应字段为 `data.site_uv`、`data.site_pv` 和 `data.page_pv`。切换到自建的兼容服务时，修改脚本顶部的 endpoint 即可，历史数据由原服务管理。
