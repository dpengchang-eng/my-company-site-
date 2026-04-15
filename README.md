# my-company-site-

星河科技的官方静态网站，包含首页和「公司日记」专栏。

- 纯静态：仅 HTML / CSS / JS，无构建工具
- 日记内容以 Markdown 文件形式存放在仓库中，通过浏览器端 [marked.js](https://marked.js.org/)（CDN 引入）渲染
- 可直接托管于 GitHub Pages 或任何静态服务器

## 目录结构

```
.
├── index.html              # 公司首页
├── diary.html              # 日记列表页
├── css/style.css
├── js/diary.js
└── diary/
    ├── index.json          # 日记清单（标题 / 日期 / 文件名 / 摘要）
    └── *.md                # 每篇日记的正文
```

## 本地预览

由于页面使用 `fetch` 读取 `diary/` 下的文件，需要通过 HTTP 服务启动（直接双击 `index.html` 会被浏览器的同源策略拦截）。

```bash
# Python 3
python3 -m http.server 8000

# 或 Node.js
npx serve .
```

然后访问 <http://localhost:8000/>。

## 新增一篇日记

1. 在 `diary/` 下新建一个 Markdown 文件，建议命名为 `YYYY-MM-DD-slug.md`。
2. 编辑 `diary/index.json`，在数组中追加一项：

   ```json
   {
     "title": "你的标题",
     "date": "2026-05-01",
     "file": "2026-05-01-your-slug.md",
     "summary": "一句话摘要（当前列表页未展示，可选）"
   }
   ```

3. 保存后刷新 `diary.html` 即可看到新日记（按日期倒序排列）。

## License

© 星河科技
