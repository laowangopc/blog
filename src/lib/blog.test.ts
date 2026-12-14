import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMarkdownWithFrontmatter,
  collectTaxonomy,
  createPostFromFields,
  extractToc,
  groupPostsByYearMonth,
  mergeStaticAndCloudPosts,
  normalizeLegacyPostSlug,
  parseMarkdownPost,
  searchPosts,
} from './blog';

const sampleMarkdown = `---
title: "ECS-实例部署实践"
slug: "ecs-demo"
date: "2020-03-03T10:00:00+08:00"
updated: "2020-03-03T12:00:00+08:00"
categories: ["云服务器 ECS"]
tags: ["ECS", "Linux"]
---

# 环境准备

先配置安全组和镜像。

\`\`\`bash
# 这个代码注释不应出现在目录中
echo "hello"
\`\`\`

## 连接实例

使用 SSH 登录服务器并检查运行状态。
`;

test('parseMarkdownPost extracts frontmatter, word count, and ignores headings inside code fences', () => {
  const post = parseMarkdownPost(sampleMarkdown, 'fallback');
  assert.equal(post.slug, 'ecs-demo');
  assert.equal(post.title, 'ECS-实例部署实践');
  assert.deepEqual(post.categories, ['云服务器 ECS']);
  assert.deepEqual(post.tags, ['ECS', 'Linux']);
  assert.ok(post.wordCount > 10);
  assert.equal(post.toc.length, 2);
  assert.equal(post.toc[0].text, '环境准备');
  assert.equal(post.toc[1].text, '连接实例');
});

test('extractToc deduplicates repeated heading ids cleanly', () => {
  const toc = extractToc('## 配置\n\n### 配置\n\n## 配置');
  assert.deepEqual(
    toc.map((item) => item.id),
    ['配置', '配置-1', '配置-2'],
  );
});

test('searchPosts ranks title matches higher than body-only matches', () => {
  const p1 = parseMarkdownPost(sampleMarkdown, 'ecs-demo');
  const p2 = parseMarkdownPost(
    `---\ntitle: "前端开发日记"\nslug: "fe-note"\ndate: "2020-03-02T10:00:00+08:00"\ncategories: ["前端"]\ntags: ["JS"]\n---\n\n本文简单提到了实例部署。`,
    'fe-note',
  );
  const results = searchPosts([p2, p1], '实例部署');
  assert.equal(results.length, 2);
  assert.equal(results[0].post.slug, 'ecs-demo');
});

test('collectTaxonomy and groupPostsByYearMonth organize posts accurately', () => {
  const p1 = parseMarkdownPost(sampleMarkdown, 'ecs-demo');
  const p2 = parseMarkdownPost(
    `---\ntitle: "旧笔记"\nslug: "old-note"\ndate: "2020-02-22T10:00:00+08:00"\ncategories: ["前端"]\ntags: ["ECS"]\n---\n\n内容测试`,
    'old-note',
  );
  const tags = collectTaxonomy([p1, p2], 'tags');
  assert.equal(tags[0].name, 'ECS');
  assert.equal(tags[0].count, 2);

  const groups = groupPostsByYearMonth([p2, p1]);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].key, '2020-03');
  assert.equal(groups[1].key, '2020-02');
});

test('normalizeLegacyPostSlug supports both new /post/:slug and legacy /archives/:slug.html URLs', () => {
  assert.equal(normalizeLegacyPostSlug('/post/2fd2f140'), '2fd2f140');
  assert.equal(normalizeLegacyPostSlug('/archives/2fd2f140.html'), '2fd2f140');
  assert.equal(
    normalizeLegacyPostSlug('/laowangopc.github.io/archives/1393f011.html'),
    '1393f011',
  );
  assert.equal(normalizeLegacyPostSlug('/categories/前端/'), null);
});

test('mergeStaticAndCloudPosts overrides matching slugs and sorts newest first', () => {
  const staticPost = parseMarkdownPost(sampleMarkdown, 'ecs-demo');
  const updatedCloud = createPostFromFields({
    slug: 'ecs-demo',
    title: 'ECS-实例部署实践（云端更新版）',
    date: '2026-12-10T10:00:00.000Z',
    updated: '2026-12-10T10:00:00.000Z',
    categories: ['云服务器 ECS'],
    tags: ['ECS', 'Cloud'],
    content: '# 更新说明\n\n新增自动化部署流程。',
    source: 'cloud',
    published: true,
  });
  const brandNewCloud = createPostFromFields({
    slug: 'cyber-3d-webgl',
    title: 'Three.js 赛博空间构建指南',
    date: '2026-12-13T10:00:00.000Z',
    updated: '2026-12-13T10:00:00.000Z',
    categories: ['前端'],
    tags: ['Three.js'],
    content: '## 场景搭建\n\n使用 RoomEnvironment 与 InstancedMesh。',
    source: 'cloud',
    published: true,
  });

  const merged = mergeStaticAndCloudPosts([staticPost], [updatedCloud, brandNewCloud]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].slug, 'cyber-3d-webgl');
  assert.equal(merged[1].title, 'ECS-实例部署实践（云端更新版）');
  assert.equal(merged[1].source, 'cloud');

  const md = buildMarkdownWithFrontmatter({
    title: brandNewCloud.title,
    slug: brandNewCloud.slug,
    date: brandNewCloud.date,
    updated: brandNewCloud.updated,
    categories: brandNewCloud.categories,
    tags: brandNewCloud.tags,
    content: brandNewCloud.content,
  });
  assert.ok(md.startsWith('---\ntitle:'));
  assert.ok(md.includes('Three.js 赛博空间构建指南'));
});

