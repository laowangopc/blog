import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Heart,
  LogIn,
  MessageSquare,
  Send,
  Trash2,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { formatDate, type BlogPost } from '../lib/blog';
import { useBlog } from '../lib/blogStore';
import {
  MAX_AUTHOR_NAME_LEN,
  MAX_COMMENT_LEN,
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import { useToast } from './ToastProvider';

interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  body: string;
  createdAt: string;
}

interface PostEngagementProps {
  post: BlogPost;
  readingProgress: number;
}

export function PostEngagement({ post, readingProgress }: PostEngagementProps) {
  const { user, isAdmin, signInWithGoogle, toggleBookmark, isBookmarked } = useBlog();
  const { showToast } = useToast();
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentBody, setCommentBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const bookmarked = isBookmarked(post.slug);

  const loadEngagement = useCallback(async () => {
    setCommentsLoading(true);
    try {
      const likesQuery = query(
        collection(db, 'post_likes'),
        where('postSlug', '==', post.slug),
      );
      const countSnap = await getCountFromServer(likesQuery);
      setLikeCount(countSnap.data().count);

      if (user?.uid) {
        const userLikeSnap = await getDoc(
          doc(db, 'post_likes', `${post.slug}__${user.uid}`),
        );
        setLiked(userLikeSnap.exists());
      } else {
        setLiked(false);
      }

      const commentsQuery = query(
        collection(db, 'post_comments'),
        where('postSlug', '==', post.slug),
        limit(50),
      );
      const commentsSnap = await getDocs(commentsQuery);
      const list: CommentItem[] = commentsSnap.docs
        .map((d) => {
          const data = d.data();
          const createdIso =
            data.createdAt instanceof Timestamp
              ? data.createdAt.toDate().toISOString()
              : new Date().toISOString();
          return {
            id: d.id,
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || '读者'),
            authorPhoto: String(data.authorPhoto || ''),
            body: String(data.body || ''),
            createdAt: createdIso,
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setComments(list);
    } catch (error) {
      console.warn('Engagement load fallback:', error);
    } finally {
      setCommentsLoading(false);
    }
  }, [post.slug, user?.uid]);

  useEffect(() => {
    void loadEngagement();
  }, [loadEngagement]);

  const handleToggleLike = async () => {
    if (!user || !user.emailVerified) {
      setFeedback('请先使用 Google 账号登录后点赞。');
      showToast('请先登录 Google 账号后点赞', 'info');
      return;
    }
    if (likeBusy) return;
    setLikeBusy(true);
    setFeedback(null);

    const likeId = `${post.slug}__${user.uid}`;
    const likeRef = doc(db, 'post_likes', likeId);
    const path = `post_likes/${likeId}`;

    try {
      if (liked) {
        await deleteDoc(likeRef);
        setLiked(false);
        setLikeCount((c) => Math.max(0, c - 1));
        showToast('已取消点赞', 'info');
      } else {
        await setDoc(likeRef, {
          postSlug: post.slug,
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
        setLiked(true);
        setLikeCount((c) => c + 1);
        showToast('感谢点赞支持', 'accent');
      }
    } catch (error) {
      handleFirestoreError(
        error,
        liked ? OperationType.DELETE : OperationType.CREATE,
        path,
      );
    } finally {
      setLikeBusy(false);
    }
  };

  const handleToggleBookmark = async () => {
    const pct = Math.max(0, Math.min(100, Math.round(readingProgress * 100)));
    const wasBookmarked = bookmarked;
    await toggleBookmark(post, pct);
    if (wasBookmarked) {
      showToast('已移出阅读书签', 'info');
    } else {
      showToast(`已收藏书签（记录进度 ${pct}%）`, 'success');
    }
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      setFeedback('请先登录后发表评论。');
      return;
    }
    const trimmed = commentBody.trim().slice(0, MAX_COMMENT_LEN);
    if (!trimmed) {
      setFeedback('评论内容不能为空。');
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const path = 'post_comments';

    try {
      await addDoc(collection(db, path), {
        postSlug: post.slug,
        authorId: user.uid,
        authorName: (user.displayName || '读者').slice(0, MAX_AUTHOR_NAME_LEN),
        authorPhoto: (user.photoURL || '').slice(0, 500),
        body: trimmed,
        createdAt: serverTimestamp(),
      });
      setCommentBody('');
      showToast('评论已发布', 'success');
      await loadEngagement();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    const path = `post_comments/${commentId}`;
    try {
      await deleteDoc(doc(db, 'post_comments', commentId));
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      showToast('评论已删除', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <section
      aria-label="互动与评论区"
      className="mt-10 space-y-8 border-t border-slate-300/80 pt-8 dark:border-[#1B2742]"
    >
      {/* Interactive Action Bar: Like + Synced Bookmark */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={likeBusy}
            onClick={handleToggleLike}
            className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              liked
                ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#C91865] dark:text-[#FF2A85]'
                : 'border-slate-300/90 bg-white text-slate-700 hover:border-[#C91865]/60 hover:text-[#C91865] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#FF2A85]/65 dark:hover:text-[#FF2A85]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
            <span>{liked ? '已赞' : '点赞'}</span>
            <span className="font-mono tabular-nums">{likeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleBookmark()}
            className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              bookmarked
                ? 'border-[#007C91]/60 bg-[#007C91]/12 text-[#007C91] dark:border-[#00F0FF]/65 dark:bg-[#00F0FF]/12 dark:text-[#00F0FF]'
                : 'border-slate-300/90 bg-white text-slate-700 hover:border-[#007C91]/60 hover:text-[#007C91] dark:border-[#1F3254] dark:bg-[#0B101E] dark:text-slate-200 dark:hover:border-[#00F0FF]/65 dark:hover:text-[#00F0FF]'
            }`}
          >
            {bookmarked ? (
              <BookmarkCheck className="h-3.5 w-3.5" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" />
            )}
            <span>{bookmarked ? '已加入书签' : '收藏书签'}</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          <MessageSquare className="h-3.5 w-3.5 text-[#007C91] dark:text-[#00F0FF]" />
          <span>{comments.length} 条评论</span>
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-[#C91865] dark:text-[#FF2A85]">
          {feedback}
        </p>
      )}

      {/* Comment Composer */}
      <div className="rounded-lg border border-slate-300/85 bg-white/92 p-5 dark:border-[#1B2742] dark:bg-[#0B101E]/92">
        {!user ? (
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h3 className="font-display text-sm font-bold text-slate-950 dark:text-slate-50">
                参与讨论
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                使用 Google 账号登录后即可发表评论、点赞文章并跨设备同步阅读书签。
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="cyber-chamfer inline-flex h-10 items-center gap-2 bg-[#090D16] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#007C91] whitespace-nowrap dark:bg-[#FCEE0A] dark:text-[#05070D] dark:hover:bg-[#00F0FF]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Google 登录</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>以 {user.displayName || '已登录用户'} 身份评论</span>
              <span className="font-mono tabular-nums">
                {commentBody.length} / {MAX_COMMENT_LEN}
              </span>
            </div>
            <textarea
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              maxLength={MAX_COMMENT_LEN}
              rows={3}
              aria-label="评论内容"
              placeholder="写下你的思考、补充或疑问…"
              className="w-full rounded-lg border border-slate-300/90 bg-slate-50/90 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#007C91] focus:outline-none dark:border-[#1F3254] dark:bg-[#060913] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#00F0FF]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !commentBody.trim()}
                className="cyber-chamfer inline-flex h-10 items-center gap-2 bg-[#090D16] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#007C91] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap dark:bg-[#00F0FF] dark:text-[#05070D]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? '发送中…' : '发布评论'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Comments List */}
      <div className="space-y-3">
        {commentsLoading ? (
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
            正在加载评论…
          </p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            暂无评论，欢迎留下第一条交流笔记。
          </p>
        ) : (
          comments.map((comment) => {
            const canDelete =
              Boolean(user?.uid && user.uid === comment.authorId) || isAdmin;
            return (
              <div
                key={comment.id}
                className="rounded-lg border border-slate-200/90 bg-white/85 p-4 dark:border-[#1B2742] dark:bg-[#090E1B]/90"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {comment.authorPhoto ? (
                      <img
                        src={comment.authorPhoto}
                        alt={comment.authorName}
                        referrerPolicy="no-referrer"
                        className="h-7 w-7 rounded-md border border-slate-300 object-cover dark:border-[#1F3254]"
                      />
                    ) : (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#007C91]/15 font-display text-xs font-bold text-[#007C91] dark:bg-[#00F0FF]/15 dark:text-[#00F0FF]">
                        {comment.authorName.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {comment.authorName}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      /
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteComment(comment.id)}
                      aria-label={`删除 ${comment.authorName} 的评论`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {comment.body}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
