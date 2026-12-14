import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  collectTaxonomy,
  createPostFromFields,
  groupPostsByYearMonth,
  mergeStaticAndCloudPosts,
  type ArchiveMonthGroup,
  type BlogPost,
  type TaxonomyItem,
} from './blog';
import {
  ADMIN_EMAIL,
  MAX_AUTHOR_NAME_LEN,
  MAX_CATEGORIES,
  MAX_CONTENT_LEN,
  MAX_TAGS,
  MAX_TITLE_LEN,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isValidSlug,
} from './firebase';
import { ALL_POSTS as STATIC_POSTS } from './posts';

export interface ReadingBookmark {
  postSlug: string;
  postTitle: string;
  progress: number;
  updatedAt: string;
}

export interface SavePostInput {
  slug: string;
  title: string;
  content: string;
  categories: string[];
  tags: string[];
  published: boolean;
}

interface BlogContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  posts: BlogPost[];
  postBySlug: Map<string, BlogPost>;
  categories: TaxonomyItem[];
  tags: TaxonomyItem[];
  archiveGroups: ArchiveMonthGroup[];
  totalWordCount: number;
  cloudPostsCount: number;
  bookmarks: ReadingBookmark[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshCloudPosts: () => Promise<void>;
  saveCloudPost: (input: SavePostInput) => Promise<void>;
  deleteCloudPost: (slug: string) => Promise<void>;
  toggleBookmark: (post: BlogPost, progressPercent: number) => Promise<void>;
  isBookmarked: (slug: string) => boolean;
}

const LOCAL_BOOKMARKS_KEY = 'laowangopc-local-bookmarks-v1';

