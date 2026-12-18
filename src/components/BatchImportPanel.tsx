import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  ClipboardPaste,
  CloudUpload,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileUp,
  FolderInput,
  LogIn,
  Square,
  Terminal,
  Trash2,
  Upload,
} from 'lucide-react';
import { useBlog } from '../lib/blogStore';
import {
  MAX_CATEGORIES,
  MAX_CONTENT_LEN,
  MAX_TAGS,
  MAX_TITLE_LEN,
  isValidSlug,
  sanitizeSlug,
  sanitizeTaxonomyList,
} from '../lib/firebase';
import {
  getPlatformDisplayLabel,
  parseImportedNoteFile,
  serializeImportedNoteToMarkdown,
  type ImportedNoteDraft,
} from '../lib/noteImporter';
import { SpotlightCard } from './SpotlightCard';
import { useToast } from './ToastProvider';

interface BatchImportPanelProps {
  onLoadIntoEditor?: (draft: ImportedNoteDraft) => void;
}

const ACCEPTED_EXTENSIONS = '.md,.markdown,.opml,.html,.htm,.txt';
const CLI_COMMAND_EXAMPLE =
  'npm run import-notes -- --source ./my-notes --category "技术笔记"';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function BatchImportPanel({ onLoadIntoEditor }: BatchImportPanelProps) {
  const { isAdmin, postBySlug, saveCloudPost, signInWithGoogle } = useBlog();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState<ImportedNoteDraft[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [inspectorMode, setInspectorMode] = useState<'preview' | 'markdown'>('preview');
  const [isDragging, setIsDragging] = useState(false);

  const [defaultCategory, setDefaultCategory] = useState('技术笔记');
  const [defaultTagsText, setDefaultTagsText] = useState('');
  const [opmlHeadingDepth, setOpmlHeadingDepth] = useState(2);

  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteFileName, setPasteFileName] = useState('未命名笔记.md');
  const [pasteText, setPasteText] = useState('');

  const [batchPublishing, setBatchPublishing] = useState(false);
  const [cliCopied, setCliCopied] = useState(false);

  const existingSlugs = useMemo(() => {
    const set = new Set<string>(postBySlug.keys());
    for (const item of items) {
      set.add(item.slug);
    }
    return set;
  }, [postBySlug, items]);

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeId) || items[0] || null,
    [items, activeId],
  );

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds],
  );

  const ingestFileList = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    const parsedDefaultTags = sanitizeTaxonomyList(defaultTagsText, MAX_TAGS);
    const workingSlugs = new Set<string>(existingSlugs);
    const created: ImportedNoteDraft[] = [];

    for (const file of fileArray) {
      try {
        const text = await file.text();
        const draft = parseImportedNoteFile(file.name, text, {
          defaultCategory: defaultCategory.trim() || '技术笔记',
          defaultTags: parsedDefaultTags,
          opmlHeadingDepth,
          existingSlugs: workingSlugs,
        });
        workingSlugs.add(draft.slug);
        created.push(draft);
      } catch {
        showToast(`读取文件失败：${file.name}`, 'info');
      }
    }

    if (created.length === 0) return;

    setItems((prev) => [...created, ...prev]);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const item of created) next.add(item.id);
      return next;
    });
    setActiveId(created[0].id);
    showToast(`已解析 ${created.length} 篇笔记，可预览微调后批量发布或导出`, 'success');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void ingestFileList(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void ingestFileList(e.dataTransfer.files);
    }
  };

  const handleIngestPasted = () => {
    if (!pasteText.trim()) {
      showToast('请先粘贴 Markdown、幕布 OPML 或 HTML 原文', 'info');
      return;
    }
    const workingSlugs = new Set<string>(existingSlugs);
    const draft = parseImportedNoteFile(
      pasteFileName.trim() || 'pasted-note.md',
      pasteText,
      {
        defaultCategory: defaultCategory.trim() || '技术笔记',
        defaultTags: sanitizeTaxonomyList(defaultTagsText, MAX_TAGS),
        opmlHeadingDepth,
        existingSlugs: workingSlugs,
      },
    );
    setItems((prev) => [draft, ...prev]);
    setSelectedIds((prev) => new Set(prev).add(draft.id));
    setActiveId(draft.id);
    setPasteText('');
    setPasteOpen(false);
    showToast(`已解析「${draft.title}」并加入导入队列`, 'success');
  };

  const updateItem = (
    id: string,
    updater: (item: ImportedNoteDraft) => ImportedNoteDraft,
  ) => {
    setItems((prev) => prev.map((item) => (item.id === id ? updater(item) : item)));
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((item) => item.id)));
    }
  };

  const handleApplyBatchTaxonomy = () => {
    if (items.length === 0) return;
    const cats = sanitizeTaxonomyList(defaultCategory, MAX_CATEGORIES);
    const tags = sanitizeTaxonomyList(defaultTagsText, MAX_TAGS);
    setItems((prev) =>
      prev.map((item) =>
        selectedIds.has(item.id)
          ? {
              ...item,
              categories: cats.length > 0 ? cats : item.categories,
              tags: tags.length > 0 ? Array.from(new Set([...item.tags, ...tags])).slice(0, MAX_TAGS) : item.tags,
            }
          : item,
      ),
    );
    showToast('已将默认专栏与标签应用到选中笔记', 'success');
  };

  const handleDownloadSingleMd = (item: ImportedNoteDraft) => {
    const md = serializeImportedNoteToMarkdown(item);
    triggerDownload(`${item.slug}.md`, md, 'text/markdown;charset=utf-8');
    showToast(`已下载 ${item.slug}.md`, 'success');
  };

  const handleCopySingleMd = async (item: ImportedNoteDraft) => {
    try {
      await navigator.clipboard.writeText(serializeImportedNoteToMarkdown(item));
      showToast('已复制带 Frontmatter 的标准 Markdown', 'success');
    } catch {
      showToast('浏览器限制了剪贴板访问', 'info');
    }
  };

  const handleDownloadSelectedBundle = () => {
    if (selectedItems.length === 0) {
      showToast('请先勾选需要导出的笔记', 'info');
      return;
    }
    const bundle = {
      exportedAt: new Date().toISOString(),
      targetDir: 'content/posts/',
      total: selectedItems.length,
      files: selectedItems.map((item) => ({
        fileName: `${item.slug}.md`,
        slug: item.slug,
        title: item.title,
        sourcePlatform: item.sourcePlatform,
        markdown: serializeImportedNoteToMarkdown(item),
      })),
    };
    triggerDownload(
      `LaoWangOPC-imported-${selectedItems.length}-posts.json`,
      JSON.stringify(bundle, null, 2),
      'application/json;charset=utf-8',
    );
    showToast(`已打包导出 ${selectedItems.length} 篇标准文章数据`, 'success');
  };

  const handleDownloadSelectedMarkdownFiles = () => {
    if (selectedItems.length === 0) {
      showToast('请先勾选需要下载的笔记', 'info');
      return;
    }
    selectedItems.forEach((item, index) => {
      window.setTimeout(() => {
        triggerDownload(
          `${item.slug}.md`,
          serializeImportedNoteToMarkdown(item),
          'text/markdown;charset=utf-8',
        );
      }, index * 180);
    });
    showToast(`开始下载 ${selectedItems.length} 个 .md 文件`, 'success');
  };

  const handleBatchPublishCloud = async () => {
    if (!isAdmin) {
      showToast('需要登录博主管理员账号才能一键发布到云端', 'info');
      return;
    }
    if (selectedItems.length === 0) {
      showToast('请先勾选需要发布的笔记', 'info');
      return;
    }

    setBatchPublishing(true);
    let successCount = 0;
    let failCount = 0;

    for (const item of selectedItems) {
      const cleanSlug = sanitizeSlug(item.slug);
      if (!isValidSlug(cleanSlug) || !item.title.trim() || !item.content.trim()) {
        failCount += 1;
        updateItem(item.id, (prev) => ({
          ...prev,
          status: 'error',
          errorMessage: '标题、正文或 Slug 格式不符合要求。',
        }));
        continue;
      }

      updateItem(item.id, (prev) => ({
        ...prev,
        status: 'publishing',
        errorMessage: undefined,
      }));

      try {
        await saveCloudPost({
          slug: cleanSlug,
          title: item.title.trim().slice(0, MAX_TITLE_LEN),
          content: item.content.trim().slice(0, MAX_CONTENT_LEN),
          categories:
            item.categories.length > 0 ? item.categories.slice(0, MAX_CATEGORIES) : ['技术笔记'],
          tags: item.tags.slice(0, MAX_TAGS),
          published: item.published,
        });
        successCount += 1;
        updateItem(item.id, (prev) => ({
          ...prev,
          slug: cleanSlug,
          status: 'published',
          errorMessage: undefined,
        }));
      } catch (err) {
        failCount += 1;
        updateItem(item.id, (prev) => ({
          ...prev,
          status: 'error',
          errorMessage: err instanceof Error ? err.message : '云端发布失败',
        }));
      }
    }

    setBatchPublishing(false);
    if (failCount === 0) {
      showToast(`已成功批量发布 ${successCount} 篇文章到云端`, 'success');
    } else {
      showToast(`完成：成功 ${successCount} 篇，失败 ${failCount} 篇`, 'info');
    }
  };

  const handleCopyCliCommand = async () => {
    try {
      await navigator.clipboard.writeText(CLI_COMMAND_EXAMPLE);
      setCliCopied(true);
      showToast('已复制本地批量迁移命令', 'success');
      window.setTimeout(() => setCliCopied(false), 1800);
    } catch {
      showToast('复制失败，请手动选中复制', 'info');
    }
  };

  return (
    <section className="space-y-6" aria-label="多平台笔记批量导入中心">
      {/* Top Batch Defaults Bar */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-300/80 pb-5 md:grid-cols-12 md:items-end dark:border-[#1B2742]">
        <div className="space-y-1.5 md:col-span-3">
          <label
            htmlFor="batch-default-category"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            默认归属专栏
          </label>
          <input
            id="batch-default-category"
            type="text"
            value={defaultCategory}
            onChange={(e) => setDefaultCategory(e.target.value)}
            placeholder="例如：技术笔记"
            className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
          />
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <label
            htmlFor="batch-default-tags"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            统一追加标签（逗号分隔）
          </label>
          <input
            id="batch-default-tags"
            type="text"
            value={defaultTagsText}
            onChange={(e) => setDefaultTagsText(e.target.value)}
            placeholder="例如：笔记迁移, 架构"
            className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
          />
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <label
            htmlFor="opml-heading-depth"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            幕布 OPML 大纲转标题层级
          </label>
          <select
            id="opml-heading-depth"
            value={opmlHeadingDepth}
            onChange={(e) => setOpmlHeadingDepth(Number(e.target.value))}
            className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
          >
            <option value={2}>前 2 级转为 ## / ###（推荐，自动生成目录）</option>
            <option value={1}>仅第 1 级转为 ##，其余保留列表</option>
            <option value={0}>全部保留为嵌套无序列表</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:col-span-3 md:justify-end">
          <button
            type="button"
            onClick={() => setPasteOpen((prev) => !prev)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-3.5 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span>{pasteOpen ? '收起粘贴框' : '粘贴原文导入'}</span>
          </button>
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleApplyBatchTaxonomy}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-3.5 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
            >
              <span>应用到已选</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional Quick Paste Drawer */}
      {pasteOpen && (
        <SpotlightCard className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-slate-100">
              粘贴语雀 / 有道云 / 幕布导出源码
            </h3>
            <input
              type="text"
              aria-label="粘贴内容的文件名提示"
              value={pasteFileName}
              onChange={(e) => setPasteFileName(e.target.value)}
              placeholder="例如：架构笔记.opml 或 部署记录.html"
              className="h-9 w-full sm:w-64 rounded-lg border border-slate-300/90 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
            />
          </div>
          <textarea
            rows={6}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            aria-label="粘贴待转换笔记原文"
            placeholder="直接粘贴 Markdown、幕布 OPML XML 或有道云 HTML 内容，点击解析即可自动清洗并加入队列…"
            className="w-full rounded-lg border border-slate-300/90 bg-white p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPasteOpen(false)}
              className="inline-flex h-9 items-center rounded-lg px-3 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleIngestPasted}
              className="cyber-chamfer inline-flex h-9 items-center gap-1.5 bg-[#090D16] px-4 text-xs font-semibold text-white hover:bg-[#007C91] dark:bg-[#00F0FF] dark:text-[#05070D]"
            >
              <FolderInput className="h-3.5 w-3.5" />
              <span>解析并加入队列</span>
            </button>
          </div>
        </SpotlightCard>
      )}

      {/* Drag & Drop File Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl border border-dashed p-6 sm:p-8 text-center transition-colors ${
          isDragging
            ? 'border-[#007C91] bg-[#007C91]/10 dark:border-[#00F0FF] dark:bg-[#00F0FF]/10'
            : 'border-slate-300 bg-white/80 hover:border-[#007C91]/60 dark:border-[#233658] dark:bg-[#0B101E]/75 dark:hover:border-[#00F0FF]/55'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleFileChange}
          aria-label="选择多个笔记文件进行批量导入"
          className="sr-only"
          data-testid="batch-import-file-input"
        />

        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300/90 bg-slate-50 text-[#007C91] dark:border-[#1F3254] dark:bg-[#080D18] dark:text-[#00F0FF]">
            <Upload className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
              拖拽多个历史笔记文件到这里，或点击批量选择
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              自动识别 语雀 (.md) · 幕布 (.opml / .html) · 有道云笔记 (.md / .html)，自动清除隐藏锚点、转换大纲层级、生成合规 URL Slug 并检测防盗链图片。
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="cyber-chamfer inline-flex h-10 items-center gap-2 bg-[#090D16] px-5 text-xs font-semibold text-white hover:bg-[#007C91] whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
            >
              <FileUp className="h-4 w-4" />
              <span>选择笔记文件（支持多选）</span>
            </button>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              支持 .md / .opml / .html / .txt
            </span>
          </div>
        </div>
      </div>

      {/* Populated Queue + Live Inspector */}
      {items.length > 0 && activeItem && (
        <div className="space-y-4">
          {/* Queue Summary & Bulk Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-300/85 bg-white/90 px-4 py-3 dark:border-[#1F3254] dark:bg-[#0B101E]/90">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={handleToggleSelectAll}
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-[#007C91] dark:text-slate-200 dark:hover:text-[#00F0FF]"
              >
                {selectedIds.size === items.length ? (
                  <CheckSquare className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />
                ) : (
                  <Square className="h-4 w-4 text-slate-400" />
                )}
                <span>全选</span>
              </button>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                队列共 {items.length} 篇 · 已选 {selectedItems.length} 篇
              </span>
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setSelectedIds(new Set());
                  setActiveId(null);
                }}
                className="text-slate-500 hover:text-[#C91865] dark:text-slate-400 dark:hover:text-[#FF2A85]"
              >
                清空队列
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSelectedMarkdownFiles}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-3 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>下载 .md 文件</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSelectedBundle}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-3 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>打包导出 JSON</span>
              </button>

              {isAdmin ? (
                <button
                  type="button"
                  disabled={batchPublishing || selectedItems.length === 0}
                  onClick={() => void handleBatchPublishCloud()}
                  className="cyber-chamfer inline-flex h-9 items-center gap-1.5 bg-[#090D16] px-4 text-xs font-semibold text-white hover:bg-[#007C91] disabled:opacity-50 whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
                >
                  <CloudUpload className="h-3.5 w-3.5" />
                  <span>
                    {batchPublishing
                      ? '批量发布中…'
                      : `一键发布到云端（${selectedItems.length}）`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="cyber-chamfer inline-flex h-9 items-center gap-1.5 bg-[#090D16] px-4 text-xs font-semibold text-white hover:bg-[#007C91] whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>登录博主账号以云端发布</span>
                </button>
              )}
            </div>
          </div>

          {/* 2-Column Split Workbench */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Queue List */}
            <div className="lg:col-span-5 space-y-2 max-h-[640px] overflow-y-auto cyber-code-scroll pr-1">
              {items.map((item) => {
                const isSelected = selectedIds.has(item.id);
                const isActive = activeItem.id === item.id;
                const slugValid = isValidSlug(sanitizeSlug(item.slug));

                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      isActive
                        ? 'border-[#007C91] bg-[#007C91]/6 dark:border-[#00F0FF] dark:bg-[#00F0FF]/8'
                        : 'border-slate-300/80 bg-white/85 hover:border-slate-400 dark:border-[#1B2742] dark:bg-[#0B101E]/85 dark:hover:border-[#2C426B]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        aria-label={`勾选 ${item.title}`}
                        onClick={() => handleToggleSelect(item.id)}
                        className="mt-0.5 shrink-0 text-slate-400 hover:text-[#007C91] dark:hover:text-[#00F0FF]"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveId(item.id)}
                        className="min-w-0 flex-1 text-left space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-slate-950 dark:text-slate-100">
                            {item.title}
                          </span>
                          <span
                            className={`shrink-0 font-mono text-[11px] font-medium ${
                              item.status === 'published'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : item.status === 'error'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : item.status === 'publishing'
                                    ? 'text-[#007C91] dark:text-[#00F0FF]'
                                    : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {item.status === 'published'
                              ? '已发布'
                              : item.status === 'error'
                                ? '失败'
                                : item.status === 'publishing'
                                  ? '发布中'
                                  : '待处理'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          <span>{getPlatformDisplayLabel(item.sourcePlatform)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.wordCount} 字</span>
                          <span aria-hidden="true">·</span>
                          <span className={slugValid ? '' : 'text-rose-500'}>
                            /{item.slug}
                          </span>
                        </div>

                        {item.warnings.length > 0 && (
                          <div className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {item.imageReport.hotlinkUrls.length > 0
                                ? `含 ${item.imageReport.hotlinkUrls.length} 张防盗链外链图`
                                : item.warnings[0]}
                            </span>
                          </div>
                        )}

                        {item.errorMessage && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400">
                            {item.errorMessage}
                          </p>
                        )}
                      </button>

                      <button
                        type="button"
                        aria-label={`从队列移除 ${item.title}`}
                        onClick={() => handleRemoveItem(item.id)}
                        className="shrink-0 rounded p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Active Item Inspector */}
            <div className="lg:col-span-7 rounded-xl border border-slate-300/85 bg-white p-4 sm:p-5 space-y-4 dark:border-[#1F3254] dark:bg-[#0B101E]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-[#1B2742]">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    源文件：{activeItem.fileName} · 识别来源：{getPlatformDisplayLabel(activeItem.sourcePlatform)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onLoadIntoEditor && (
                    <button
                      type="button"
                      onClick={() => onLoadIntoEditor(activeItem)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300/90 px-2.5 text-xs font-medium text-slate-700 hover:border-[#007C91] hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:text-slate-200 dark:hover:border-[#00F0FF] dark:hover:text-[#00F0FF]"
                    >
                      <span>载入编辑器</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopySingleMd(activeItem)}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300/90 px-2.5 text-xs font-medium text-slate-700 hover:border-[#007C91] hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:text-slate-200 dark:hover:border-[#00F0FF] dark:hover:text-[#00F0FF]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>复制 .md</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSingleMd(activeItem)}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300/90 px-2.5 text-xs font-medium text-slate-700 hover:border-[#007C91] hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:text-slate-200 dark:hover:border-[#00F0FF] dark:hover:text-[#00F0FF]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>下载 .md</span>
                  </button>
                </div>
              </div>

              {/* Warnings Banner */}
              {activeItem.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 space-y-1 text-xs text-amber-800 dark:text-amber-300">
                  {activeItem.warnings.map((warning, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Metadata Fields */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    文章标题
                  </label>
                  <input
                    type="text"
                    maxLength={MAX_TITLE_LEN}
                    value={activeItem.title}
                    onChange={(e) =>
                      updateItem(activeItem.id, (prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-slate-300/90 bg-white px-3 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={activeItem.slug}
                    onChange={(e) =>
                      updateItem(activeItem.id, (prev) => ({
                        ...prev,
                        slug: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-slate-300/90 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    专栏（逗号分隔）
                  </label>
                  <input
                    type="text"
                    value={activeItem.categories.join(', ')}
                    onChange={(e) =>
                      updateItem(activeItem.id, (prev) => ({
                        ...prev,
                        categories: sanitizeTaxonomyList(e.target.value, MAX_CATEGORIES),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-slate-300/90 bg-white px-3 text-xs text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    标签（逗号分隔）
                  </label>
                  <input
                    type="text"
                    value={activeItem.tags.join(', ')}
                    onChange={(e) =>
                      updateItem(activeItem.id, (prev) => ({
                        ...prev,
                        tags: sanitizeTaxonomyList(e.target.value, MAX_TAGS),
                      }))
                    }
                    className="h-9 w-full rounded-lg border border-slate-300/90 bg-white px-3 text-xs text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                  />
                </div>
              </div>

              {/* Preview vs Raw Markdown Toggle */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300/80 p-0.5 dark:border-[#1F3254]">
                  <button
                    type="button"
                    onClick={() => setInspectorMode('preview')}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap ${
                      inspectorMode === 'preview'
                        ? 'bg-[#090D16] text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>渲染预览</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorMode('markdown')}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap ${
                      inspectorMode === 'markdown'
                        ? 'bg-[#090D16] text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    <span>编辑 Markdown</span>
                  </button>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={activeItem.published}
                    onChange={(e) =>
                      updateItem(activeItem.id, (prev) => ({
                        ...prev,
                        published: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 accent-[#00F0FF]"
                  />
                  <span>公开可见</span>
                </label>
              </div>

              {inspectorMode === 'preview' ? (
                <div className="max-h-[380px] overflow-y-auto cyber-code-scroll rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-[#1B2742] dark:bg-[#070C16]">
                  <div className="blog-prose">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                    >
                      {activeItem.content}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : (
                <textarea
                  rows={14}
                  value={activeItem.content}
                  aria-label="编辑转换后的 Markdown 正文"
                  onChange={(e) =>
                    updateItem(activeItem.id, (prev) => ({
                      ...prev,
                      content: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300/90 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Local CLI Migration Script Helper */}
      <SpotlightCard className="p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#007C91] dark:text-[#00F0FF]" />
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-slate-100">
              几十/上百篇历史归档？使用项目内置本地批处理脚本（自动抓图防盗链）
            </h3>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyCliCommand()}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300/90 bg-white px-3 text-xs font-medium text-slate-700 hover:border-[#007C91] hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-200 dark:hover:border-[#00F0FF] dark:hover:text-[#00F0FF]"
          >
            {cliCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{cliCopied ? '已复制' : '复制命令'}</span>
          </button>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          把从语雀、幕布、有道云笔记导出的整个文件夹放到本地，运行下方命令即可递归转换全部 <code className="font-mono">.md / .opml / .html</code>，自动把本地配图与防盗链外链图下载转存至 <code className="font-mono">public/images/imported/</code>，按子目录自动归类专栏写入 <code className="font-mono">content/posts/</code> 并自动更新 RSS 与 Sitemap：
        </p>

        <pre className="overflow-x-auto cyber-code-scroll rounded-lg border border-slate-200 bg-slate-950 px-4 py-3 font-mono text-xs text-cyan-300 dark:border-[#1F3254] dark:bg-[#060A13]">
          <code>{CLI_COMMAND_EXAMPLE}</code>
        </pre>

        <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
          <span>--dry-run 仅预览不写文件</span>
          <span>--skip-download 跳过外链图片下载</span>
          <span>--heading-depth=2 幕布标题层级</span>
          <span>--tags="语雀,归档" 统一追加标签</span>
        </div>
      </SpotlightCard>
    </section>
  );
}
