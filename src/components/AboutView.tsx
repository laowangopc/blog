import { ArrowUpRight, Code2, Download, Globe, Mail, PenSquare, Rss } from 'lucide-react';
import cyberCockpitImg from '../assets/images/cyber_dev_cockpit_1797183699611.jpg';
import { useBlog } from '../lib/blogStore';
import { SITE_PROFILE } from '../lib/posts';
import { PWAInstallButton } from './PWAInstallButton';
import { SpotlightCard } from './SpotlightCard';

interface AboutViewProps {
  onNavigate?: (path: string) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  const { posts, categories, tags, totalWordCount } = useBlog();

  const handleExportAllJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      sourceFormat: 'Recovered & Cloud Markdown posts',
      totalPosts: posts.length,
      posts: posts.map((p) => ({
        slug: p.slug,
        title: p.title,
        date: p.date,
        categories: p.categories,
        tags: p.tags,
        source: p.source || 'static',
        markdown: p.rawMarkdown,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'LaoWangOPC-markdown-posts.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-14">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={SITE_PROFILE.avatar}
                alt={SITE_PROFILE.brand}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-lg border border-[#007C91]/50 object-cover dark:border-[#00F0FF]/55"
              />
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-wide text-slate-950 dark:text-slate-50">
                  {SITE_PROFILE.brand}
                </h1>
                <p className="font-mono text-sm text-[#007C91] dark:text-[#00F0FF]">
                  {SITE_PROFILE.subtitle}
                </p>
              </div>
            </div>

            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
              CS&apos;fun — 专注于计算机技术、云服务器架构、前端工程与产品增长记录。这里保存着自 2020 年起整理的 {posts.length} 篇技术笔记与云端新文章。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <a
              href={SITE_PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-4 font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Code2 className="h-4 w-4" />
              <span>GitHub</span>
            </a>
            <a
              href={SITE_PROFILE.email}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-4 font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Mail className="h-4 w-4" />
              <span>E-Mail</span>
            </a>
            <a
              href={SITE_PROFILE.weibo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-4 font-medium text-slate-700 transition-colors hover:border-[#C91865]/60 hover:text-[#C91865] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#FF2A85]/65 dark:hover:text-[#FF2A85]"
            >
              <Globe className="h-4 w-4" />
              <span>Weibo</span>
            </a>
            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-4 font-medium text-slate-700 transition-colors hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <Rss className="h-4 w-4" />
              <span>RSS 订阅</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="cyber-chamfer-lg h-full min-h-[240px] bg-gradient-to-br from-[#007C91]/60 via-slate-300 to-[#C91865]/45 p-[1px] dark:from-[#00F0FF]/65 dark:via-[#1B2742] dark:to-[#FF2A85]/55">
            <div className="cyber-media-frame cyber-chamfer-lg relative h-full w-full overflow-hidden bg-[#070B14]">
              <img
                src={cyberCockpitImg}
                alt="赛博朋克雨夜高空开发者工作台"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Upgrade & Source Export */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
              全栈升级与源码说明
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              原站点从 Hexo 4.2.0 静态编译产物完整还原为 {posts.length} 篇标准 Markdown 源文件（覆盖 {categories.length} 个专栏、{tags.length} 个标签），并已全面升级为 React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Three.js 3D 渲染 + Firebase 云端数据库 + 离线 PWA 架构，支持在线发文、实时评论点赞、跨设备书签与 RSS 订阅。
            </p>
            <p className="font-mono text-xs tabular-nums text-[#007C91] dark:text-[#00F0FF]">
              本地源码：content/posts/*.md · 云端同步已启用 · {(totalWordCount / 1000).toFixed(1)}k 字
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportAllJson}
              className="cyber-chamfer inline-flex h-10 items-center gap-2 bg-[#090D16] px-5 text-xs font-semibold text-white transition-all hover:bg-[#007C91] whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出全部 {posts.length} 篇源码 (.json)</span>
            </button>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/studio')}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-4 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
              >
                <PenSquare className="h-3.5 w-3.5" />
                <span>进入在线创作台</span>
              </button>
            )}
          </div>
        </SpotlightCard>

        <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-slate-50">
              订阅、离线应用与导航
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              提供标准 RSS 2.0、Sitemap 站点地图、离线 PWA 桌面安装以及原博客常用导航。
            </p>
            <ul className="divide-y divide-slate-200/80 dark:divide-[#1B2742]">
              <li>
                <a
                  href="/rss.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-3 text-sm font-medium text-slate-800 transition-colors hover:text-[#007C91] dark:text-slate-200 dark:hover:text-[#00F0FF]"
                >
                  <span>RSS 2.0 订阅源 (/rss.xml)</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#00F0FF]" />
                </a>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-3 text-sm font-medium text-slate-800 transition-colors hover:text-[#007C91] dark:text-slate-200 dark:hover:text-[#00F0FF]"
                >
                  <span>搜索引擎站点地图 (/sitemap.xml)</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#00F0FF]" />
                </a>
              </li>
              {SITE_PROFILE.blogroll.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-3 text-sm font-medium text-slate-800 transition-colors hover:text-[#007C91] dark:text-slate-200 dark:hover:text-[#00F0FF]"
                  >
                    <span>{link.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#C91865] dark:group-hover:text-[#FF2A85]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <PWAInstallButton />
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {SITE_PROFILE.emailLabel}
            </p>
          </div>
        </SpotlightCard>
      </section>
    </div>
  );
}
