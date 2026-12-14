import type { BlogPost } from './blog';

export interface CategoryTheme {
  accent: string;
  darkAccent: string;
  softBg: string;
  darkSoftBg: string;
  border: string;
  darkBorder: string;
  gradient: string;
  code: string;
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  '云服务器 ECS': {
    accent: '#007C91',
    darkAccent: '#00F0FF',
    softBg: 'rgba(0, 124, 145, 0.1)',
    darkSoftBg: 'rgba(0, 240, 255, 0.12)',
    border: 'rgba(0, 124, 145, 0.45)',
    darkBorder: 'rgba(0, 240, 255, 0.5)',
    gradient: 'from-[#007C91] via-[#0EA5E9] to-[#00F0FF]',
    code: 'ECS // CLOUD',
  },
  前端: {
    accent: '#2563EB',
    darkAccent: '#38BDF8',
    softBg: 'rgba(37, 99, 235, 0.1)',
    darkSoftBg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(37, 99, 235, 0.45)',
    darkBorder: 'rgba(56, 189, 248, 0.5)',
    gradient: 'from-[#2563EB] via-[#06B6D4] to-[#00F0FF]',
    code: 'UI // FRONTEND',
  },
  Java: {
    accent: '#B45309',
    darkAccent: '#FCEE0A',
    softBg: 'rgba(180, 83, 9, 0.1)',
    darkSoftBg: 'rgba(252, 238, 10, 0.12)',
    border: 'rgba(180, 83, 9, 0.45)',
    darkBorder: 'rgba(252, 238, 10, 0.45)',
    gradient: 'from-[#D97706] via-[#F59E0B] to-[#FCEE0A]',
    code: 'JVM // BACKEND',
  },
  计算机网络: {
    accent: '#6D28D9',
    darkAccent: '#A78BFA',
    softBg: 'rgba(109, 40, 217, 0.1)',
    darkSoftBg: 'rgba(167, 139, 250, 0.14)',
    border: 'rgba(109, 40, 217, 0.45)',
    darkBorder: 'rgba(167, 139, 250, 0.5)',
    gradient: 'from-[#7C3AED] via-[#6366F1] to-[#00F0FF]',
    code: 'NET // PROTOCOL',
  },
  营销: {
    accent: '#C91865',
    darkAccent: '#FF2A85',
    softBg: 'rgba(201, 24, 101, 0.1)',
    darkSoftBg: 'rgba(255, 42, 133, 0.14)',
    border: 'rgba(201, 24, 101, 0.45)',
    darkBorder: 'rgba(255, 42, 133, 0.5)',
    gradient: 'from-[#C91865] via-[#EC4899] to-[#FF2A85]',
    code: 'GROWTH // NOTES',
  },
  hexo: {
    accent: '#047857',
    darkAccent: '#34D399',
    softBg: 'rgba(4, 120, 87, 0.1)',
    darkSoftBg: 'rgba(52, 211, 153, 0.12)',
    border: 'rgba(4, 120, 87, 0.45)',
    darkBorder: 'rgba(52, 211, 153, 0.48)',
    gradient: 'from-[#059669] via-[#10B981] to-[#00F0FF]',
    code: 'BLOG // STATIC',
  },
};

const FALLBACK_THEMES: CategoryTheme[] = [
  {
    accent: '#007C91',
    darkAccent: '#00F0FF',
    softBg: 'rgba(0, 124, 145, 0.1)',
    darkSoftBg: 'rgba(0, 240, 255, 0.12)',
    border: 'rgba(0, 124, 145, 0.45)',
    darkBorder: 'rgba(0, 240, 255, 0.5)',
    gradient: 'from-[#007C91] via-[#06B6D4] to-[#00F0FF]',
    code: 'TECH // LOG',
  },
  {
    accent: '#C91865',
    darkAccent: '#FF2A85',
    softBg: 'rgba(201, 24, 101, 0.1)',
    darkSoftBg: 'rgba(255, 42, 133, 0.14)',
    border: 'rgba(201, 24, 101, 0.45)',
    darkBorder: 'rgba(255, 42, 133, 0.5)',
    gradient: 'from-[#C91865] via-[#F43F5E] to-[#FF2A85]',
    code: 'INSIGHT // LOG',
  },
  {
    accent: '#0F766E',
    darkAccent: '#2DD4BF',
    softBg: 'rgba(15, 118, 110, 0.1)',
    darkSoftBg: 'rgba(45, 212, 191, 0.12)',
    border: 'rgba(15, 118, 110, 0.45)',
    darkBorder: 'rgba(45, 212, 191, 0.5)',
    gradient: 'from-[#0F766E] via-[#14B8A6] to-[#38BDF8]',
    code: 'SYSTEM // NOTE',
  },
];

