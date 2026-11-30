import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Eye,
  Flame,
  Hash,
  MessageSquare,
  Search,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  AI_TEACHER_AVATAR,
  CONTENT_AVATARS,
  INITIAL_FEED_POSTS,
  TEACHER_AVATARS,
} from '../data/fenbiData';
import { StatusBar } from './FenbiIcons';
import { UnifiedTabBar } from './UnifiedTabBar';

const TOPIC_THUMB_1 = '/src/assets/images/hot_topic_guokao27_1796007039688.jpg';
const TOPIC_THUMB_2 = '/src/assets/images/hot_topic_announcement_1796007040183.jpg';
const TOPIC_THUMB_3 = '/src/assets/images/hot_topic_camp_challenge_1796007040958.jpg';

interface DiscoverSearchOverlayProps {
  onClose: () => void;
}

type DiscoverSearchTab = '动态' | '招考' | '干货' | '用户' | '话题' | '备考经验';

interface HotTopicItem {
  rank: number;
  title: string;
  keyword: string;
  viewsText?: string;
  discussionsText?: string;
  thumbnail?: string;
  tabHint: DiscoverSearchTab;
}

interface SearchResultCard {
  id: string;
  tab: Exclude<DiscoverSearchTab, '用户' | '话题'>;
  author: string;
  avatarUrl: string;
  timeText: string;
  topicTag: string;
  title: string;
  excerpt: string;
  views: string;
  comments: number;
  likes: number;
}

interface SearchUserProfile {
  id: string;
  name: string;
  role: string;
  followers: string;
  avatarUrl: string;
  tags: string[];
}

const SEARCH_TABS: DiscoverSearchTab[] = ['动态', '招考', '干货', '用户', '话题', '备考经验'];

const TOP_HOT_TOPICS: HotTopicItem[] = [
  {
    rank: 1,
    title: '#27国考#',
    keyword: '27国考',
    viewsText: '1.41w 浏览',
    discussionsText: '4272 讨论',
    thumbnail: TOPIC_THUMB_1,
    tabHint: '动态',
  },
  {
    rank: 2,
    title: '#天津事业单位招聘公告#',
    keyword: '天津事业单位招聘公告',
    viewsText: '1992 浏览',
    discussionsText: '41 讨论',
    thumbnail: TOPIC_THUMB_2,
    tabHint: '招考',
  },
  {
    rank: 3,
    title: '#特训营挑战赢奖励#',
    keyword: '特训营挑战赢奖励',
    viewsText: '7.86w 浏览',
    discussionsText: '56.81w 讨论',
    thumbnail: TOPIC_THUMB_3,
    tabHint: '动态',
  },
  { rank: 4, title: '#精品学习中心#', keyword: '精品学习中心', tabHint: '动态' },
  { rank: 5, title: '#重庆事业单位招聘公告#', keyword: '重庆事业单位招聘公告', tabHint: '招考' },
  {
    rank: 6,
    title: '#增长量的常见问法你知道吗？#',
    keyword: '增长量',
    tabHint: '干货',
  },
  { rank: 7, title: '#冷战与多极化的小知识#', keyword: '冷战与多极化', tabHint: '干货' },
  { rank: 8, title: '#上岸，冲鸭#', keyword: '上岸', tabHint: '备考经验' },
  { rank: 9, title: '#公考漫谈#', keyword: '公考漫谈', tabHint: '动态' },
  { rank: 10, title: '#上岸经验谈#', keyword: '上岸经验谈', tabHint: '备考经验' },
];

const EXTRA_HOT_TOPICS: HotTopicItem[] = [
  { rank: 11, title: '#2027省考联考时间线#', keyword: '省考联考', tabHint: '招考' },
  { rank: 12, title: '#申论一类文高分金句#', keyword: '申论一类文', tabHint: '干货' },
  { rank: 13, title: '#资料分析百化分速记#', keyword: '资料分析', tabHint: '干货' },
  { rank: 14, title: '#在职党每日3小时复习法#', keyword: '在职备考', tabHint: '备考经验' },
  { rank: 15, title: '#行测判断推理秒杀技巧#', keyword: '判断推理', tabHint: '干货' },
];

