import {
  buildMarkdownWithFrontmatter,
  countWords,
  parseMarkdownPost,
} from './blog';

const SLUG_REGEX = /^[a-zA-Z0-9_-]+$/;
const MIN_SLUG_LEN = 2;
const MAX_SLUG_LEN = 80;
const MAX_TITLE_LEN = 120;
const MAX_CONTENT_LEN = 60000;

export function isValidNoteSlug(slug: string): boolean {
  return (
    slug.length >= MIN_SLUG_LEN &&
    slug.length <= MAX_SLUG_LEN &&
    SLUG_REGEX.test(slug)
  );
}

export function sanitizeNoteSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_SLUG_LEN);
}

export type NoteSourcePlatform = 'yuque' | 'mubu' | 'youdao' | 'markdown' | 'html';

export type ImportedItemStatus = 'ready' | 'publishing' | 'published' | 'error';

export interface ImportedImageReport {
  totalImages: number;
  hotlinkUrls: string[];
  localRelativePaths: string[];
}

export interface ImportedNoteDraft {
  id: string;
  fileName: string;
  sourcePlatform: NoteSourcePlatform;
  title: string;
  slug: string;
  date: string;
  categories: string[];
  tags: string[];
  content: string;
  published: boolean;
  wordCount: number;
  imageReport: ImportedImageReport;
  warnings: string[];
  status: ImportedItemStatus;
  errorMessage?: string;
}

export interface ParseImportedNoteOptions {
  defaultCategory?: string;
  defaultTags?: string[];
  opmlHeadingDepth?: number;
  existingSlugs?: Set<string>;
}

const HOTLINK_HOST_PATTERNS = [
  /cdn\.nlark\.com/i,
  /\.nlark\.com/i,
  /note\.youdao\.com/i,
  /ydnote/i,
  /nos\.netease\.com/i,
  /mubu\.com/i,
  /mmbiz\.qpic\.cn/i,
  /qpic\.cn/i,
];

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  copy: '©',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
};

export function decodeEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    if (entity.startsWith('#')) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    const lower = entity.toLowerCase();
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, lower)
      ? NAMED_ENTITIES[lower]
      : full;
  });
}

function fnv1aHashHex(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function stripFileExtension(fileName: string): string {
  return fileName.replace(/\.(md|markdown|opml|html|htm|txt)$/i, '').trim();
}

export function generateSafeSlug(
  title: string,
  fileName: string,
  existingSlugs?: Set<string>,
): string {
  const fromName = sanitizeNoteSlug(stripFileExtension(fileName));
  const fromTitle = sanitizeNoteSlug(title);
  let base = '';

  if (isValidNoteSlug(fromName) && fromName.length >= 3) {
    base = fromName;
  } else if (isValidNoteSlug(fromTitle) && fromTitle.length >= 3) {
    base = fromTitle;
  } else {
    const hash = fnv1aHashHex(`${fileName}::${title}`);
    base = `note-${hash}`;
  }

  base = base.slice(0, 72);
  if (!existingSlugs || !existingSlugs.has(base)) {
    return base;
  }

  let suffix = 2;
  while (existingSlugs.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export function isHotlinkImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  return HOTLINK_HOST_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function isSafeHrefOrImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(javascript|vbscript|data:text\/html):/i.test(trimmed)) return false;
  return true;
}

export function analyzeImportedImages(markdown: string): ImportedImageReport {
  const hotlinkSet = new Set<string>();
  const localSet = new Set<string>();
  let totalImages = 0;

  const imgRegex = /!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g;
  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(markdown)) !== null) {
    const rawUrl = match[1].replace(/^<|>$/g, '').trim();
    if (!rawUrl) continue;
    totalImages += 1;
    if (/^https?:\/\//i.test(rawUrl)) {
      if (isHotlinkImageUrl(rawUrl)) {
        hotlinkSet.add(rawUrl);
      }
    } else if (!rawUrl.startsWith('/images/') && !rawUrl.startsWith('data:image/')) {
      localSet.add(rawUrl);
    }
  }

  return {
    totalImages,
    hotlinkUrls: Array.from(hotlinkSet),
    localRelativePaths: Array.from(localSet),
  };
}

