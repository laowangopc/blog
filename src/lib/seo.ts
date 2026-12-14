import type { BlogPost } from './blog';

export interface SeoRoutePayload {
  section: string;
  post?: BlogPost;
  category?: string;
  tag?: string;
}

const SITE_NAME = 'LaoWangOPC Blog';
const CANONICAL_ORIGIN = 'https://blog.weizhihub.cn';
const DEFAULT_DESC =
  'Personal technical blog by LaoWangOPC covering Alibaba Cloud ECS, frontend engineering, Java, computer networking, and growth notes.';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(data: Record<string, unknown>) {
  let script = document.head.querySelector('script#dynamic-seo-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.setAttribute('id', 'dynamic-seo-jsonld');
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function applySeoMetadata({ section, post, category, tag }: SeoRoutePayload) {
  const origin = CANONICAL_ORIGIN;
  const canonicalUrl = `${origin}${window.location.pathname}`;

  let title = SITE_NAME;
  let description = DEFAULT_DESC;
  let ogType = 'website';

  if (section === 'post' && post) {
    title = `${post.title} · ${SITE_NAME}`;
    description = post.excerpt || DEFAULT_DESC;
    ogType = 'article';
  } else if (section === 'archives') {
    title = `归档 · ${SITE_NAME}`;
    description = '按时间轴归档的全部技术文章与学习笔记。';
  } else if (section === 'categories') {
    title = category ? `${category} 专栏 · ${SITE_NAME}` : `专栏分类 · ${SITE_NAME}`;
    description = '涵盖阿里云 ECS、前端工程、Java、计算机网络与市场营销等主题专栏。';
  } else if (section === 'tags') {
    title = tag ? `${tag} 标签 · ${SITE_NAME}` : `标签索引 · ${SITE_NAME}`;
    description = '按主题关键词快速检索全部技术博客文章。';
  } else if (section === 'studio') {
    title = `在线创作台与书签 · ${SITE_NAME}`;
    description = '云端 Markdown 写作、文章管理与跨设备阅读书签同步中心。';
  } else if (section === 'about') {
    title = `关于 · ${SITE_NAME}`;
    description = '关于 LaoWangOPC 个人技术博客的源码恢复说明、架构演进与联系方式。';
  }

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertCanonical(canonicalUrl);

  if (section === 'post' && post) {
    upsertJsonLd({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description,
      datePublished: post.date,
      dateModified: post.updated || post.date,
      author: {
        '@type': 'Person',
        name: 'LaoWangOPC',
      },
      publisher: {
        '@type': 'Person',
        name: 'LaoWangOPC',
      },
      mainEntityOfPage: canonicalUrl,
      keywords: [...post.categories, ...post.tags].join(', '),
      wordCount: post.wordCount,
    });
  } else {
    upsertJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: SITE_NAME,
      description,
      url: origin,
      inLanguage: 'zh-CN',
      author: {
        '@type': 'Person',
        name: 'LaoWangOPC',
      },
    });
  }
}