export function getCategoryTheme(category?: string): CategoryTheme {
  const key = (category || '').trim();
  if (key && CATEGORY_THEMES[key]) {
    return CATEGORY_THEMES[key];
  }
  const lower = key.toLowerCase();
  for (const [name, theme] of Object.entries(CATEGORY_THEMES)) {
    if (lower.includes(name.toLowerCase()) || name.toLowerCase().includes(lower)) {
      if (lower.length > 0) return theme;
    }
  }
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_THEMES[hash % FALLBACK_THEMES.length];
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/images/') || trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const COVER_DIRECTIVE_RE = /^\s*<!--\s*cover:\s*([^\s>]+)\s*-->\s*\n?/i;

export function extractCoverFromMarkdown(markdown: string): {
  coverImage?: string;
  body: string;
} {
  const match = markdown.match(COVER_DIRECTIVE_RE);
  if (!match) return { body: markdown };
  const candidate = match[1].trim();
  const body = markdown.slice(match[0].length);
  return {
    coverImage: isSafeImageUrl(candidate) ? candidate : undefined,
    body,
  };
}

export function embedCoverInMarkdown(content: string, coverImage?: string): string {
  const cleaned = content.replace(COVER_DIRECTIVE_RE, '').trimStart();
  const url = (coverImage || '').trim();
  if (!url || !isSafeImageUrl(url)) {
    return cleaned;
  }
  return `<!-- cover: ${url} -->\n\n${cleaned}`;
}

export function getRelatedPosts(
  current: BlogPost,
  allPosts: BlogPost[],
  limitCount = 3,
): BlogPost[] {
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));
  const currentCats = new Set(current.categories.map((c) => c.toLowerCase()));

  return allPosts
    .filter((candidate) => candidate.slug !== current.slug)
    .map((candidate) => {
      let score = 0;
      for (const tag of candidate.tags) {
        if (currentTags.has(tag.toLowerCase())) score += 4;
      }
      for (const cat of candidate.categories) {
        if (currentCats.has(cat.toLowerCase())) score += 3;
      }
      return { post: candidate, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(b.post.date).getTime() - new Date(a.post.date).getTime(),
    )
    .slice(0, limitCount)
    .map((entry) => entry.post);
}

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export function splitHighlightSegments(
  text: string,
  rawQuery: string,
): HighlightSegment[] {
  const tokens = rawQuery
    .trim()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  if (!text || tokens.length === 0) {
    return [{ text, highlighted: false }];
  }

  const escaped = tokens
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const tokenLowerSet = new Set(tokens.map((t) => t.toLowerCase()));

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: tokenLowerSet.has(part.toLowerCase()),
    }));
}

export interface ArticleImageItem {
  src: string;
  alt: string;
}

export function extractArticleImages(markdown: string): ArticleImageItem[] {
  const images: ArticleImageItem[] = [];
  const seen = new Set<string>();
  const stripped = markdown.replace(/```[\s\S]*?```/g, '');
  const imgRegex = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(stripped)) !== null) {
    const alt = match[1].trim() || '文章配图';
    const src = match[2].trim();
    if (!src || seen.has(src)) continue;
    seen.add(src);
    images.push({ src, alt });
  }
  return images;
}

export interface HeatmapCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  posts: BlogPost[];
}

