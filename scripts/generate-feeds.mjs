import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = 'https://blog.weizhihub.cn';
const SITE_TITLE = 'LaoWangOPC Blog';
const SITE_DESC =
  'Personal technical blog by LaoWangOPC covering Alibaba Cloud ECS, frontend engineering, Java, computer networking, and growth notes.';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function parseFrontmatter(raw, fallbackSlug) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return {
      slug: fallbackSlug,
      title: fallbackSlug,
      date: new Date().toISOString(),
      categories: [],
      tags: [],
      body: raw,
    };
  }

  const header = match[1];
  const body = match[2];
  const meta = {
    slug: fallbackSlug,
    title: fallbackSlug,
    date: new Date().toISOString(),
    categories: [],
    tags: [],
    body,
  };

  let currentList = null;
  for (const line of header.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('- ') && currentList) {
      meta[currentList].push(trimmed.slice(2).trim().replace(/^["']|["']$/g, ''));
      continue;
    }
    const kv = trimmed.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const val = kv[2].trim().replace(/^["']|["']$/g, '');
    if (key === 'categories' || key === 'tags') {
      currentList = key;
      if (val && val !== '[]') {
        meta[key].push(val.replace(/^\[|\]$/g, ''));
      }
    } else {
      currentList = null;
      if (key === 'title' || key === 'date' || key === 'updated' || key === 'slug') {
        meta[key] = val;
      }
    }
  }
  return meta;
}

function toExcerpt(body) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`~_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
}

function main() {
  if (!fs.existsSync(POSTS_DIR)) {
    throw new Error(`Posts directory not found: ${POSTS_DIR}`);
  }
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const posts = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
      const fallbackSlug = file.replace(/\.md$/, '');
      const parsed = parseFrontmatter(raw, fallbackSlug);
      const parsedDate = new Date(parsed.date);
      const isoDate = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();
      return {
        ...parsed,
        isoDate,
        rfc822Date: new Date(isoDate).toUTCString(),
        excerpt: toExcerpt(parsed.body),
      };
    })
    .sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime());

  const latestBuildDate = posts[0]?.rfc822Date || new Date().toUTCString();

  // 1. RSS 2.0 feed
  const rssItems = posts
    .map((post) => {
      const url = `${SITE_URL}/post/${encodeURIComponent(post.slug)}`;
      const categoriesXml = [...post.categories, ...post.tags]
        .slice(0, 6)
        .map((c) => `      <category>${escapeXml(c)}</category>`)
        .join('\n');
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${post.rfc822Date}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
${categoriesXml ? `${categoriesXml}\n` : ''}    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}/</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(SITE_DESC)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${latestBuildDate}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;

  // 2. Sitemap XML
  const staticRoutes = ['/', '/archives', '/categories', '/tags', '/about', '/studio'];
  const sitemapUrls = [
    ...staticRoutes.map((route) => ({
      loc: `${SITE_URL}${route}`,
      lastmod: posts[0]?.isoDate.slice(0, 10) || new Date().toISOString().slice(0, 10),
      priority: route === '/' ? '1.0' : '0.7',
    })),
    ...posts.map((post) => ({
      loc: `${SITE_URL}/post/${encodeURIComponent(post.slug)}`,
      lastmod: post.isoDate.slice(0, 10),
      priority: '0.8',
    })),
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  // 3. robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

  fs.writeFileSync(path.join(PUBLIC_DIR, 'rss.xml'), rssXml, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`Generated rss.xml, sitemap.xml, and robots.txt for ${posts.length} posts.`);
}

main();