const DISCOVER_RESULTS: SearchResultCard[] = [
  {
    id: 'ds-1',
    tab: '动态',
    author: '粉笔国考研究院',
    avatarUrl: TEACHER_AVATARS[0],
    timeText: '18分钟前 · 27国考专区',
    topicTag: '#27国考#',
    title: '27国考备考启动指南：行测政治理论新增考点与复习节奏拆解',
    excerpt:
      '针对 2027 年国家公务员考试最新趋势，建议基础阶段优先攻克言语、判断、资料三大核心提分板块，同步每日积累 15 分钟政治理论。',
    views: '1.41w',
    comments: 312,
    likes: 864,
  },
  {
    id: 'ds-2',
    tab: '招考',
    author: '粉笔招考资讯官',
    avatarUrl: TEACHER_AVATARS[2],
    timeText: '1小时前 · 公告速递',
    topicTag: '#天津事业单位招聘公告#',
    title: '天津市属及各区事业单位公开招聘公告汇总（含岗位表与报名入口）',
    excerpt:
      '本次招聘覆盖综合管理、医疗卫生及教育类多个岗位，笔试科目为《职业能力测验》与《综合知识》，报名通道已开启，请及时核对学历与专业要求。',
    views: '1992',
    comments: 41,
    likes: 129,
  },
  {
    id: 'ds-3',
    tab: '动态',
    author: '特训营活动君',
    avatarUrl: AI_TEACHER_AVATAR,
    timeText: '今天 10:15 · 官方活动',
    topicTag: '#特训营挑战赢奖励#',
    title: '21天刷题特训营挑战赛火热进行中！坚持打卡赢全套纸质真题礼盒',
    excerpt:
      '每日完成 30 道专项真题并分享复盘笔记即可累积挑战积分，连续打卡满 7 天、14 天、21 天均有专属粉币及课程抵扣券奖励。',
    views: '7.86w',
    comments: 1248,
    likes: 3420,
  },
  {
    id: 'ds-4',
    tab: '招考',
    author: '西南公考情报站',
    avatarUrl: TEACHER_AVATARS[4],
    timeText: '2小时前 · 招考动态',
    topicTag: '#重庆事业单位招聘公告#',
    title: '重庆市事业单位季度公开招聘简章发布：笔试时间与考情重点解析',
    excerpt:
      '重庆事考重点考查《综合基础知识》与《管理基础知识》，法律与公文板块占比较高，建议结合近三年本地真题进行定时演练。',
    views: '6420',
    comments: 89,
    likes: 235,
  },
  {
    id: 'ds-5',
    tab: '干货',
    author: '高照资料分析',
    avatarUrl: TEACHER_AVATARS[4],
    timeText: '昨天 21:30 · 干货精选',
    topicTag: '#增长量的常见问法你知道吗？#',
    title: '资料分析必背：增长量 4 种高频问法区分与百化分 10 秒速算公式',
    excerpt:
      '看到“增长了多少亿元”“同比多增多少万吨”立即识别为增长量计算；利用 r ≈ 1/n 转化为 现期/(n+1)，考场直接省出一半计算时间。',
    views: '2.35w',
    comments: 426,
    likes: 1580,
  },
  {
    id: 'ds-6',
    tab: '干货',
    author: '常识与时政小课堂',
    avatarUrl: CONTENT_AVATARS.xingceClass,
    timeText: '昨天 18:05 · 常识速记',
    topicTag: '#冷战与多极化的小知识#',
    title: '一图理清“冷战格局与世界多极化趋势”高频历史常识考点',
    excerpt:
      '从杜鲁门主义、马歇尔计划到华约成立与冷战结束，梳理公考常识与综合知识中最常混淆的时间节点和国际组织全称。',
    views: '1.12w',
    comments: 154,
    likes: 642,
  },
  {
    id: 'ds-7',
    tab: '备考经验',
    author: '上岸学长周同学',
    avatarUrl: CONTENT_AVATARS.seniorZhou,
    timeText: '3小时前 · 进面分享',
    topicTag: '#上岸经验谈#',
    title: '在职备考 4 个月行测 76+ 申论 74：我是这样利用碎片时间稳步上岸的',
    excerpt:
      '工作日早起 1 小时专攻资料分析和政治理论，午休刷 20 道图推保持手感，周末严格按照考场时间做全真模考并逐题复盘错因。',
    views: '1.89w',
    comments: 263,
    likes: 915,
  },
  {
    id: 'ds-8',
    tab: '动态',
    author: '公考漫谈主编',
    avatarUrl: CONTENT_AVATARS.shenlunQuotes,
    timeText: '今天 09:20 · 专栏讨论',
    topicTag: '#公考漫谈#',
    title: '选岗怎么避开“千人坑”？聊聊历年国省考进面分差背后的规律',
    excerpt:
      '不要只看招录人数，结合专业限制、应届生条件与基层工作经历要求做交叉筛选，往往能找到性价比更高的宝藏岗位。',
    views: '9820',
    comments: 197,
    likes: 478,
  },
  {
    id: 'ds-9',
    tab: '动态',
    author: '精品学习中心班主任',
    avatarUrl: CONTENT_AVATARS.studyCircle,
    timeText: '今天 08:40 · 学习打卡',
    topicTag: '#精品学习中心#',
    title: '精品学习中心本周阶段测评成绩单出炉，平均正确率提升 8.6%！',
    excerpt:
      '跟着每周学习计划表完成方法精讲与错题回炉的同学进步最明显，申论人工精批名额已开放预约。',
    views: '5320',
    comments: 92,
    likes: 310,
  },
  {
    id: 'ds-10',
    tab: '备考经验',
    author: '一战上岸林同学',
    avatarUrl: CONTENT_AVATARS.studentGirl,
    timeText: '昨天 22:15 · 上岸日记',
    topicTag: '#上岸，冲鸭#',
    title: '考前最后 30 天心态稳住指南：告别焦虑，把每一套真题做透',
    excerpt:
      '模考分数有波动非常正常，真正决定考场发挥的是把错题本里反复出错的 30 个高频母题彻底消灭。上岸，冲鸭！',
    views: '1.26w',
    comments: 318,
    likes: 790,
  },
  ...INITIAL_FEED_POSTS.map((post) => ({
    id: `feed-${post.id}`,
    tab: (post.category === '干货'
      ? '干货'
      : post.category === '备考经验'
      ? '备考经验'
      : '动态') as Exclude<DiscoverSearchTab, '用户' | '话题'>,
    author: post.author,
    avatarUrl: post.avatarUrl ?? TEACHER_AVATARS[0],
    timeText: post.timeOrTag,
    topicTag: '#公考漫谈#',
    title: post.title ?? `${post.author} 备考分享`,
    excerpt: post.content,
    views: `${post.views}`,
    comments: post.comments,
    likes: post.likes,
  })),
];

