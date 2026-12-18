import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeImportedImages,
  cleanImportedMarkdown,
  convertHtmlToMarkdown,
  convertOpmlToMarkdown,
  detectSourcePlatform,
  generateSafeSlug,
  isValidNoteSlug,
  parseImportedNoteFile,
  serializeImportedNoteToMarkdown,
} from './noteImporter';

test('convertOpmlToMarkdown converts Mubu nested outlines into headings, bullet lists, and notes', () => {
  const opml = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head><title>前端性能优化清单</title></head>
  <body>
    <outline text="前端性能优化清单">
      <outline text="构建体积优化" _note="核心指标：首屏 JS &lt; 200KB">
        <outline text="代码分割">
          <outline text="按路由懒加载组件" />
          <outline text="第三方库手动拆包" />
        </outline>
      </outline>
      <outline text="渲染性能">
        <outline text="避免高频重排与回流" />
      </outline>
    </outline>
  </body>
</opml>`;

  const res = convertOpmlToMarkdown(opml, 'fallback');
  assert.equal(res.title, '前端性能优化清单');
  assert.ok(res.content.includes('## 构建体积优化'));
  assert.ok(res.content.includes('> 核心指标：首屏 JS < 200KB'));
  assert.ok(res.content.includes('### 代码分割'));
  assert.ok(res.content.includes('- 按路由懒加载组件'));
  assert.ok(res.content.includes('## 渲染性能'));
  assert.ok(res.content.includes('- 避免高频重排与回流'));
});

test('convertHtmlToMarkdown converts Youdao/Yuque HTML and strips scripts & dangerous URLs', () => {
  const html = `<!DOCTYPE html>
<html>
  <head><title>有道云部署记录</title><style>body { color: red; }</style></head>
  <body>
    <h1>有道云部署记录</h1>
    <script>alert('xss')</script>
    <h2>一、安装环境</h2>
    <p>执行 <code>npm run build</code> 完成编译，访问 <a href="https://blog.weizhihub.cn">博客首页</a> 或 <a href="javascript:alert(1)">恶意链接</a>。</p>
    <pre><code class="language-bash">echo "hello &amp; world"</code></pre>
    <ul><li>第一项</li><li>第二项</li></ul>
    <img src="https://note.youdao.com/yws/public/resource/demo.png" alt="架构图" />
    <img src="javascript:alert(2)" alt="bad" />
  </body>
</html>`;

  const res = convertHtmlToMarkdown(html, 'fallback');
  assert.equal(res.title, '有道云部署记录');
  assert.equal(res.content.includes('alert('), false);
  assert.equal(res.content.includes('color: red'), false);
  assert.equal(res.content.includes('javascript:'), false);
  assert.ok(res.content.includes('## 一、安装环境'));
  assert.ok(res.content.includes('`npm run build`'));
  assert.ok(res.content.includes('[博客首页](https://blog.weizhihub.cn)'));
  assert.ok(res.content.includes('```bash\necho "hello & world"\n```'));
  assert.ok(res.content.includes('- 第一项'));
  assert.ok(
    res.content.includes(
      '![架构图](https://note.youdao.com/yws/public/resource/demo.png)',
    ),
  );
});

test('cleanImportedMarkdown strips Yuque anchors and preserves frontmatter', () => {
  const yuqueMd = `# 语雀架构笔记

<a name="x8k2p"></a>
## 核心流程

<font style="color:rgb(38, 38, 38);">正文段落内容</font>

![示意图](https://cdn.nlark.com/yuque/0/2024/png/demo.png)`;

  const res = cleanImportedMarkdown(yuqueMd, 'yuque-arch');
  assert.equal(res.title, '语雀架构笔记');
  assert.equal(res.content.includes('<a name='), false);
  assert.equal(res.content.includes('<font'), false);
  assert.ok(res.content.includes('正文段落内容'));
  assert.equal(detectSourcePlatform('yuque-arch.md', yuqueMd), 'yuque');

  const imgReport = analyzeImportedImages(res.content);
  assert.equal(imgReport.totalImages, 1);
  assert.equal(imgReport.hotlinkUrls.length, 1);
});

test('generateSafeSlug handles Chinese titles and deduplicates collisions', () => {
  const existing = new Set<string>(['react-hooks']);
  const cnSlug = generateSafeSlug('阿里云ECS实战笔记', '阿里云ECS实战笔记.md', existing);
  assert.equal(isValidNoteSlug(cnSlug), true);

  const dupSlug = generateSafeSlug('React Hooks', 'react-hooks.md', existing);
  assert.equal(dupSlug, 'react-hooks-2');
  assert.equal(isValidNoteSlug(dupSlug), true);
});

test('parseImportedNoteFile produces valid draft with warnings and serializes frontmatter', () => {
  const draft = parseImportedNoteFile(
    '语雀测试.md',
    '# 语雀测试\n\n<a name="abc12"></a>\n![图](https://cdn.nlark.com/yuque/demo.png)\n![本地图](./assets/a.png)',
    { defaultCategory: '云计算' },
  );
  assert.equal(draft.sourcePlatform, 'yuque');
  assert.equal(draft.title, '语雀测试');
  assert.deepEqual(draft.categories, ['云计算']);
  assert.equal(isValidNoteSlug(draft.slug), true);
  assert.equal(draft.imageReport.hotlinkUrls.length, 1);
  assert.equal(draft.imageReport.localRelativePaths.length, 1);
  assert.equal(draft.warnings.length, 2);

  const md = serializeImportedNoteToMarkdown(draft);
  assert.ok(md.startsWith('---\ntitle: "语雀测试"'));
  assert.ok(md.includes('categories: ["云计算"]'));
});