export function detectSourcePlatform(
  fileName: string,
  rawContent: string,
): NoteSourcePlatform {
  const lowerName = fileName.toLowerCase();
  if (lowerName.endsWith('.opml') || /<opml[\s>]/i.test(rawContent)) {
    return 'mubu';
  }
  if (
    /cdn\.nlark\.com|<a\s+name="[a-zA-Z0-9_-]{4,}"\s*><\/a>|yuque\.com/i.test(
      rawContent,
    )
  ) {
    return 'yuque';
  }
  if (
    /note\.youdao\.com|ydnote|youdao-note|ynote/i.test(rawContent) ||
    /<!--\s*youdao/i.test(rawContent)
  ) {
    return 'youdao';
  }
  if (/mubu\.com|_mubu_|class="node-list"/i.test(rawContent)) {
    return 'mubu';
  }
  if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
    return 'html';
  }
  return 'markdown';
}

export function getPlatformDisplayLabel(platform: NoteSourcePlatform): string {
  switch (platform) {
    case 'yuque':
      return '语雀';
    case 'mubu':
      return '幕布';
    case 'youdao':
      return '有道云笔记';
    case 'html':
      return 'HTML 文档';
    default:
      return 'Markdown';
  }
}

// ---------------------------------------------------------------------------
// 1. Mubu OPML -> Markdown Converter (Zero-DOM, works in Browser & Node)
// ---------------------------------------------------------------------------

interface OpmlNode {
  text: string;
  note?: string;
  images: string[];
  children: OpmlNode[];
}

function parseXmlAttributes(attrText: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(attrText)) !== null) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? '';
    attrs[key] = decodeEntities(value);
  }
  return attrs;
}

function extractMubuImages(rawAttr?: string): string[] {
  if (!rawAttr) return [];
  try {
    const parsed = JSON.parse(rawAttr);
    if (!Array.isArray(parsed)) return [];
    const urls: string[] = [];
    for (const entry of parsed) {
      const uri =
        typeof entry === 'string'
          ? entry
          : typeof entry?.uri === 'string'
            ? entry.uri
            : typeof entry?.url === 'string'
              ? entry.url
              : '';
      if (!uri) continue;
      if (/^https?:\/\//i.test(uri)) {
        urls.push(uri);
      } else {
        const clean = uri.replace(/^\/+/, '');
        urls.push(`https://mubu.com/${clean}`);
      }
    }
    return urls;
  } catch {
    return [];
  }
}