export interface ActivityHeatmapData {
  year: number;
  availableYears: number[];
  totalPostsInYear: number;
  activeDays: number;
  weeks: Array<Array<HeatmapCell | null>>;
}

export function buildActivityHeatmap(
  posts: BlogPost[],
  selectedYear?: number,
): ActivityHeatmapData {
  const yearSet = new Set<number>();
  const postsByDay = new Map<string, BlogPost[]>();

  for (const post of posts) {
    const d = new Date(post.date);
    if (Number.isNaN(d.getTime())) continue;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${day}`;
    yearSet.add(y);
    const list = postsByDay.get(key) || [];
    list.push(post);
    postsByDay.set(key, list);
  }

  const availableYears = [...yearSet].sort((a, b) => b - a);
  const year =
    selectedYear && yearSet.has(selectedYear)
      ? selectedYear
      : availableYears[0] || new Date().getFullYear();

  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);
  const startDayOfWeek = jan1.getDay(); // 0 = Sun

  const weeks: Array<Array<HeatmapCell | null>> = [];
  let currentWeek: Array<HeatmapCell | null> = Array.from(
    { length: startDayOfWeek },
    () => null,
  );

  let totalPostsInYear = 0;
  let activeDays = 0;

  for (
    let cursor = new Date(jan1.getTime());
    cursor <= dec31;
    cursor.setDate(cursor.getDate() + 1)
  ) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const day = String(cursor.getDate()).padStart(2, '0');
    const dateKey = `${y}-${m}-${day}`;
    const dayPosts = postsByDay.get(dateKey) || [];
    const count = dayPosts.length;
    if (count > 0) {
      totalPostsInYear += count;
      activeDays += 1;
    }
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;

    currentWeek.push({
      date: dateKey,
      count,
      level,
      posts: dayPosts,
    });

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return {
    year,
    availableYears: availableYears.length > 0 ? availableYears : [year],
    totalPostsInYear,
    activeDays,
    weeks,
  };
}

export interface CategoryWordStat {
  name: string;
  postCount: number;
  wordCount: number;
  percentage: number;
  theme: CategoryTheme;
}

export function buildCategoryWordStats(posts: BlogPost[]): CategoryWordStat[] {
  const map = new Map<string, { postCount: number; wordCount: number }>();
  let totalWords = 0;

  for (const post of posts) {
    const primaryCat = post.categories[0] || '未分类';
    const existing = map.get(primaryCat) || { postCount: 0, wordCount: 0 };
    existing.postCount += 1;
    existing.wordCount += post.wordCount;
    map.set(primaryCat, existing);
    totalWords += post.wordCount;
  }

  return [...map.entries()]
    .map(([name, stat]) => ({
      name,
      postCount: stat.postCount,
      wordCount: stat.wordCount,
      percentage:
        totalWords > 0 ? Math.round((stat.wordCount / totalWords) * 1000) / 10 : 0,
      theme: getCategoryTheme(name),
    }))
    .sort((a, b) => b.wordCount - a.wordCount);
}

const LANGUAGE_LABELS: Record<string, string> = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  tsx: 'TSX',
  jsx: 'JSX',
  bash: 'Bash',
  sh: 'Shell',
  shell: 'Shell',
  zsh: 'Zsh',
  json: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  java: 'Java',
  python: 'Python',
  py: 'Python',
  html: 'HTML',
  xml: 'XML',
  css: 'CSS',
  scss: 'SCSS',
  sql: 'SQL',
  nginx: 'Nginx',
  conf: 'Config',
  ini: 'Config',
  md: 'Markdown',
  markdown: 'Markdown',
  dockerfile: 'Dockerfile',
  go: 'Go',
  rust: 'Rust',
  c: 'C',
  cpp: 'C++',
  plaintext: 'Plain Text',
  text: 'Plain Text',
};

export function detectCodeLanguageLabel(className?: string): string {
  if (!className) return 'CODE';
  const match = className.match(/language-([a-zA-Z0-9_+-]+)/i);
  if (!match) return 'CODE';
  const raw = match[1].toLowerCase();
  return LANGUAGE_LABELS[raw] || 'CODE';
}
