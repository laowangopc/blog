import { extractCoverFromMarkdown, isSafeImageUrl } from './enhancements';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  updated: string;
  categories: string[];
  tags: string[];
  excerpt: string;
  content: string;
  rawMarkdown: string;
  wordCount: number;
  readingMinutes: number;
  toc: TocItem[];
  coverImage?: string;
  source?: 'static' | 'cloud';
  published?: boolean;
}

export interface TaxonomyItem {
  name: string;
  count: number;
  posts: BlogPost[];
}

export interface ArchiveMonthGroup {
  key: string;
  year: number;
  month: number;
  label: string;
  posts: BlogPost[];
}

export interface SearchResult {
  post: BlogPost;
  score: number;
  snippet: string;
}

function parseJsonString(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

function parseJsonStringArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('[')) return [];
  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed)
      ? parsed.map((v) => String(v).trim()).filter(Boolean)
      : [];
  } catch {
    return trimmed
      .slice(1, -1)
      .split(',')
      .map((item) => parseJsonString(item))
      .filter(Boolean);
  }
}

export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function extractToc(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const usedIds = new Map<string, number>();
  const lines = markdown.split(/\r?\n/);
  let inCodeFence = false;

  for (const line of lines) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = line.match(/^(#{1,3})\s+(.+)$/);
    if (!match) continue;

    const level = match[1].length;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`~]/g, '')
      .trim();

    if (!rawText) continue;

    const baseId = slugifyHeading(rawText) || `section-${items.length + 1}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    items.push({ id, text: rawText, level });
  }

  return items;
}

export function countWords(markdown: string): number {
  const stripped = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`~_|]/g, ' ');

  const cjkChars = (stripped.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = (
    stripped.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) || []
  ).length;
  return cjkChars + latinWords;
}

export function buildExcerpt(content: string): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/[#>*`_~\-\[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 140 ? `${plain.slice(0, 140).trim()}…` : plain;
}

export function buildMarkdownWithFrontmatter(fields: {
  title: string;
  slug: string;
  date: string;
  updated: string;
  categories: string[];
  tags: string[];
  content: string;
}): string {
  const header = [
    '---',
    `title: ${JSON.stringify(fields.title)}`,
    `slug: ${JSON.stringify(fields.slug)}`,
    `date: ${JSON.stringify(fields.date)}`,
    `updated: ${JSON.stringify(fields.updated)}`,
    `categories: ${JSON.stringify(fields.categories)}`,
    `tags: ${JSON.stringify(fields.tags)}`,
    '---',
    '',
  ].join('\n');
  return `${header}${fields.content.trim()}\n`;
}

export function createPostFromFields(input: {
  slug: string;
  title: string;
  date: string;
  updated: string;
  categories: string[];
  tags: string[];
  content: string;
  coverImage?: string;
  source?: 'static' | 'cloud';
  published?: boolean;
}): BlogPost {
  const categories = input.categories.length > 0 ? input.categories : ['未分类'];
  const extracted = extractCoverFromMarkdown(input.content);
  const coverImage =
    (input.coverImage && isSafeImageUrl(input.coverImage) ? input.coverImage.trim() : undefined) ||
    extracted.coverImage;
  const body = extracted.body;
  const wordCount = countWords(body);
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 360));
  const toc = extractToc(body);
  const rawMarkdown = buildMarkdownWithFrontmatter({
    title: input.title,
    slug: input.slug,
    date: input.date,
    updated: input.updated,
    categories,
    tags: input.tags,
    content: input.content,
  });

  return {
    slug: input.slug,
    title: input.title,
    date: input.date,
    updated: input.updated,
    categories,
    tags: input.tags,
    excerpt: buildExcerpt(body),
    content: body,
    rawMarkdown,
    wordCount,
    readingMinutes,
    toc,
    coverImage,
    source: input.source ?? 'cloud',
    published: input.published ?? true,
  };
}

