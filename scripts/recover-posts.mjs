import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const ARCHIVES_DIR = path.join(ROOT_DIR, 'archives');
const OUT_POSTS_DIR = path.join(ROOT_DIR, 'content', 'posts');
const SRC_IMAGES_DIR = path.join(ROOT_DIR, 'images');
const PUBLIC_IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images');

function yamlEscape(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  return JSON.stringify(str);
}

function normalizeImageSrc(rawSrc) {
  if (!rawSrc || !rawSrc.trim()) return null;
  let src = rawSrc.trim();
  let decoded = src;
  try {
    decoded = decodeURIComponent(src);
  } catch {
    decoded = src;
  }

  // Legacy Windows local path pointing to theme mylogo.png
  if (/^[a-zA-Z]:[\\/].*mylogo\.png$/i.test(decoded)) {
    return '/images/mylogo.png';
  }
  // Legacy Windows-backslash relative image path e.g. \images\1583219694573.png
  const backslashMatch = decoded.match(/(?:^|[\\/])images\\([^\\/]+)$/);
  if (backslashMatch) {
    return `/images/${backslashMatch[1]}`;
  }
  // GitHub Pages prefixed local image
  const ghPagesImg = decoded.match(/^\/[a-z0-9-]+\.github\.io(\/images\/.*)$/i);
  if (ghPagesImg) {
    return ghPagesImg[1];
  }
  if (decoded.startsWith('images/')) {
    return `/${decoded}`;
  }
  return src;
}

function createTurndown() {
  const td = new TurndownService({
    headingStyle: 'atx',
    hr: '---',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    fence: '```',
  });

  td.use(gfm);

  // Preserve pre > code fenced blocks with language class cleanly
  td.addRule('fencedCodeWithLang', {
    filter(node) {
      return (
        node.nodeName === 'PRE' &&
        node.firstChild &&
        node.firstChild.nodeName === 'CODE'
      );
    },
    replacement(_content, node) {
      const codeNode = node.firstChild;
      const className = codeNode.getAttribute('class') || '';
      const langMatch = className.match(/language-([a-zA-Z0-9_+-]+)/);
      const lang = langMatch ? langMatch[1] : '';
      const code = codeNode.textContent.replace(/\n$/, '');
      const fence = code.includes('```') ? '~~~~' : '```';
      return `\n\n${fence}${lang}\n${code}\n${fence}\n\n`;
    },
  });

  return td;
}

