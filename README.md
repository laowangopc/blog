# LaoWangOPC Blog (Recovered Source & Modern Frontend)

本仓库已将原 **Hexo 4.2.0 + NexT 7.7.1** 编译产物反推还原为可编辑源码，并使用现代前端技术栈完成重构。

## 项目结构

- `content/posts/*.md`：从旧站 41 篇编译 HTML 中逆向还原的全部 Markdown 原文（含标准 YAML Frontmatter、代码块、表格及修复后的图片路径）
- `public/images/`：保留的全部静态图片资源（文章配图、头像、赞赏码）
- `src/`：React 19 + TypeScript + Vite + Tailwind CSS v4 前端源码
- `scripts/recover-posts.mjs`：HTML → Markdown 源码反推脚本
- `scripts/import-notes.mjs`：语雀 / 幕布 / 有道云笔记本地批量迁移脚本（支持 OPML/HTML/MD 转换与防盗链图片自动转存）

## 常用命令

```bash
npm run dev          # 启动开发服务器（端口 3000）
npm run build        # TypeScript 类型检查并构建生产产物
npm run lint         # 类型检查并运行核心逻辑单元测试
npm run test         # 运行博客解析、搜索、笔记导入与路由单元测试
npm run import-notes -- --source ./my-notes --category "技术笔记"  # 批量迁移本地导出笔记并更新 RSS/Sitemap
```