const SEARCH_USERS: SearchUserProfile[] = [
  {
    id: 'u1',
    name: '高照老师',
    role: '粉笔资料分析核心名师 · 10年教龄',
    followers: '128.4w 粉丝',
    avatarUrl: TEACHER_AVATARS[4],
    tags: ['资料分析', '增长量', '27国考'],
  },
  {
    id: 'u2',
    name: '李梦圆老师',
    role: '粉笔申论与面试名师 · 高分大作文主讲',
    followers: '96.2w 粉丝',
    avatarUrl: TEACHER_AVATARS[1],
    tags: ['申论', '27国考', '上岸经验谈'],
  },
  {
    id: 'u3',
    name: '粉笔招考资讯官',
    role: '全国国省考、事业单位公告实时解读',
    followers: '215.0w 粉丝',
    avatarUrl: TEACHER_AVATARS[2],
    tags: ['天津事业单位招聘公告', '重庆事业单位招聘公告', '公考漫谈'],
  },
  {
    id: 'u4',
    name: '粉笔 AI 备考助手',
    role: '7×24小时刷题答疑 · 备考节奏规划',
    followers: '164.8w 粉丝',
    avatarUrl: AI_TEACHER_AVATAR,
    tags: ['特训营挑战赢奖励', '精品学习中心', '上岸'],
  },
];

