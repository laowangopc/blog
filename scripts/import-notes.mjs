import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  getPlatformDisplayLabel,
  parseImportedNoteFile,
  serializeImportedNoteToMarkdown,
} from '../src/lib/noteImporter';

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const IMPORTED_IMAGES_DIR = path.join(ROOT, 'public', 'images', 'imported');

const SUPPORTED_NOTE_EXTS = new Set([
  '.md',
  '.markdown',
  '.opml',
  '.html',
  '.htm',
  '.txt',
]);

const CONTENT_TYPE_TO_EXT = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'image/avif': '.avif',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 10000;

function printUsage() {
  console.log(`
LaoWangOPC Blog 批量迁移工具（支持语雀 / 幕布 / 有道云笔记）

用法:
  npm run import-notes -- --source <导出文件夹路径> [选项]

选项:
  --source <dir>          导出的本地文件夹路径（递归扫描 .md / .opml / .html / .txt）
  --category <name>       默认专栏名称（默认：子文件夹名，根目录回退为“技术笔记”）
  --force-category        强制所有文件统一使用 --category 专栏，忽略子文件夹名
  --tags "标签1,标签2"     为本次导入的文章统一追加标签
  --heading-depth <0|1|2> 幕布 OPML 前 N 级节点转 Markdown 标题（默认 2）
  --skip-download         跳过外链图片下载（仍会复制本地相对路径配图）
  --overwrite             若 Slug 已存在则覆盖已有文章
  --dry-run               仅分析并打印迁移报告，不写入任何文件
  --help                  显示本帮助信息
`);
}

function parseCliArgs(argv) {
  const opts = {
    source: '',
    category: '技术笔记',
    forceCategory: false,
    tags: [],
    headingDepth: 2,
    skipDownload: false,
    overwrite: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--skip-download') {
      opts.skipDownload = true;
    } else if (arg === '--overwrite') {
      opts.overwrite = true;
    } else if (arg === '--force-category') {
      opts.forceCategory = true;
    } else if (arg === '--source' && argv[i + 1]) {
      opts.source = argv[++i];
    } else if (arg.startsWith('--source=')) {
      opts.source = arg.slice('--source='.length);
    } else if (arg === '--category' && argv[i + 1]) {
      opts.category = argv[++i];
    } else if (arg.startsWith('--category=')) {
      opts.category = arg.slice('--category='.length);
    } else if (arg === '--tags' && argv[i + 1]) {
      opts.tags = argv[++i]
        .split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg.startsWith('--tags=')) {
      opts.tags = arg
        .slice('--tags='.length)
        .split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === '--heading-depth' && argv[i + 1]) {
      opts.headingDepth = Math.max(0, Math.min(3, Number(argv[++i]) || 2));
    } else if (arg.startsWith('--heading-depth=')) {
      opts.headingDepth = Math.max(
        0,
        Math.min(3, Number(arg.slice('--heading-depth='.length)) || 2),
      );
    } else if (!arg.startsWith('-') && !opts.source) {
      opts.source = arg;
    }
  }

  return opts;
}

function collectNoteFiles(dir, out = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectNoteFiles(fullPath, out);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_NOTE_EXTS.has(ext)) {
        out.push(fullPath);
      }
    }
  }
  return out;
}

function isBlockedPrivateHost(hostname) {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '[::1]' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (/^127\./.test(lower)) return true;
  if (/^10\./.test(lower)) return true;
  if (/^192\.168\./.test(lower)) return true;
  if (/^169\.254\./.test(lower)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(lower)) return true;
  return false;
}

function shortHash(input) {
  return crypto.createHash('sha1').update(input).digest('hex').slice(0, 10);
}

function inferImageExtension(urlOrPath, contentType = '') {
  const ctBase = contentType.split(';')[0].trim().toLowerCase();
  if (CONTENT_TYPE_TO_EXT[ctBase]) {
    return CONTENT_TYPE_TO_EXT[ctBase];
  }
  try {
    const pathname = /^https?:\/\//i.test(urlOrPath)
      ? new URL(urlOrPath).pathname
      : urlOrPath;
    const ext = path.extname(pathname).toLowerCase();
    if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif'].includes(ext)) {
      return ext === '.jpeg' ? '.jpg' : ext;
    }
  } catch {
    // ignore URL parse error
  }
  return '.png';
}

