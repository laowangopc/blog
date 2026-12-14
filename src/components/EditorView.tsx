import { useEffect, useState, type FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Eye,
  FileEdit,
  LogIn,
  LogOut,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { formatDate } from '../lib/blog';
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
import { SpotlightCard } from './SpotlightCard';

interface EditorViewProps {
  initialSlug?: string;
  onNavigate: (path: string) => void;
}

export function EditorView({ initialSlug, onNavigate }: EditorViewProps) {
  const {
    user,
    isAdmin,
    posts,
    postBySlug,
    bookmarks,
    signInWithGoogle,
    signOutUser,
    saveCloudPost,
    deleteCloudPost,
  } = useBlog();

  const existing = initialSlug ? postBySlug.get(initialSlug) : undefined;

  const [slug, setSlug] = useState(existing?.slug || '');
  const [title, setTitle] = useState(existing?.title || '');
  const [categoriesText, setCategoriesText] = useState(
    existing?.categories.join(', ') || '前端',
  );
  const [tagsText, setTagsText] = useState(existing?.tags.join(', ') || '');
  const [content, setContent] = useState(
    existing?.content ||
      '## 概述\n\n在这里编写 Markdown 正文，支持代码高亮、表格与 GFM 语法。\n\n```ts\nconsole.log("Hello Cyber Blog");\n```\n',
  );
  const [published, setPublished] = useState(existing?.published ?? true);
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!initialSlug) return;
    const found = postBySlug.get(initialSlug);
    if (!found) return;
    setSlug(found.slug);
    setTitle(found.title);
    setCategoriesText(found.categories.join(', '));
    setTagsText(found.tags.join(', '));
    setContent(found.content);
    setPublished(found.published ?? true);
  }, [initialSlug, postBySlug]);

  const handleLoadPost = (targetSlug: string) => {
    const found = postBySlug.get(targetSlug);
    if (!found) return;
    setSlug(found.slug);
    setTitle(found.title);
    setCategoriesText(found.categories.join(', '));
    setTagsText(found.tags.join(', '));
    setContent(found.content);
    setPublished(found.published ?? true);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleResetNew = () => {
    const autoSlug = `post-${Date.now().toString(36)}`;
    setSlug(autoSlug);
    setTitle('');
    setCategoriesText('前端');
    setTagsText('');
    setContent('## 正文\n\n');
    setPublished(true);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    const cleanSlug = sanitizeSlug(slug || title || `post-${Date.now().toString(36)}`);
    if (!isValidSlug(cleanSlug)) {
      setErrorMessage('文章 Slug 需为 2-80 位字母、数字、下划线或连字符。');
      return;
    }
    if (!title.trim() || !content.trim()) {
      setErrorMessage('请填写文章标题与 Markdown 正文。');
      return;
    }

    setSaving(true);
    try {
      await saveCloudPost({
        slug: cleanSlug,
        title: title.trim(),
        content: content.trim(),
        categories: sanitizeTaxonomyList(categoriesText, MAX_CATEGORIES),
        tags: sanitizeTaxonomyList(tagsText, MAX_TAGS),
        published,
      });
      setSlug(cleanSlug);
      setStatusMessage(published ? '已发布到云端数据库。' : '已保存为云端草稿。');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '保存失败，请稍后重试。');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!slug || postBySlug.get(slug)?.source !== 'cloud') return;
    setSaving(true);
    setErrorMessage(null);
    try {
      await deleteCloudPost(slug);
      setStatusMessage('已删除该云端文章记录。');
      handleResetNew();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '删除失败。');
    } finally {
      setSaving(false);
    }
  };

  const editingCloudPost = slug ? postBySlug.get(slug)?.source === 'cloud' : false;

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-300/80 pb-6 dark:border-[#1B2742]">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#007C91] dark:text-slate-400 dark:hover:text-[#00F0FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>返回首页</span>
          </button>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-slate-50">
            在线创作台与书签中心
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            实时同步至云端数据库：支持在线撰写 Markdown 文章、管理云端内容与跨设备阅读书签。
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="text-right">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user.displayName || '已登录用户'}
                </div>
                <div className="font-mono text-xs text-[#007C91] dark:text-[#00F0FF]">
                  {isAdmin ? '博主管理权限' : '已验证读者'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300/90 bg-white px-4 text-xs font-medium text-slate-700 hover:border-[#C91865]/60 hover:text-[#C91865] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#FF2A85]/65 dark:hover:text-[#FF2A85]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>退出登录</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="cyber-chamfer inline-flex h-11 items-center gap-2 bg-[#090D16] px-5 text-sm font-semibold text-white hover:bg-[#007C91] whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
            >
              <LogIn className="h-4 w-4" />
              <span>使用 Google 账号登录</span>
            </button>
          )}
        </div>
      </header>

      {/* Synced Reading Bookmarks Section (Available for all users) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-slate-50">
            我的阅读书签（{bookmarks.length}）
          </h2>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {user ? '已开启云端跨设备同步' : '当前保存在本地浏览器'}
          </span>
        </div>

        {bookmarks.length === 0 ? (
          <SpotlightCard className="p-5 text-sm text-slate-600 dark:text-slate-400">
            暂未收藏文章书签。在任意文章页面点击「收藏书签」即可保存阅读进度。
          </SpotlightCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((bm) => (
              <SpotlightCard
                key={bm.postSlug}
                onClick={() => onNavigate(`/post/${bm.postSlug}`)}
                className="group cursor-pointer p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#007C91] dark:text-[#00F0FF]">
                      <Bookmark className="h-3.5 w-3.5 shrink-0" />
                      <span className="tabular-nums">阅读进度 {bm.progress}%</span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-slate-950 truncate group-hover:text-[#007C91] dark:text-slate-50 dark:group-hover:text-[#00F0FF]">
                      {bm.postTitle}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-500">
                      更新于 {formatDate(bm.updatedAt)}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#FF2A85]" />
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </section>

      {/* Online Markdown Studio (Admin Only) */}
      {isAdmin ? (
        <section className="space-y-6 border-t border-slate-300/80 pt-8 dark:border-[#1B2742]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-[#00F0FF]">
              Markdown 云端写作工作室
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="选择已有文章进行编辑"
                value={slug}
                onChange={(e) => {
                  if (e.target.value) handleLoadPost(e.target.value);
                }}
                className="h-10 max-w-[240px] rounded-lg border border-slate-300/90 bg-white px-3 text-xs text-slate-800 dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200"
              >
                <option value="">加载已有文章编辑…</option>
                {posts.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    [{p.source === 'cloud' ? '云端' : '本地'}] {p.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleResetNew}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-3.5 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>新建文章</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  文章标题
                </label>
                <input
                  type="text"
                  required
                  maxLength={MAX_TITLE_LEN}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：深入理解 WebGL 与现代渲染管线"
                  className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3.5 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  URL 标识 (Slug，字母/数字/连字符)
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="例如：webgl-pipeline-notes"
                  className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3.5 font-mono text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  所属专栏（逗号分隔，最多 5 个）
                </label>
                <input
                  type="text"
                  value={categoriesText}
                  onChange={(e) => setCategoriesText(e.target.value)}
                  placeholder="前端, 云服务器 ECS"
                  className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3.5 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  关键词标签（逗号分隔，最多 10 个）
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="React, Three.js, TypeScript"
                  className="h-10 w-full rounded-lg border border-slate-300/90 bg-white px-3.5 text-sm text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-100 dark:focus:border-[#00F0FF]"
                />
              </div>
            </div>

            {/* Mobile/Compact Tab Switch + Desktop Split Pane */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 rounded-lg border border-slate-300/80 p-1 lg:hidden dark:border-[#1F3254]">
                <button
                  type="button"
                  onClick={() => setActiveTab('write')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium ${
                    activeTab === 'write'
                      ? 'bg-[#090D16] text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  <span>编辑</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium ${
                    activeTab === 'preview'
                      ? 'bg-[#090D16] text-white dark:bg-[#00F0FF] dark:text-[#05070D]'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>预览</span>
                </button>
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {content.length} / {MAX_CONTENT_LEN} 字符
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={MAX_CONTENT_LEN}
                rows={18}
                aria-label="Markdown 正文编辑器"
                className={`min-h-[420px] w-full rounded-lg border border-slate-300/90 bg-white p-4 font-mono text-sm leading-relaxed text-slate-900 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#080D18] dark:text-slate-100 dark:focus:border-[#00F0FF] ${
                  activeTab === 'preview' ? 'hidden lg:block' : 'block'
                }`}
              />

              <div
                className={`min-h-[420px] max-h-[520px] overflow-y-auto rounded-lg border border-slate-300/90 bg-white p-5 dark:border-[#1F3254] dark:bg-[#0B101E] ${
                  activeTab === 'write' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="blog-prose">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                  >
                    {content || '*预览区域*'}
                  </ReactMarkdown>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-300/80 pt-4 dark:border-[#1B2742]">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#00F0FF]"
                />
                <span>公开发布（取消勾选则仅博主可见的草稿）</span>
              </label>

              <div className="flex flex-wrap items-center gap-2.5">
                {editingCloudPost && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDelete()}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-rose-500/50 px-4 text-xs font-medium text-rose-500 hover:bg-rose-500/10 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>删除云端版本</span>
                  </button>
                )}

                {slug && postBySlug.has(slug) && (
                  <button
                    type="button"
                    onClick={() => onNavigate(`/post/${slug}`)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300/90 bg-white px-4 text-xs font-medium text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] whitespace-nowrap dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]"
                  >
                    <span>查看文章</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="cyber-chamfer inline-flex h-10 items-center gap-2 bg-[#090D16] px-6 text-xs font-semibold text-white hover:bg-[#007C91] disabled:opacity-50 whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? '保存中…' : published ? '发布文章' : '保存草稿'}</span>
                </button>
              </div>
            </div>

            {statusMessage && (
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#007C91] dark:text-[#00F0FF]">
                <Check className="h-4 w-4" />
                <span>{statusMessage}</span>
              </p>
            )}
            {errorMessage && (
              <p className="text-sm font-medium text-[#C91865] dark:text-[#FF2A85]">
                {errorMessage}
              </p>
            )}
          </form>
        </section>
      ) : (
        <SpotlightCard className="p-6 space-y-2">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-slate-50">
            在线发文权限说明
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            为了保障博客内容安全，在线新建与编辑文章仅限博主管理员账号（{user ? '当前为普通读者账号' : '请先点击右上角登录'}）。普通读者登录 Google 后可以在任意文章页点赞、发表评论并跨设备同步书签。
          </p>
        </SpotlightCard>
      )}
    </div>
  );
}
