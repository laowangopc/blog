import {
  collectTaxonomy,
  groupPostsByYearMonth,
  parseMarkdownPost,
  type BlogPost,
} from './blog';

const rawModules = import.meta.glob('../../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const ALL_POSTS: BlogPost[] = Object.entries(rawModules)
  .map(([filePath, raw]) => {
    const fileName = filePath.split('/').pop() || '';
    const fallbackSlug = fileName.replace(/\.md$/, '');
    return parseMarkdownPost(raw, fallbackSlug);
  })
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const POST_BY_SLUG = new Map<string, BlogPost>(
  ALL_POSTS.map((post) => [post.slug, post]),
);

export const ALL_CATEGORIES = collectTaxonomy(ALL_POSTS, 'categories');
export const ALL_TAGS = collectTaxonomy(ALL_POSTS, 'tags');
export const ARCHIVE_GROUPS = groupPostsByYearMonth(ALL_POSTS);

export const TOTAL_WORD_COUNT = ALL_POSTS.reduce(
  (sum, post) => sum + post.wordCount,
  0,
);

export const SITE_PROFILE = {
  brand: 'LaoWangOPC',
  subtitle: 'Fighting for myself!',
  tagline: "CS'fun · 技术笔记与产品思考",
  bio: '记录云计算 ECS 架构、前端工程化、Java 后端、计算机网络与商业增长思考的个人技术知识库，持续沉淀实战笔记与独立思考。',
  avatar: '/images/avatar.gif',
  github: 'https://github.com/laowangopc',
  email: 'mailto:ycylvww@gmail.com',
  emailLabel: 'ycylvww@gmail.com',
  weibo: 'https://weibo.com/6575206909',
  wechatQr: '/images/wechat_channel.png',
  wechatPay: '/images/wechatpay.png',
  alipay: '/images/alipay.jpg',
  blogroll: [
    { name: 'AlloyTeam Web Nav', url: 'http://www.alloyteam.com/nav/' },
    { name: '优设导航 (Google Web)', url: 'http://wf.uisdc.com/cn/' },
  ],
};