export function convertOpmlToMarkdown(
  xml: string,
  fallbackTitle: string,
  headingDepth = 2,
): { title: string; content: string } {
  const cleanedXml = xml.replace(/^\uFEFF/, '');
  const headTitleMatch = cleanedXml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const headTitle = headTitleMatch
    ? decodeEntities(headTitleMatch[1]).trim()
    : '';

  const bodyMatch = cleanedXml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodySource = bodyMatch ? bodyMatch[1] : cleanedXml;

  const root: OpmlNode = { text: 'root', images: [], children: [] };
  const stack: OpmlNode[] = [root];

  const tagRegex = /<(\/?)outline\b([^>]*?)(\/?)>/gi;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(bodySource)) !== null) {
    const isClosing = match[1] === '/';
    const attrText = match[2] || '';
    const isSelfClosing = match[3] === '/';

    if (isClosing) {
      if (stack.length > 1) {
        stack.pop();
      }
      continue;
    }

    const attrs = parseXmlAttributes(attrText);
    const text = (attrs.text || attrs.title || '').replace(/\s+/g, ' ').trim();
    const note = attrs._note ? attrs._note.replace(/\r\n/g, '\n').trim() : undefined;
    const images = extractMubuImages(attrs._mubu_images);

    const node: OpmlNode = {
      text,
      note,
      images,
      children: [],
    };
    stack[stack.length - 1].children.push(node);

    if (!isSelfClosing) {
      stack.push(node);
    }
  }

  let topNodes = root.children;
  let resolvedTitle = headTitle || fallbackTitle || '幕布导入笔记';

  // If OPML wraps everything inside a single top-level outline that matches or serves as the doc title, unwrap it
  if (topNodes.length === 1 && topNodes[0].children.length > 0) {
    const only = topNodes[0];
    if (!headTitle || only.text === headTitle || only.text === fallbackTitle) {
      resolvedTitle = only.text || resolvedTitle;
      topNodes = only.children;
    }
  }

  const lines: string[] = [];

  const renderNode = (node: OpmlNode, depth: number) => {
    const hasChildren = node.children.length > 0;
    const useHeading =
      depth < headingDepth && (depth === 0 || hasChildren || Boolean(node.note));

    if (useHeading) {
      const hashes = '#'.repeat(Math.min(6, depth + 2));
      if (node.text) {
        lines.push('', `${hashes} ${node.text}`, '');
      }
      if (node.note) {
        for (const noteLine of node.note.split('\n')) {
          lines.push(noteLine.trim() ? `> ${noteLine.trim()}` : '>');
        }
        lines.push('');
      }
      for (const imgUrl of node.images) {
        lines.push(`![幕布配图](${imgUrl})`, '');
      }
      for (const child of node.children) {
        renderNode(child, depth + 1);
      }
      return;
    }

    const listDepth = Math.max(0, depth - headingDepth);
    const indent = '  '.repeat(listDepth);
    if (node.text) {
      lines.push(`${indent}- ${node.text}`);
    }
    if (node.note) {
      const noteIndent = `${indent}  `;
      for (const noteLine of node.note.split('\n')) {
        if (noteLine.trim()) {
          lines.push(`${noteIndent}> ${noteLine.trim()}`);
        }
      }
    }
    for (const imgUrl of node.images) {
      lines.push(`${indent}  ![幕布配图](${imgUrl})`);
    }
    for (const child of node.children) {
      renderNode(child, depth + 1);
    }
  };

  for (const node of topNodes) {
    renderNode(node, 0);
  }

  const content = lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    title: resolvedTitle.slice(0, MAX_TITLE_LEN),
    content: content || '（空幕布大纲）',
  };
}

// ---------------------------------------------------------------------------
// 2. HTML (Youdao / Mubu / Yuque HTML export) -> Markdown Converter
// ---------------------------------------------------------------------------

function stripHtmlTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ''))
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function convertHtmlTableToMarkdown(tableHtml: string): string {
  const rowMatches = Array.from(tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi));
  if (rowMatches.length === 0) return '';

  const rows: string[][] = rowMatches.map((rowMatch) => {
    const cellMatches = Array.from(
      rowMatch[1].matchAll(/<(?:th|td)[^>]*>([\s\S]*?)<\/(?:th|td)>/gi),
    );
    return cellMatches.map((cell) =>
      stripHtmlTags(cell[1].replace(/<br\s*\/?>/gi, ' '))
        .replace(/\|/g, '\\|')
        .trim(),
    );
  });

  const nonEmptyRows = rows.filter((r) => r.length > 0);
  if (nonEmptyRows.length === 0) return '';

  const colCount = Math.max(...nonEmptyRows.map((r) => r.length));
  const normalize = (cells: string[]) => {
    const padded = [...cells];
    while (padded.length < colCount) padded.push('');
    return `| ${padded.join(' | ')} |`;
  };

  const header = normalize(nonEmptyRows[0]);
  const separator = `| ${Array(colCount).fill('---').join(' | ')} |`;
  const body = nonEmptyRows.slice(1).map(normalize);

  return `\n\n${[header, separator, ...body].join('\n')}\n\n`;
}

