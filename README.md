# LaoWangOPC Blog

> *Fighting for myself!* —— 基于 **React 19 + TypeScript + Vite + Tailwind CSS v4** 重构的赛博朋克风格个人博客与知识库。

- **在线访问**：[https://blog.weizhihub.cn](https://blog.weizhihub.cn)
- **GitHub 仓库**：[https://github.com/laowangopc/blog](https://github.com/laowangopc/blog)
- **RSS 订阅**：[https://blog.weizhihub.cn/rss.xml](https://blog.weizhihub.cn/rss.xml)

本项目将原 **Hexo 4.2.0 + NexT 7.7.1** 博客源码及多批历史 Markdown 笔记统一迁移重构，目前已收录 **93 篇文章**、覆盖前端开发、云服务器 ECS、商业与管理、职场与成长、产品与运营、金融与投资、生活与杂谈等 **13 个专栏**，累计超过 **27 万字**。

---

## 界面预览

### 首页 · Hero 与全站概览
深色赛博朋克科技风格，融合 3D 线框粒子背景（支持一键开启「静谧模式」与切换「银翼白昼」主题）、全站数据统计卡片、专栏即时筛选与 `⌘K` 全局命令搜索面板。

![首页预览](docs/screenshots/home.png)

### 文章详情 · 沉浸式阅读体验
内置阅读字号调节、链接一键复制、Markdown 源码查看与 `.md` 下载；支持代码高亮与一键复制、吸顶式文章目录（TOC）及实时阅读进度追踪。

![文章详情预览](docs/screenshots/post.png)

### 归档与洞察 · 年度热力图与时间轴
提供按年份切换的创作热力图、各专栏字数分布统计，以及按年月分组的文章时间轴。

![归档页预览](docs/screenshots/archive.png)

---

## 核心特性

- **赛博美学与交互体验**：Three.js 3D 动态背景、深浅双主题切换、静谧模式、`⌘K` 全局命令搜索与随机漫游阅读。
- **全链路 Markdown 内容体系**：支持 GFM 表格、代码语法高亮、自动标题锚点、目录生成（TOC）、字数与阅读时长估算。
- **内置批量笔记迁移工具**：支持从本地文件夹批量导入 Markdown / 幕布 OPML / 语雀与有道云 HTML 笔记，自动按目录归类、生成规范 Frontmatter 与安全 Slug、转存防盗链图片，并同步刷新 RSS / Sitemap。
- **SEO 与 PWA 就绪**：自动生成 `rss.xml`、`sitemap.xml`、`robots.txt`，集成 `vite-plugin-pwa` 支持离线缓存与桌面安装。
- **零配置自动化部署**：内置 `vercel.json`，推送至 `master` 分支即可触发 Vercel 自动构建与发布。

---

## 技术栈

| 类别 | 技术选型 |
| :--- | :--- |
| 前端框架 | React 19 + TypeScript 5 |
| 构建工具 | Vite 8 + `vite-plugin-pwa` |
| 样式方案 | Tailwind CSS v4 + `@fontsource` |
| 3D 与图标 | Three.js + Lucide React |
| Markdown 渲染 | `react-markdown` + `remark-gfm` + `rehype-highlight` + `rehype-slug` |
| 数据与部署 | 静态 Markdown + Firebase（可选云端草稿/扩展）+ Vercel |

---

## 项目结构

```text
blog/
├── content/posts/          # 全部 Markdown 文章源码（含标准 YAML Frontmatter）
├── docs/screenshots/       # README 展示截图
├── public/                 # 静态资源、图片及自动生成的 rss.xml / sitemap.xml / robots.txt
├── scripts/
│   ├── import-notes.mjs    # 本地笔记批量迁移脚本（MD / OPML / HTML）
│   ├── generate-feeds.mjs  # RSS / Sitemap / Robots 生成脚本
│   ├── recover-posts.mjs   # 旧版 Hexo HTML → Markdown 反推还原脚本
│   └── generate-pwa-assets.mjs
├── src/                    # React + TypeScript 前端源码与单元测试
├── vercel.json             # Vercel 路由重写与部署配置
└── vite.config.ts          # Vite 与 PWA 构建配置
```

---

## 快速开始

### 1. 克隆并安装依赖

```bash
git clone https://github.com/laowangopc/blog.git
cd blog
npm install
```

### 2. 常用命令

```bash
npm run dev          # 启动本地开发服务器（http://localhost:3000）
npm run test         # 运行文章解析、搜索、笔记导入与链接校验单元测试
npm run lint         # TypeScript 类型检查 + 单元测试
npm run build        # 类型检查并构建生产产物（dist/）
npm run start        # 本地预览生产构建产物
npm run feeds        # 重新生成 public/rss.xml、sitemap.xml 与 robots.txt
```

### 3. 批量导入本地笔记

将整理好的本地笔记目录（支持按子文件夹自动映射专栏名）传入迁移脚本：

```bash
npm run import-notes -- --source ./my-notes --category "技术笔记"
```

> Windows PowerShell 下若 `--` 参数被截断，可直接运行：
> ```powershell
> npx tsx scripts/import-notes.mjs --source ./my-notes --category "技术笔记"
> ```

---

## 部署说明

项目已配置 [vercel.json](vercel.json)，在 Vercel 中导入 `laowangopc/blog` 仓库并绑定自定义域名 `blog.weizhihub.cn` 后，每次向 `master` 分支执行 `git push` 都会自动触发重新构建与线上部署。
