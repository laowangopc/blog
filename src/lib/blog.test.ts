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
    normalizeLegacyPostSlug('/ycy-ww.github.io/archives/1393f011.html'),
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