async function archiveImageTarget({
  rawUrl,
  noteFilePath,
  sourceRoot,
  slug,
  skipDownload,
  dryRun,
}) {
  const cleanUrl = rawUrl.replace(/^<|>$/g, '').trim();
  if (!cleanUrl || cleanUrl.startsWith('/images/') || cleanUrl.startsWith('data:image/')) {
    return { nextUrl: cleanUrl, action: 'unchanged' };
  }

  // Case 1: Remote http(s) image
  if (/^https?:\/\//i.test(cleanUrl)) {
    if (skipDownload || dryRun) {
      return {
        nextUrl: cleanUrl,
        action: skipDownload ? 'skipped-remote' : 'dry-run-remote',
      };
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(cleanUrl);
    } catch {
      return { nextUrl: cleanUrl, action: 'failed-remote' };
    }

    if (isBlockedPrivateHost(parsedUrl.hostname)) {
      return { nextUrl: cleanUrl, action: 'blocked-host' };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; LaoWangOPC-NoteImporter/1.0)',
          Referer: '',
        },
      });
      if (!response.ok) {
        return { nextUrl: cleanUrl, action: 'failed-remote' };
      }

      const contentType = response.headers.get('content-type') || '';
      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
        return { nextUrl: cleanUrl, action: 'failed-remote' };
      }

      const ext = inferImageExtension(cleanUrl, contentType);
      const destName = `${slug}-${shortHash(cleanUrl)}${ext}`;
      fs.mkdirSync(IMPORTED_IMAGES_DIR, { recursive: true });
      fs.writeFileSync(path.join(IMPORTED_IMAGES_DIR, destName), Buffer.from(arrayBuffer));
      return {
        nextUrl: `/images/imported/${destName}`,
        action: 'downloaded-remote',
      };
    } catch {
      return { nextUrl: cleanUrl, action: 'failed-remote' };
    } finally {
      clearTimeout(timer);
    }
  }

  // Case 2: Local relative image file inside sourceRoot
  let decodedRel = cleanUrl;
  try {
    decodedRel = decodeURIComponent(cleanUrl);
  } catch {
    decodedRel = cleanUrl;
  }

  const candidatePaths = [
    path.resolve(path.dirname(noteFilePath), decodedRel),
    path.resolve(sourceRoot, decodedRel.replace(/^\/+/, '')),
  ];

  const resolvedSourceRoot = path.resolve(sourceRoot);
  const matchedPath = candidatePaths.find((candidate) => {
    const isInsideSource =
      candidate === resolvedSourceRoot ||
      candidate.startsWith(`${resolvedSourceRoot}${path.sep}`);
    return isInsideSource && fs.existsSync(candidate) && fs.statSync(candidate).isFile();
  });

  if (!matchedPath) {
    return { nextUrl: cleanUrl, action: 'missing-local' };
  }

  const ext = inferImageExtension(matchedPath);
  const destName = `${slug}-${shortHash(matchedPath)}${ext}`;
  if (!dryRun) {
    fs.mkdirSync(IMPORTED_IMAGES_DIR, { recursive: true });
    fs.copyFileSync(matchedPath, path.join(IMPORTED_IMAGES_DIR, destName));
  }

  return {
    nextUrl: `/images/imported/${destName}`,
    action: dryRun ? 'dry-run-local' : 'copied-local',
  };
}

