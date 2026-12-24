# Lei Bai 的个人主页

GitHub Pages 从 master 分支根目录构建网站。首页为静态 HTML，博客由 Jekyll 生成。博客入口是 `/blog/`。

## 双击首页预览

直接打开 `index.html`，点击导航里的 Blog 即可阅读本地文章，不需要启动服务器。文章列表下方有「写博客」和「选择 Markdown 预览」两个入口。选择的文件只在当前页面加载，不会自动发布。

新增、修改或删除文章后，双击 [_tools/refresh.command](_tools/refresh.command) 并刷新博客页。它用 Python 3 读取 `blog/` 和 `_posts/` 中的 `YYYY-MM-DD-短名.md`，生成不会加入 Git 的本地预览文件。同名文章优先使用 `_posts/` 版本。只需临时预览时也可直接用「选择 Markdown 预览」。

`blog/` 中的测试 Markdown 仅供本地预览。GitHub Pages 使用 `blog/archive.html` 生成正式列表，只发布 `_posts/` 中的文章。正式构建会排除本地预览页、离线索引和写作工具。

## 写一篇博客

1. 在 Finder 里双击 [本地写作页](_tools/write.html)，推荐用 Chrome 打开。填写标题、日期、网址短名和正文。短名可用小写英文、数字及短横线，例如 `weather-models`。
2. 点击「保存 Markdown」，选择仓库的 `_posts/` 文件夹，保留生成的文件名。如果浏览器直接下载文件，把它移到 `_posts/`。同一天的文章请用不同短名。
3. 如需插图，把图片放在 `img/blog/`，正文写 `![图片说明](/img/blog/example.webp)`。本地编辑器只提供近似预览，站点根路径的图片和 Jekyll 语法以实际构建为准。
4. 把文章和新图片一起提交并推送到 master。检查 GitHub 的 Pages 构建结果。列表按日期倒序自动更新，文章地址形如 `/blog/2025/07/23/weather-models/`。改日期或短名会改变地址。

工具只在当前浏览器暂存最近一篇，清理浏览器数据可能丢失。用「打开文章」可继续编辑本工具生成的文件。请把未公开的草稿保存在仓库外或忽略的 `_drafts/` 中。提交到公开仓库的内容即使没有被网站列出也能被读取。

也可以直接用文本编辑器在 `_posts/` 下新建 `YYYY-MM-DD-短名.md`，文件示例如下。

```markdown
---
title: "我的研究笔记"
lang: "zh-CN"
tags: ["AI", "研究笔记"]
description: null
---
这里是文章开头。未填写摘要时，列表使用正文开头。

## 第一个小标题

这里写正文。
```

英文文章把 `lang` 改成 `"en"`。请只发布自己信任的 Markdown 和 HTML。编辑器使用本地 Marked，发布时由 Jekyll 的 kramdown 渲染。如已安装 Jekyll，在根目录运行 `jekyll serve`，访问 `http://127.0.0.1:4000/blog/`。

## 访客统计

[js/visitors.js](js/visitors.js) 在 leibai.site 的首页、博客和文章页自动记录每次页面加载。站内锚点跳转不重复计数。统计显示在个人资料下方。本地预览只向统计服务发送 GET 查询，使用固定的公开主页地址，不提交本机路径或增加浏览量。统计服务无法访问时显示占位符。启用 DNT 或 GPC 的浏览器不发送统计请求。

统计使用[不蒜子公共服务](https://busuanzi.9420.ltd/)，由外部服务持久化。服务能看到访问者 IP、浏览器请求信息、域名和路径。请求不带查询参数、页面锚点或 Cookie。浏览器在 localStorage 保存服务返回的访客标识，用于后续访问去重。访客数是估算值，更换设备或浏览器、清除存储或切换 HTTP 与 HTTPS 都可能重复计算。公开计数不适合作为精确审计数据。

在浏览器控制台可运行 `await window.siteStats.read()` 只读查询。返回的 `visitors` 为全站累计访客数，`views` 为全站累计浏览量，`pageViews` 为当前页面浏览量（本地预览统一查询正式站点首页）。禁用统计时返回 null，服务出错时 Promise 会被拒绝。

也可以直接查询，GET 不增加计数。

```sh
curl --compressed -fsS 'https://bsz.iirose.cn/api' -H 'x-bsz-referer: http://leibai.site/'
```

对应字段为 `data.site_uv`、`data.site_pv` 和 `data.page_pv`。切换到自建的兼容服务时，修改脚本顶部的 endpoint 即可，历史数据由原服务管理。