test('enhancement utilities handle related posts, highlights, cover directive, images, languages, and heatmap', async () => {
  const {
    buildActivityHeatmap,
    buildCategoryWordStats,
    detectCodeLanguageLabel,
    embedCoverInMarkdown,
    extractArticleImages,
    extractCoverFromMarkdown,
    getCategoryTheme,
    getRelatedPosts,
    splitHighlightSegments,
  } = await import('./enhancements');

  const p1 = parseMarkdownPost(sampleMarkdown, 'ecs-demo');
  const p2 = createPostFromFields({
    slug: 'ecs-network',
    title: 'ECS 安全组与网络排查',
    date: '2020-03-04T10:00:00+08:00',
    updated: '2020-03-04T10:00:00+08:00',
    categories: ['云服务器 ECS'],
    tags: ['ECS', 'Linux'],
    content: '![架构图](/images/a.png)\n\n正文内容\n\n![终端](/images/b.png)',
  });
  const p3 = createPostFromFields({
    slug: 'marketing-1',
    title: '增长笔记',
    date: '2020-03-05T10:00:00+08:00',
    updated: '2020-03-05T10:00:00+08:00',
    categories: ['营销'],
    tags: ['增长'],
    content: '营销转化漏斗复盘。',
  });

  const related = getRelatedPosts(p1, [p1, p3, p2], 2);
  assert.equal(related[0].slug, 'ecs-network');
  assert.equal(related.length, 2);

  const segments = splitHighlightSegments('深入理解 ECS 实例部署', 'ecs 部署');
  assert.deepEqual(
    segments.filter((s) => s.highlighted).map((s) => s.text),
    ['ECS', '部署'],
  );

  const embedded = embedCoverInMarkdown('# 标题\n正文', 'https://example.com/cover.jpg');
  const parsedCover = extractCoverFromMarkdown(embedded);
  assert.equal(parsedCover.coverImage, 'https://example.com/cover.jpg');
  assert.ok(parsedCover.body.startsWith('# 标题'));

  const blockedCover = extractCoverFromMarkdown('<!-- cover: javascript:alert(1) -->\n正文');
  assert.equal(blockedCover.coverImage, undefined);

  const images = extractArticleImages(p2.content);
  assert.equal(images.length, 2);
  assert.equal(images[0].src, '/images/a.png');

  assert.equal(detectCodeLanguageLabel('hljs language-ts'), 'TypeScript');
  assert.equal(detectCodeLanguageLabel('language-bash'), 'Bash');
  assert.equal(detectCodeLanguageLabel('hljs language-maxima'), 'CODE');
  assert.equal(detectCodeLanguageLabel('hljs language-livecodeserver'), 'CODE');
  assert.equal(detectCodeLanguageLabel(undefined), 'CODE');

  const heatmap = buildActivityHeatmap([p1, p2, p3], 2020);
  assert.equal(heatmap.year, 2020);
  assert.equal(heatmap.totalPostsInYear, 3);
  assert.equal(heatmap.activeDays, 3);

  const stats = buildCategoryWordStats([p1, p2, p3]);
  assert.ok(stats.length === 2);
  assert.equal(getCategoryTheme('云服务器 ECS').code, 'ECS // CLOUD');
});

test('all recovered markdown posts are free of expired wwyyqblog.work domain links and old ycy-ww branding', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const postsDir = path.resolve(process.cwd(), 'content/posts');
  const files = fs.readdirSync(postsDir).filter((file) => file.endsWith('.md'));
  assert.ok(files.length >= 40);
  for (const file of files) {
    const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
    assert.equal(
      /wwyyqblog\.work/i.test(raw),
      false,
      `Expired domain wwyyqblog.work found in ${file}`,
    );
    assert.equal(
      /ycy-ww/i.test(raw),
      false,
      `Old brand ycy-ww found in ${file}`,
    );
  }
});