async function rewriteMarkdownImages({
  markdown,
  noteFilePath,
  sourceRoot,
  slug,
  skipDownload,
  dryRun,
}) {
  const imgRegex = /!\[([^\]]*)\]\(([^)\s]+)(\s+["'][^"']*["'])?\)/g;
  const matches = Array.from(markdown.matchAll(imgRegex));
  if (matches.length === 0) {
    return {
      markdown,
      stats: { copied: 0, downloaded: 0, failed: 0, skipped: 0 },
    };
  }

  const stats = { copied: 0, downloaded: 0, failed: 0, skipped: 0 };
  let result = '';
  let lastIndex = 0;

  for (const match of matches) {
    const full = match[0];
    const alt = match[1] || '';
    const rawUrl = match[2] || '';
    const titlePart = match[3] || '';
    const start = match.index ?? 0;

    result += markdown.slice(lastIndex, start);

    const archived = await archiveImageTarget({
      rawUrl,
      noteFilePath,
      sourceRoot,
      slug,
      skipDownload,
      dryRun,
    });

    if (archived.action === 'copied-local' || archived.action === 'dry-run-local') {
      stats.copied += 1;
    } else if (archived.action === 'downloaded-remote') {
      stats.downloaded += 1;
    } else if (archived.action === 'failed-remote' || archived.action === 'missing-local') {
      stats.failed += 1;
    } else if (archived.action === 'skipped-remote' || archived.action === 'dry-run-remote') {
      stats.skipped += 1;
    }

    result += `![${alt}](${archived.nextUrl}${titlePart})`;
    lastIndex = start + full.length;
  }

  result += markdown.slice(lastIndex);
  return { markdown: result, stats };
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help || !opts.source) {
    printUsage();
    process.exit(opts.help ? 0 : 1);
  }

  const sourceRoot = path.resolve(ROOT, opts.source);
  if (!fs.existsSync(sourceRoot) || !fs.statSync(sourceRoot).isDirectory()) {
    console.error(`错误：找不到源目录 ${sourceRoot}`);
    process.exit(1);
  }

  const noteFiles = collectNoteFiles(sourceRoot).sort();
  if (noteFiles.length === 0) {
    console.log(`在 ${sourceRoot} 中未发现可导入的 .md / .opml / .html / .txt 文件。`);
    return;
  }

  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const existingSlugs = new Set(
    fs
      .readdirSync(POSTS_DIR)
      .filter((f) => f.endsWith('.md'))
      .map((f) => f.replace(/\.md$/, '')),
  );

  console.log(
    `\n扫描到 ${noteFiles.length} 篇待迁移笔记（模式：${opts.dryRun ? 'Dry-Run 预览' : '正式写入'}）\n`,
  );

  let importedCount = 0;
  let totalLocalCopied = 0;
  let totalRemoteDownloaded = 0;
  let totalImageWarnings = 0;

  for (const filePath of noteFiles) {
    const relPath = path.relative(sourceRoot, filePath);
    const parentDir = path.dirname(relPath);
    const inferredCategory =
      !opts.forceCategory && parentDir && parentDir !== '.'
        ? parentDir.split(path.sep)[0]
        : opts.category;

    const raw = fs.readFileSync(filePath, 'utf8');
    const draft = parseImportedNoteFile(path.basename(filePath), raw, {
      defaultCategory: inferredCategory,
      defaultTags: opts.tags,
      opmlHeadingDepth: opts.headingDepth,
      existingSlugs: opts.overwrite ? undefined : existingSlugs,
    });

    // Preserve file modified time if note had no frontmatter date
    const stat = fs.statSync(filePath);
    if (!/^---\r?\n[\s\S]*?date:/m.test(raw)) {
      draft.date = stat.mtime.toISOString();
    }

    const imgRes = await rewriteMarkdownImages({
      markdown: draft.content,
      noteFilePath: filePath,
      sourceRoot,
      slug: draft.slug,
      skipDownload: opts.skipDownload,
      dryRun: opts.dryRun,
    });
    draft.content = imgRes.markdown;

    totalLocalCopied += imgRes.stats.copied;
    totalRemoteDownloaded += imgRes.stats.downloaded;
    totalImageWarnings += imgRes.stats.failed;

    const finalMarkdown = serializeImportedNoteToMarkdown(draft);
    const destPath = path.join(POSTS_DIR, `${draft.slug}.md`);

    if (!opts.dryRun) {
      fs.writeFileSync(destPath, finalMarkdown, 'utf8');
    }
    existingSlugs.add(draft.slug);
    importedCount += 1;

    const platformLabel = getPlatformDisplayLabel(draft.sourcePlatform);
    console.log(
      `  ✓ [${platformLabel}] ${relPath} -> content/posts/${draft.slug}.md (专栏: ${draft.categories.join('/')} · ${draft.wordCount}字 · 本地图片:${imgRes.stats.copied} · 下载外链:${imgRes.stats.downloaded}${imgRes.stats.failed > 0 ? ` · 失败:${imgRes.stats.failed}` : ''})`,
    );
  }

  console.log(`\n----------------------------------------`);
  console.log(
    `${opts.dryRun ? '预览完成' : '迁移完成'}：共处理 ${importedCount} 篇文章，转存本地图片 ${totalLocalCopied} 张，下载外链图片 ${totalRemoteDownloaded} 张${totalImageWarnings > 0 ? `，${totalImageWarnings} 张图片未能自动获取（保留原链接）` : ''}。`,
  );

  if (!opts.dryRun) {
    console.log('正在重新生成 RSS (public/rss.xml) 与 Sitemap (public/sitemap.xml)...');
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'generate-feeds.mjs')], {
      cwd: ROOT,
      stdio: 'inherit',
    });
  }
}

void main();