export function convertHtmlToMarkdown(
  rawHtml: string,
  fallbackTitle: string,
): { title: string; content: string } {
  const withoutBom = rawHtml.replace(/^\uFEFF/, '');
  const titleMatch = withoutBom.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = withoutBom.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);

  const extractedTitle = (
    (h1Match ? stripHtmlTags(h1Match[1]) : '') ||
    (titleMatch ? stripHtmlTags(titleMatch[1]) : '') ||
    fallbackTitle ||
    '导入文章'
  ).slice(0, MAX_TITLE_LEN);

  const bodyMatch = withoutBom.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let html = bodyMatch ? bodyMatch[1] : withoutBom;

  // Remove dangerous or non-content blocks first
  html = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Preserve fenced code blocks via placeholders
  const codeBlocks: string[] = [];
  html = html.replace(
    /<pre[^>]*>\s*(?:<code([^>]*)>)?([\s\S]*?)(?:<\/code>)?\s*<\/pre>/gi,
    (_m, codeAttrs = '', innerCode = '') => {
      const langMatch = String(codeAttrs).match(
        /(?:language-|lang-)([a-zA-Z0-9_+#-]+)/i,
      );
      const lang = langMatch ? langMatch[1].toLowerCase() : '';
      const decoded = decodeEntities(
        String(innerCode)
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<[^>]+>/g, ''),
      )
        .replace(/\r\n/g, '\n')
        .trimEnd();
      const idx = codeBlocks.length;
      codeBlocks.push(`\n\n\`\`\`${lang}\n${decoded}\n\`\`\`\n\n`);
      return `__CODE_BLOCK_${idx}__`;
    },
  );

  // Convert tables
  html = html.replace(/<table[^>]*>[\s\S]*?<\/table>/gi, (tableHtml) =>
    convertHtmlTableToMarkdown(tableHtml),
  );

  // Convert images before stripping other tags
  html = html.replace(/<img\b([^>]*?)>/gi, (_m, attrsText: string) => {
    const attrs = parseXmlAttributes(attrsText);
    const src = (attrs.src || attrs['data-src'] || '').trim();
    if (!isSafeHrefOrImageUrl(src)) return '';
    const alt = (attrs.alt || attrs.title || '图片').replace(/[\[\]]/g, '').trim();
    return `\n\n![${alt}](${src})\n\n`;
  });

  // Convert links
  html = html.replace(
    /<a\b([^>]*?)>([\s\S]*?)<\/a>/gi,
    (_m, attrsText: string, inner: string) => {
      const attrs = parseXmlAttributes(attrsText);
      const href = (attrs.href || '').trim();
      const label = stripHtmlTags(inner);
      if (!label) return '';
      if (!href || !isSafeHrefOrImageUrl(href)) return label;
      return `[${label}](${href})`;
    },
  );

  // Headings
  html = html.replace(
    /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi,
    (_m, levelStr: string, inner: string) => {
      const level = Math.min(6, Math.max(1, Number(levelStr)));
      const text = stripHtmlTags(inner);
      if (!text) return '';
      return `\n\n${'#'.repeat(level)} ${text}\n\n`;
    },
  );

  // Blockquotes
  html = html.replace(
    /<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi,
    (_m, inner: string) => {
      const text = stripHtmlTags(inner.replace(/<br\s*\/?>/gi, '\n'));
      if (!text) return '';
      const quoted = text
        .split('\n')
        .map((line) => `> ${line.trim()}`)
        .join('\n');
      return `\n\n${quoted}\n\n`;
    },
  );

  // Inline formatting
  html = html
    .replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_m, inner: string) => {
      const text = inner.trim();
      return text ? `**${text}**` : '';
    })
    .replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, (_m, inner: string) => {
      const text = inner.trim();
      return text ? `*${text}*` : '';
    })
    .replace(/<(?:del|s|strike)\b[^>]*>([\s\S]*?)<\/(?:del|s|strike)>/gi, (_m, inner: string) => {
      const text = inner.trim();
      return text ? `~~${text}~~` : '';
    })
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_m, inner: string) => {
      const text = decodeEntities(inner.replace(/<[^>]+>/g, '')).trim();
      return text ? `\`${text}\`` : '';
    });

  // Lists & line breaks
  html = html
    .replace(/<hr\s*\/?>/gi, '\n\n---\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/li>/gi, '')
    .replace(/<\/?(?:ul|ol)[^>]*>/gi, '\n')
    .replace(/<\/(?:p|div|section|article|header|footer)>/gi, '\n\n')
    .replace(/<(?:p|div|section|article|header|footer)[^>]*>/gi, '');

  // Strip remaining HTML tags
  let md = decodeEntities(html.replace(/<[^>]+>/g, ''))
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');

  // Restore fenced code blocks
  md = md.replace(/__CODE_BLOCK_(\d+)__/g, (_m, idxStr: string) => {
    return codeBlocks[Number(idxStr)] || '';
  });

  // Clean redundant whitespace
  md = md
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Remove duplicated leading H1 when it matches extractedTitle
  const firstLineMatch = md.match(/^#\s+(.+?)(?:\n+|$)/);
  if (firstLineMatch && firstLineMatch[1].trim() === extractedTitle) {
    md = md.slice(firstLineMatch[0].length).trim();
  }

  return {
    title: extractedTitle,
    content: md || '（空白 HTML 文档）',
  };
}

// ---------------------------------------------------------------------------
// 3. Yuque / Youdao / Standard Markdown Cleaner
// ---------------------------------------------------------------------------

export function cleanImportedMarkdown(
  raw: string,
  fallbackTitle: string,
): {
  title: string;
  slug?: string;
  date?: string;
  categories?: string[];
  tags?: string[];
  content: string;
} {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const hasFrontmatter = /^---\n[\s\S]*?\n---(?:\n|$)/.test(normalized);

  let title = fallbackTitle;
  let slug: string | undefined;
  let date: string | undefined;
  let categories: string[] | undefined;
  let tags: string[] | undefined;
  let body = normalized;

  if (hasFrontmatter) {
    const parsed = parseMarkdownPost(normalized, fallbackTitle);
    title = parsed.title || fallbackTitle;
    slug = parsed.slug !== fallbackTitle ? parsed.slug : undefined;
    date = parsed.date;
    categories =
      parsed.categories.length > 0 && parsed.categories[0] !== '未分类'
        ? parsed.categories
        : undefined;
    tags = parsed.tags.length > 0 ? parsed.tags : undefined;
    body = parsed.content;
  }

  // Strip Yuque invisible anchor spans (<a name="x123"></a>) & redundant <font> wrappers
  body = body
    .replace(/<a\s+(?:name|id)=["'][^"']+["']\s*><\/a>/gi, '')
    .replace(/<font[^>]*>([\s\S]*?)<\/font>/gi, '$1')
    .replace(/<span\s+style=["'][^"']*["']\s*>([\s\S]*?)<\/span>/gi, '$1')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/<br\s*\/?>/gi, '  \n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // If no frontmatter title, extract first H1 as title
  if (!hasFrontmatter) {
    const h1Match = body.match(/^#\s+(.+?)(?:\n+|$)/);
    if (h1Match) {
      const h1Text = h1Match[1].replace(/[*`#]/g, '').trim();
      if (h1Text) {
        title = h1Text;
        body = body.slice(h1Match[0].length).trim();
      }
    }
  }

  return {
    title: (title || '未命名笔记').slice(0, MAX_TITLE_LEN),
    slug,
    date,
    categories,
    tags,
    content: body,
  };
}

// ---------------------------------------------------------------------------
// 4. Unified Importer Entry Point
// ---------------------------------------------------------------------------

export function parseImportedNoteFile(
  fileName: string,
  rawContent: string,
  options: ParseImportedNoteOptions = {},
): ImportedNoteDraft {
  const {
    defaultCategory = '技术笔记',
    defaultTags = [],
    opmlHeadingDepth = 2,
    existingSlugs,
  } = options;

  const fallbackTitle = stripFileExtension(fileName) || '未命名笔记';
  const platform = detectSourcePlatform(fileName, rawContent);
  const lowerName = fileName.toLowerCase();

  let title = fallbackTitle;
  let content = '';
  let explicitSlug: string | undefined;
  let date = new Date().toISOString();
  let categories = [defaultCategory];
  let tags = [...defaultTags];

  if (lowerName.endsWith('.opml') || /<opml[\s>]/i.test(rawContent)) {
    const converted = convertOpmlToMarkdown(
      rawContent,
      fallbackTitle,
      opmlHeadingDepth,
    );
    title = converted.title;
    content = converted.content;
    if (tags.length === 0) tags = ['幕布大纲'];
  } else if (
    lowerName.endsWith('.html') ||
    lowerName.endsWith('.htm') ||
    /^\s*<(?:!doctype\s+html|html|head|body)/i.test(rawContent)
  ) {
    const converted = convertHtmlToMarkdown(rawContent, fallbackTitle);
    title = converted.title;
    content = converted.content;
  } else {
    const cleaned = cleanImportedMarkdown(rawContent, fallbackTitle);
    title = cleaned.title;
    content = cleaned.content;
    explicitSlug = cleaned.slug;
    if (cleaned.date) date = cleaned.date;
    if (cleaned.categories && cleaned.categories.length > 0) {
      categories = cleaned.categories;
    }
    if (cleaned.tags && cleaned.tags.length > 0) {
      tags = cleaned.tags;
    }
  }

  const warnings: string[] = [];
  if (content.length > MAX_CONTENT_LEN) {
    warnings.push(
      `正文共 ${content.length} 字符，超过云端单篇 ${MAX_CONTENT_LEN} 字符上限，建议导出本地 .md 放入仓库或分段发布。`,
    );
  }

  const imageReport = analyzeImportedImages(content);
  if (imageReport.hotlinkUrls.length > 0) {
    warnings.push(
      `检测到 ${imageReport.hotlinkUrls.length} 张外链防盗链图片（如语雀/有道/幕布图床），建议用本地脚本 npm run import-notes 自动下载转存到本地。`,
    );
  }
  if (imageReport.localRelativePaths.length > 0) {
    warnings.push(
      `检测到 ${imageReport.localRelativePaths.length} 处本地相对路径图片，直接云端发布将无法加载，请把图片放入 public/images/ 或使用本地迁移脚本。`,
    );
  }

  const candidateSlug =
    explicitSlug && isValidNoteSlug(sanitizeNoteSlug(explicitSlug))
      ? sanitizeNoteSlug(explicitSlug)
      : generateSafeSlug(title, fileName, existingSlugs);

  return {
    id: `${Date.now().toString(36)}-${fnv1aHashHex(`${fileName}-${Math.random()}`)}`,
    fileName,
    sourcePlatform: platform,
    title,
    slug: candidateSlug,
    date,
    categories,
    tags,
    content,
    published: true,
    wordCount: countWords(content),
    imageReport,
    warnings,
    status: 'ready',
  };
}

export function serializeImportedNoteToMarkdown(item: ImportedNoteDraft): string {
  return buildMarkdownWithFrontmatter({
    title: item.title,
    slug: item.slug,
    date: item.date || new Date().toISOString(),
    updated: new Date().toISOString(),
    categories: item.categories.length > 0 ? item.categories : ['未分类'],
    tags: item.tags,
    content: item.content,
  });
}