const BlogContext = createContext<BlogContextValue | null>(null);

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function readLocalBookmarks(): ReadingBookmark[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBookmarks(items: ReadingBookmark[]) {
  try {
    localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

export function BlogProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cloudPosts, setCloudPosts] = useState<BlogPost[]>([]);
  const [bookmarks, setBookmarks] = useState<ReadingBookmark[]>(() =>
    readLocalBookmarks(),
  );

  // 1. Track Firebase Auth & Admin status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // 2. Load dynamic Firestore posts (bounded query; respects published visibility rule)
  const refreshCloudPosts = useCallback(async () => {
    const path = 'posts';
    try {
      const q = isAdmin
        ? query(collection(db, path), limit(50))
        : query(collection(db, path), where('published', '==', true), limit(50));
      const snap = await getDocs(q);
      const loaded: BlogPost[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        const createdIso = timestampToIso(d.createdAt);
        const updatedIso = timestampToIso(d.updatedAt);
        return createPostFromFields({
          slug: String(d.slug || docSnap.id),
          title: String(d.title || docSnap.id),
          date: createdIso,
          updated: updatedIso,
          categories: Array.isArray(d.categories) ? d.categories.map(String) : ['未分类'],
          tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
          content: String(d.content || ''),
          source: 'cloud',
          published: Boolean(d.published),
        });
      });
      setCloudPosts(loaded);
    } catch (error) {
      // Keep static blog fully functional even if offline, while logging structured info
      console.warn('Cloud posts sync skipped:', error);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void refreshCloudPosts();
  }, [authReady, refreshCloudPosts]);

  // 3. Load private synced reading bookmarks when signed in (or fallback to localStorage)
  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setBookmarks(readLocalBookmarks());
      return;
    }

    const uid = user.uid;
    const path = `user_bookmarks/${uid}/items`;
    let cancelled = false;

    const loadBookmarks = async () => {
      try {
        const q = query(
          collection(db, path),
          where('ownerId', '==', uid),
          limit(50),
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const list: ReadingBookmark[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              postSlug: String(data.postSlug || d.id),
              postTitle: String(data.postTitle || d.id),
              progress: Number(data.progress || 0),
              updatedAt: timestampToIso(data.updatedAt),
            };
          })
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        setBookmarks(list);
      } catch (error) {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      }
    };

    void loadBookmarks();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const saveCloudPost = useCallback(
    async (input: SavePostInput) => {
      if (!user || !user.emailVerified || !isAdmin) {
        throw new Error('需要已验证的博主账号权限才能发布或编辑文章。');
      }
      const slug = input.slug.trim();
      if (!isValidSlug(slug)) {
        throw new Error('文章 Slug 需为 2-80 位字母、数字、下划线或连字符。');
      }
      const title = input.title.trim().slice(0, MAX_TITLE_LEN);
      const content = input.content.trim().slice(0, MAX_CONTENT_LEN);
      if (!title || !content) {
        throw new Error('标题和正文不能为空。');
      }

      const categories = (input.categories.length > 0 ? input.categories : ['未分类']).slice(
        0,
        MAX_CATEGORIES,
      );
      const tags = input.tags.slice(0, MAX_TAGS);
      const authorName = (user.displayName || 'LaoWangOPC').slice(0, MAX_AUTHOR_NAME_LEN);
      const docRef = doc(db, 'posts', slug);
      const path = `posts/${slug}`;

      try {
        const existingSnap = await getDoc(docRef);
        if (existingSnap.exists()) {
          await updateDoc(docRef, {
            title,
            content,
            categories,
            tags,
            authorName,
            published: input.published,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            slug,
            title,
            content,
            categories,
            tags,
            authorId: user.uid,
            authorName,
            published: input.published,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCloudPosts();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, isAdmin, refreshCloudPosts],
  );

  const deleteCloudPost = useCallback(
    async (slug: string) => {
      if (!user || !user.emailVerified || !isAdmin) {
        throw new Error('仅博主账号可以删除云端文章。');
      }
      const path = `posts/${slug}`;
      try {
        await deleteDoc(doc(db, 'posts', slug));
        await refreshCloudPosts();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, isAdmin, refreshCloudPosts],
  );

  const toggleBookmark = useCallback(
    async (post: BlogPost, progressPercent: number) => {
      const clampedProgress = Math.max(0, Math.min(100, Math.round(progressPercent)));
      const exists = bookmarks.some((b) => b.postSlug === post.slug);

      if (!user || !user.emailVerified) {
        const next = exists
          ? bookmarks.filter((b) => b.postSlug !== post.slug)
          : [
              {
                postSlug: post.slug,
                postTitle: post.title.slice(0, MAX_TITLE_LEN),
                progress: clampedProgress,
                updatedAt: new Date().toISOString(),
              },
              ...bookmarks,
            ];
        setBookmarks(next);
        writeLocalBookmarks(next);
        return;
      }

      const path = `user_bookmarks/${user.uid}/items/${post.slug}`;
      const docRef = doc(db, 'user_bookmarks', user.uid, 'items', post.slug);

      try {
        if (exists) {
          await deleteDoc(docRef);
          setBookmarks((prev) => prev.filter((b) => b.postSlug !== post.slug));
        } else {
          const titleClean = post.title.slice(0, MAX_TITLE_LEN);
          await setDoc(docRef, {
            postSlug: post.slug,
            postTitle: titleClean,
            progress: clampedProgress,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setBookmarks((prev) => [
            {
              postSlug: post.slug,
              postTitle: titleClean,
              progress: clampedProgress,
              updatedAt: new Date().toISOString(),
            },
            ...prev,
          ]);
        }
      } catch (error) {
        handleFirestoreError(
          error,
          exists ? OperationType.DELETE : OperationType.CREATE,
          path,
        );
      }
    },
    [bookmarks, user],
  );

  const isBookmarked = useCallback(
    (slug: string) => bookmarks.some((b) => b.postSlug === slug),
    [bookmarks],
  );

  const posts = useMemo(
    () => mergeStaticAndCloudPosts(STATIC_POSTS, cloudPosts),
    [cloudPosts],
  );

  const postBySlug = useMemo(
    () => new Map<string, BlogPost>(posts.map((p) => [p.slug, p])),
    [posts],
  );

  const categories = useMemo(() => collectTaxonomy(posts, 'categories'), [posts]);
  const tags = useMemo(() => collectTaxonomy(posts, 'tags'), [posts]);
  const archiveGroups = useMemo(() => groupPostsByYearMonth(posts), [posts]);
  const totalWordCount = useMemo(
    () => posts.reduce((sum, p) => sum + p.wordCount, 0),
    [posts],
  );

  const value = useMemo<BlogContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      posts,
      postBySlug,
      categories,
      tags,
      archiveGroups,
      totalWordCount,
      cloudPostsCount: cloudPosts.length,
      bookmarks,
      signInWithGoogle,
      signOutUser,
      refreshCloudPosts,
      saveCloudPost,
      deleteCloudPost,
      toggleBookmark,
      isBookmarked,
    }),
    [
      user,
      authReady,
      isAdmin,
      posts,
      postBySlug,
      categories,
      tags,
      archiveGroups,
      totalWordCount,
      cloudPosts.length,
      bookmarks,
      signInWithGoogle,
      signOutUser,
      refreshCloudPosts,
      saveCloudPost,
      deleteCloudPost,
      toggleBookmark,
      isBookmarked,
    ],
  );

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>;
}

export function useBlog(): BlogContextValue {
  const ctx = useContext(BlogContext);
  if (!ctx) {
    throw new Error('useBlog must be used within BlogProvider');
  }
  return ctx;
}