export function mergeStaticAndCloudPosts(
  staticPosts: BlogPost[],
  cloudPosts: BlogPost[],
): BlogPost[] {
  const map = new Map<string, BlogPost>();
  for (const post of staticPosts) {
    map.set(post.slug, { ...post, source: 'static', published: true });
  }
  for (const post of cloudPosts) {
    map.set(post.slug, { ...post, source: 'cloud' });
  }
  return [...map.values()].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function parseMarkdownPost(rawMarkdown: string, fallbackSlug: string): BlogPost {
  const normalizedRaw = rawMarkdown.replace(/\r\n/g, '\n');
  let frontmatterBlock = '';
  let content = normalizedRaw;

  if (normalizedRaw.startsWith('---\n')) {
    const endIdx = normalizedRaw.indexOf('\n---\n', 4);
    if (endIdx !== -1) {
      frontmatterBlock = normalizedRaw.slice(4, endIdx);
      content = normalizedRaw.slice(endIdx + 5).trim();
    }
  }

  const fields = new Map<string, string>();
  for (const line of frontmatterBlock.split('\n')) {
    const sep = line.indexOf(':');
    if (sep <= 0) continue;
    const key = line.slice(0, sep).trim();
    const val = line.slice(sep + 1).trim();
    fields.set(key, val);
  }

  const slug = parseJsonString(fields.get('slug') || fallbackSlug) || fallbackSlug;
  const title = parseJsonString(fields.get('title') || slug) || slug;
  const date = parseJsonString(fields.get('date') || '2020-02-22T00:00:00+08:00');
  const updated = parseJsonString(fields.get('updated') || date);
  const categories = parseJsonStringArray(fields.get('categories') || '[]');
  const tags = parseJsonStringArray(fields.get('tags') || '[]');

  const frontmatterCover = parseJsonString(fields.get('cover') || fields.get('coverImage') || '');
  const extracted = extractCoverFromMarkdown(content);
  const coverImage =
    (frontmatterCover && isSafeImageUrl(frontmatterCover) ? frontmatterCover : undefined) ||
    extracted.coverImage;
  const body = extracted.body;

  const excerpt = parseJsonString(fields.get('excerpt') || '') || buildExcerpt(body);

  const wordCount = countWords(body);
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 360));
  const toc = extractToc(body);

  return {
    slug,
    title,
    date,
    updated,
    categories: categories.length > 0 ? categories : ['未分类'],
    tags,
    excerpt,
    content: body,
    rawMarkdown: normalizedRaw,
    wordCount,
    readingMinutes,
    toc,
    coverImage,
    source: 'static',
    published: true,
  };
}

export function formatDate(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function collectTaxonomy(
  posts: BlogPost[],
  field: 'categories' | 'tags',
): TaxonomyItem[] {
  const map = new Map<string, BlogPost[]>();
  for (const post of posts) {
    for (const key of post[field]) {
      const existing = map.get(key) || [];
      existing.push(post);
      map.set(key, existing);
    }
  }
  return [...map.entries()]
    .map(([name, groupedPosts]) => ({
      name,
      count: groupedPosts.length,
      posts: groupedPosts,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

export function groupPostsByYearMonth(posts: BlogPost[]): ArchiveMonthGroup[] {
  const map = new Map<string, ArchiveMonthGroup>();
  for (const post of posts) {
    const d = new Date(post.date);
    const year = Number.isNaN(d.getTime()) ? 2020 : d.getFullYear();
    const month = Number.isNaN(d.getTime()) ? 1 : d.getMonth() + 1;
    const key = `${year}-${String(month).padStart(2, '0')}`;
    const existing = map.get(key);
    if (existing) {
      existing.posts.push(post);
    } else {
      map.set(key, {
        key,
        year,
        month,
        label: `${year} 年 ${String(month).padStart(2, '0')} 月`,
        posts: [post],
      });
    }
  }
  return [...map.values()].sort((a, b) => b.key.localeCompare(a.key));
}

export function searchPosts(posts: BlogPost[], rawQuery: string): SearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const tokens = query.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const post of posts) {
    const titleLower = post.title.toLowerCase();
    const categoryLower = post.categories.join(' ').toLowerCase();
    const tagLower = post.tags.join(' ').toLowerCase();
    const bodyPlain = post.content
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/[#>*`_~[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const bodyLower = bodyPlain.toLowerCase();

    let score = 0;
    let firstBodyMatch = -1;

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 12;
      if (categoryLower.includes(token)) score += 6;
      if (tagLower.includes(token)) score += 6;
      const bodyIdx = bodyLower.indexOf(token);
      if (bodyIdx !== -1) {
        score += 3;
        if (firstBodyMatch === -1 || bodyIdx < firstBodyMatch) {
          firstBodyMatch = bodyIdx;
        }
      }
    }

    if (score === 0) continue;

    let snippet = post.excerpt;
    if (firstBodyMatch !== -1) {
      const start = Math.max(0, firstBodyMatch - 32);
      const end = Math.min(bodyPlain.length, firstBodyMatch + 96);
      snippet = `${start > 0 ? '…' : ''}${bodyPlain.slice(start, end).trim()}${end < bodyPlain.length ? '…' : ''}`;
    }

    results.push({ post, score, snippet });
  }

  return results.sort(
    (a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date),
  );
}

export function normalizeLegacyPostSlug(pathname: string): string | null {
  let clean = pathname;
  try {
    clean = decodeURIComponent(pathname);
  } catch {
    clean = pathname;
  }
  clean = clean.replace(/^\/[a-z0-9-]+\.github\.io/i, '');
  const postMatch = clean.match(/^\/post\/([^/]+?)(?:\/)?$/);
  if (postMatch) return postMatch[1];
  const archiveMatch = clean.match(/^\/archives\/([^/]+?)\.html$/);
  if (archiveMatch) return archiveMatch[1];
  return null;
}