function extractPost(htmlPath, slug, turndown) {
  const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
  const $ = cheerio.load(rawHtml);

  const title =
    $('meta[property="og:title"]').attr('content')?.trim() ||
    $('article .post-title').first().text().trim() ||
    slug;

  const date =
    $('time[itemprop="dateCreated datePublished"]').attr('datetime')?.trim() ||
    $('meta[property="article:published_time"]').attr('content')?.trim() ||
    '2020-02-22T00:00:00+08:00';

  const updated =
    $('meta[property="article:modified_time"]').attr('content')?.trim() || date;

  const categories = [];
  $('[itemprop="about"] [itemprop="name"]').each((_i, el) => {
    const c = $(el).text().trim();
    if (c && !categories.includes(c)) categories.push(c);
  });

  const tags = [];
  $('meta[property="article:tag"]').each((_i, el) => {
    const t = $(el).attr('content')?.trim();
    if (t && !tags.includes(t)) tags.push(t);
  });

  const $body = $('article .post-body').first();

  // Strip Hexo header anchor links so headings convert cleanly
  $body.find('a.headerlink').remove();
  // Strip Hexo "more" anchor
  $body.find('a#more').remove();

  // Convert Hexo highlight figure tables into clean <pre><code> blocks
  $body.find('figure.highlight').each((_i, el) => {
    const $fig = $(el);
    const classes = ($fig.attr('class') || '').split(/\s+/).filter(Boolean);
    const rawLang = classes.find((c) => c !== 'highlight' && c !== 'plain') || '';
    const langMap = {
      js: 'javascript',
      ts: 'typescript',
      yml: 'yaml',
      sh: 'bash',
      shell: 'bash',
      py: 'python',
      angelscript: 'bash',
      routeros: 'bash',
      crmsh: 'bash',
      ebnf: 'bash',
      dts: 'text',
      cmake: 'bash',
    };
    const lang = langMap[rawLang.toLowerCase()] || rawLang.toLowerCase();

    const lines = [];
    $fig.find('td.code .line').each((_j, lineEl) => {
      lines.push($(lineEl).text());
    });
    const codeText =
      lines.length > 0 ? lines.join('\n') : $fig.find('td.code pre').text();

    const $pre = $('<pre></pre>');
    const $code = $('<code></code>');
    if (lang) $code.attr('class', `language-${lang}`);
    $code.text(codeText);
    $pre.append($code);
    $fig.replaceWith($pre);
  });

  // Normalize local and legacy Windows image paths
  $body.find('img').each((_i, el) => {
    const $img = $(el);
    const normalized = normalizeImageSrc($img.attr('src'));
    if (!normalized) {
      // Remove broken empty <img src alt="logo">
      const $parent = $img.parent();
      $img.remove();
      if ($parent.is('p') && $parent.text().trim() === '' && $parent.children().length === 0) {
        $parent.remove();
      }
    } else {
      $img.attr('src', normalized);
    }
  });

  // Clean empty headings (e.g. <h2 id></h2>)
  $body.find('h1, h2, h3, h4, h5, h6').each((_i, el) => {
    if ($(el).text().trim() === '') {
      $(el).remove();
    }
  });

  const bodyHtml = $body.html() || '';
  const markdownBody = turndown
    .turndown(bodyHtml)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Compute clean plain-text excerpt
  const plainText = $body
    .text()
    .replace(/\s+/g, ' ')
    .trim();
  const excerpt =
    plainText.length > 140 ? `${plainText.slice(0, 140).trim()}…` : plainText;

  const frontmatterLines = [
    '---',
    `title: ${yamlEscape(title)}`,
    `slug: ${yamlEscape(slug)}`,
    `date: ${yamlEscape(date)}`,
    `updated: ${yamlEscape(updated)}`,
    `categories: [${categories.map(yamlEscape).join(', ')}]`,
    `tags: [${tags.map(yamlEscape).join(', ')}]`,
    `excerpt: ${yamlEscape(excerpt)}`,
    '---',
  ];

  return {
    slug,
    title,
    date,
    categories,
    tags,
    content: `${frontmatterLines.join('\n')}\n\n${markdownBody}\n`,
  };
}

function copyImages() {
  if (!fs.existsSync(SRC_IMAGES_DIR)) return 0;
  fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });
  const files = fs.readdirSync(SRC_IMAGES_DIR);
  let copied = 0;
  for (const file of files) {
    const src = path.join(SRC_IMAGES_DIR, file);
    const dst = path.join(PUBLIC_IMAGES_DIR, file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dst);
      copied += 1;
    }
  }
  return copied;
}

function main() {
  fs.mkdirSync(OUT_POSTS_DIR, { recursive: true });
  const turndown = createTurndown();

  const htmlFiles = fs
    .readdirSync(ARCHIVES_DIR)
    .filter((f) => f.endsWith('.html') && f !== 'index.html')
    .sort();

  const recovered = [];
  for (const file of htmlFiles) {
    const slug = file.replace(/\.html$/, '');
    const htmlPath = path.join(ARCHIVES_DIR, file);
    const post = extractPost(htmlPath, slug, turndown);
    fs.writeFileSync(path.join(OUT_POSTS_DIR, `${slug}.md`), post.content, 'utf-8');
    recovered.push(post);
  }

  const copiedImages = copyImages();
  const categorySet = new Set(recovered.flatMap((p) => p.categories));
  const tagSet = new Set(recovered.flatMap((p) => p.tags));

  console.log(
    `Recovered ${recovered.length} Markdown posts into content/posts/ (${categorySet.size} categories, ${tagSet.size} tags) and copied ${copiedImages} images to public/images/.`,
  );
}

main();