export const DiscoverSearchOverlay: React.FC<DiscoverSearchOverlayProps> = ({ onClose }) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<DiscoverSearchTab>('动态');
  const [showMoreTopics, setShowMoreTopics] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [followedUserIds, setFollowedUserIds] = useState<string[]>(['u4']);

  const allTopics = useMemo(
    () => (showMoreTopics ? [...TOP_HOT_TOPICS, ...EXTRA_HOT_TOPICS] : TOP_HOT_TOPICS),
    [showMoreTopics],
  );

  const trimmedQuery = query.trim();

  const handleSelectHotTopic = (topic: HotTopicItem) => {
    setQuery(topic.keyword);
    setActiveTab(topic.tabHint);
  };

  const matchedPosts = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    return DISCOVER_RESULTS.filter((item) => {
      const tabMatch = activeTab === '动态' || item.tab === activeTab;
      if (!tabMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.topicTag.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q)
      );
    });
  }, [trimmedQuery, activeTab]);

  const matchedUsers = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    if (!q) return SEARCH_USERS;
    return SEARCH_USERS.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [trimmedQuery]);

  const matchedTopics = useMemo(() => {
    const q = trimmedQuery.toLowerCase();
    const list = [...TOP_HOT_TOPICS, ...EXTRA_HOT_TOPICS];
    if (!q) return list;
    return list.filter(
      (t) => t.title.toLowerCase().includes(q) || t.keyword.toLowerCase().includes(q),
    );
  }, [trimmedQuery]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleFollowUser = (id: string) => {
    setFollowedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="absolute inset-0 z-[65] bg-[#F4F6FA] flex flex-col overflow-hidden animate-fade-scale">
      {/* Sticky Top Chrome: Apple iOS 54px Status Bar + Search Bar + 6 Tabs */}
      <div className="bg-white shrink-0 border-b border-slate-100/80">
        <StatusBar time="9:41" />

        {/* Search Input Row */}
        <div className="px-4 pt-1 pb-2.5 flex items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!trimmedQuery) setQuery('公考漫谈');
            }}
            className="flex-1 h-[38px] rounded-full bg-[#F3F4F6] px-3.5 flex items-center gap-2 focus-within:bg-[#F1F5FF] focus-within:ring-1 focus-within:ring-[#2E74FF]/25 transition-all"
          >
            <Search className="w-[16px] h-[16px] text-[#B0B6C2] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="公考漫谈"
              className="flex-1 min-w-0 bg-transparent text-[14px] text-[#1A1D24] placeholder:text-[#A4ABB8] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="w-4 h-4 rounded-full bg-slate-300 text-white flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform"
                aria-label="清空搜索词"
              >
                <X className="w-2.5 h-2.5 stroke-[2.5]" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={onClose}
            className="text-[15px] font-medium text-[#2E74FF] shrink-0 cursor-pointer active:opacity-65 transition-opacity"
          >
            取消
          </button>
        </div>

        {/* 6 Category Tabs: 动态 / 招考 / 干货 / 用户 / 话题 / 备考经验 (Unified with DiscoverTab) */}
        <UnifiedTabBar
          tabs={SEARCH_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          className="bg-white"
        />
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-8 no-scrollbar">
        {!trimmedQuery ? (
          /* ================================================================
             DEFAULT STATE: 「热门搜索」 Ranking Card (1:1 of screenshot)
             ================================================================ */
          <div className="relative rounded-[16px] bg-white border border-[#FBE8D6] overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.025)]">
            {/* Warm Peach-Apricot Top Header Wash */}
            <div className="relative bg-gradient-to-b from-[#FFF1E4] via-[#FFF9F2] to-white px-4 pt-3.5 pb-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -right-8 w-44 h-24 rounded-full bg-gradient-to-bl from-[#FFE2C6]/65 to-transparent blur-md"
              />
              <div className="relative flex items-center gap-1.5">
                <Flame className="w-[18px] h-[18px] text-[#FF7A1A] fill-[#FF892B] shrink-0" />
                <h2 className="text-[16px] font-bold text-[#F5761A] tracking-[0.01em]">
                  热门搜索
                </h2>
              </div>
            </div>

            {/* Top 3 Visual Cards (Generated Cover Thumbnails) */}
            <div className="px-4 pt-1 pb-2 space-y-4">
              {allTopics.slice(0, 3).map((topic) => (
                <button
                  key={topic.rank}
                  type="button"
                  onClick={() => handleSelectHotTopic(topic)}
                  className="w-full flex items-center gap-3 text-left cursor-pointer active:opacity-75 transition-opacity"
                >
                  <div className="relative w-[58px] h-[58px] rounded-[10px] overflow-hidden shrink-0 bg-[#F3F5F9]">
                    {topic.thumbnail && (
                      <img
                        src={topic.thumbnail}
                        alt={topic.title}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover scale-[1.06] select-none"
                      />
                    )}
                    <span
                      className={`absolute top-0 left-0 min-w-[20px] h-[20px] px-1 rounded-br-[8px] flex items-center justify-center text-[12px] font-bold text-white tabular-nums ${
                        topic.rank === 1
                          ? 'bg-gradient-to-br from-[#FFB03A] to-[#EC761E]'
                          : topic.rank === 2
                          ? 'bg-gradient-to-br from-[#FFC952] to-[#F19822]'
                          : 'bg-gradient-to-br from-[#A6B3C6] to-[#8795AA]'
                      }`}
                    >
                      {topic.rank}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-[15.5px] font-semibold text-[#181C24] truncate leading-snug">
                      {topic.title}
                    </div>
                    <div className="mt-1.5 text-[12px] text-[#9AA1AE] tabular-nums">
                      {topic.viewsText} · {topic.discussionsText}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Ranks 4 - 10 (and 11 - 15 when expanded) */}
            <div className="px-4 pt-2 pb-2 space-y-3.5">
              {allTopics.slice(3).map((topic) => (
                <button
                  key={topic.rank}
                  type="button"
                  onClick={() => handleSelectHotTopic(topic)}
                  className="w-full flex items-center gap-3 text-left cursor-pointer active:opacity-70 transition-opacity"
                >
                  <span className="relative w-[19px] h-[20px] rounded-[4px] bg-[#D1D5DC] text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {topic.rank}
                  </span>
                  <span className="text-[15px] font-medium text-[#1F242E] truncate">
                    {topic.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Footer Action: 更多热搜内容 > */}
            <div className="px-4 pt-3 pb-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowMoreTopics((prev) => !prev)}
                className="inline-flex items-center gap-0.5 text-[13.5px] font-medium text-[#F57C1F] cursor-pointer active:opacity-70"
              >
                <span>{showMoreTopics ? '收起更多热搜' : '更多热搜内容'}</span>
                <ChevronRight
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showMoreTopics ? '-rotate-90' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        ) : (
          /* ================================================================
             ACTIVE SEARCH RESULTS STATE (filtered by query & activeTab)
             ================================================================ */
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-[12px] text-[#7A8291]">
                正在搜索「<span className="font-semibold text-[#181C24]">{trimmedQuery}</span>」·{' '}
                {activeTab}
              </span>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[12px] font-medium text-[#2E74FF] cursor-pointer active:opacity-70"
              >
                返回热搜榜
              </button>
            </div>

            {activeTab === '用户' ? (
              matchedUsers.length > 0 ? (
                <div className="space-y-2.5">
                  {matchedUsers.map((user) => {
                    const followed = followedUserIds.includes(user.id);
                    return (
                      <div
                        key={user.id}
                        className="bg-white rounded-[14px] p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={user.avatarUrl}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover object-top shrink-0 border border-slate-100"
                          />
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-semibold text-[#181C24] truncate">
                              {user.name}
                            </div>
                            <div className="text-[12px] text-[#7A8291] truncate mt-0.5">
                              {user.role}
                            </div>
                            <div className="text-[11px] text-[#9AA1AE] mt-0.5 tabular-nums">
                              {user.followers}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFollowUser(user.id)}
                          className={`shrink-0 px-3.5 h-8 rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                            followed
                              ? 'bg-[#F3F4F6] text-[#6B7280]'
                              : 'bg-[#EEF4FF] text-[#2E74FF]'
                          }`}
                        >
                          {followed ? '已关注' : '+ 关注'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-[16px] py-12 text-center text-[13.5px] text-[#9AA1AE]">
                  暂无匹配用户，试试切换到「动态」或「干货」查看
                </div>
              )
            ) : activeTab === '话题' ? (
              matchedTopics.length > 0 ? (
                <div className="bg-white rounded-[16px] divide-y divide-slate-100 overflow-hidden">
                  {matchedTopics.map((topic) => (
                    <button
                      key={topic.rank}
                      type="button"
                      onClick={() => {
                        setQuery(topic.keyword);
                        setActiveTab('动态');
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer active:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-[#EEF4FF] text-[#2E74FF] flex items-center justify-center shrink-0">
                          <Hash className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[14.5px] font-semibold text-[#181C24] truncate">
                            {topic.title}
                          </div>
                          {topic.viewsText && (
                            <div className="text-[11.5px] text-[#9AA1AE] mt-0.5 tabular-nums">
                              {topic.viewsText} · {topic.discussionsText}
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#C0C6D0] shrink-0" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-[16px] py-12 text-center text-[13.5px] text-[#9AA1AE]">
                  暂无匹配话题
                </div>
              )
            ) : matchedPosts.length > 0 ? (
              <div className="space-y-2.5">
                {matchedPosts.map((post) => {
                  const isLiked = likedIds.includes(post.id);
                  return (
                    <article
                      key={post.id}
                      className="bg-white rounded-[14px] p-4 space-y-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={post.avatarUrl}
                          alt={post.author}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover object-top shrink-0 border border-slate-100"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-[#181C24] truncate">
                            {post.author}
                          </div>
                          <div className="text-[11px] text-[#9AA1AE]">{post.timeText}</div>
                        </div>
                      </div>

                      <div>
                        <span className="text-[13px] font-semibold text-[#2E74FF] mr-1.5">
                          {post.topicTag}
                        </span>
                        <span className="text-[14.5px] font-bold text-[#181C24] leading-snug">
                          {post.title}
                        </span>
                      </div>

                      <p className="text-[13px] text-[#596170] leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px] text-[#8E96A4] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          <span>{post.views}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{post.comments}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleLike(post.id)}
                          className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            isLiked ? 'text-[#2E74FF] font-semibold' : ''
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>{isLiked ? post.likes + 1 : post.likes}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-[16px] py-12 px-6 text-center">
                <div className="text-[14px] font-semibold text-[#181C24]">
                  「{activeTab}」下暂未找到“{trimmedQuery}”相关内容
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('动态')}
                  className="mt-3 px-4 h-8 rounded-full bg-[#EEF4FF] text-[#2E74FF] text-[12.5px] font-semibold cursor-pointer"
                >
                  查看全部动态结果
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
