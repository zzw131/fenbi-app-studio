import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  ExternalLink,
  MessageSquare,
  PenSquare,
  X,
} from 'lucide-react';
import { INITIAL_FEED_POSTS } from '../../data/fenbiData';
import { FeedComment, FeedPost } from '../../types/app';
import { FenbiLogo, FenbiMascotAvatar, StatusBar } from '../FenbiIcons';
import { UnifiedTabBar } from '../UnifiedTabBar';
import { DiscoverFeedSkeleton, useContentSwitchSkeleton } from '../TabSkeleton';
import {
  INITIAL_COMMENTS_BY_POST,
  LikeEffectButton,
  PostDetailOverlay,
  SharePostOverlay,
} from '../DiscoverPostOverlays';
import { UserProfileOverlay } from '../MissingUserSubPages';

interface DiscoverTabProps {
  coins: number;
  checkedInToday: boolean;
  portalContainerRef?: React.RefObject<HTMLElement | null>;
  onCheckIn: () => void;
  onOpenSearch: () => void;
  onOpenAiTeacher: () => void;
}

const DISCOVER_TABS: FeedPost['category'][] = ['推荐', '圈子', '干货', '备考经验', '关注'];

export const DiscoverTab: React.FC<DiscoverTabProps> = ({
  portalContainerRef,
  onOpenSearch,
  onOpenAiTeacher,
}) => {
  const [activeTab, setActiveTab] = useState<FeedPost['category']>('推荐');
  const { isSwitching: isFeedSwitching, triggerSwitch: triggerFeedSwitch } =
    useContentSwitchSkeleton(240);
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_FEED_POSTS);
  const [commentsMap, setCommentsMap] = useState<Record<string, FeedComment[]>>(
    INITIAL_COMMENTS_BY_POST
  );
  const [showComposer, setShowComposer] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [composerImages, setComposerImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Full-screen Share & Post Detail overlays
  const [sharingPostId, setSharingPostId] = useState<string | null>(null);
  const [detailPostId, setDetailPostId] = useState<string | null>(null);
  const [profileAuthor, setProfileAuthor] = useState<{
    name: string;
    avatarUrl?: string;
    isOfficial?: boolean;
    followed?: boolean;
    postId?: string;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 1800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const visiblePosts = posts.filter((p) => {
    if (activeTab === '推荐') return true;
    if (activeTab === '关注') return p.followed;
    return p.category === activeTab;
  });

  const activeSharingPost = sharingPostId
    ? posts.find((p) => p.id === sharingPostId) || null
    : null;

  const activeDetailPost = detailPostId
    ? posts.find((p) => p.id === detailPostId) || null
    : null;

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p
      )
    );
  };

  const toggleFollow = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, followed: !p.followed } : p))
    );
  };

  const toggleBookmark = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextBookmarked = !p.bookmarked;
        showToast(nextBookmarked ? '已收藏动态' : '已取消收藏');
        return { ...p, bookmarked: nextBookmarked };
      })
    );
  };

  const handlePublish = () => {
    if (!newContent.trim() && composerImages.length === 0) {
      showToast('先说点什么再发表吧');
      return;
    }
    const post: FeedPost = {
      id: `user_${Date.now()}`,
      author: '幸福大湖鱼 0331',
      authorType: 'user',
      timeOrTag: '刚刚 · 发布于北京',
      content: newContent.trim() || '分享一张备考打卡图',
      imageUrl: composerImages[0],
      category: activeTab === '推荐' || activeTab === '关注' ? '圈子' : activeTab,
      views: 1,
      shares: 0,
      comments: 0,
      likes: 0,
      liked: false,
      followed: true,
    };
    setPosts((prev) => [post, ...prev]);
    setNewContent('');
    setComposerImages([]);
    setShowComposer(false);
    showToast('动态已发表');
  };

  const handleSelectComposerImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setComposerImages((prev) => [...prev.slice(0, 8), reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishShare = (post: FeedPost, thought: string, alsoComment: boolean) => {
    const sharePost: FeedPost = {
      id: `share_${Date.now()}`,
      author: '上岸备考同学',
      authorType: 'user',
      timeOrTag: '刚刚 · 转发分享',
      content: thought || '转发了这条干货动态，一起加油上岸！',
      category: '推荐',
      views: 1,
      shares: 0,
      comments: 0,
      likes: 0,
      liked: false,
      followed: true,
      repostedPost: post.repostedPost || {
        id: post.id,
        author: post.author,
        isPinned: post.isPinned,
        hashtag: post.hashtag,
        title: post.title,
        content: post.content,
        imageUrl: post.imageUrl,
      },
    };

    setPosts((prev) => [
      sharePost,
      ...prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              shares: (p.shares || 0) + 1,
              comments: alsoComment ? p.comments + 1 : p.comments,
            }
          : p
      ),
    ]);

    if (alsoComment) {
      const syncedComment: FeedComment = {
        id: `c_share_${Date.now()}`,
        author: '上岸备考同学',
        badge: '国考',
        timeLocation: '刚刚 · 来自北京',
        content: thought || '转发分享了这条动态，干货满满！',
        likes: 0,
        liked: false,
      };
      setCommentsMap((prev) => ({
        ...prev,
        [post.id]: [syncedComment, ...(prev[post.id] || [])],
      }));
    }

    setSharingPostId(null);
    showToast(alsoComment ? '分享成功，已同步评论' : '分享成功');
  };

  const handleAddDetailComment = (postId: string, content: string, replyTo?: string) => {
    const newComment: FeedComment = {
      id: `c_${Date.now()}`,
      author: '上岸备考同学',
      badge: '行测',
      timeLocation: '刚刚 · 来自北京',
      content,
      replyTo,
      likes: 0,
      liked: false,
    };
    setCommentsMap((prev) => ({
      ...prev,
      [postId]: [newComment, ...(prev[postId] || [])],
    }));
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: p.comments + 1 } : p))
    );
    showToast('评论已发送');
  };

  const handleToggleCommentLike = (postId: string, commentId: string) => {
    setCommentsMap((prev) => ({
      ...prev,
      [postId]: (prev[postId] || []).map((c) =>
        c.id === commentId
          ? { ...c, liked: !c.liked, likes: c.liked ? Math.max(0, c.likes - 1) : c.likes + 1 }
          : c
      ),
    }));
  };

  const portalTarget = portalContainerRef?.current || null;

  return (
    <div className="relative flex-1 overflow-y-auto bg-[#F5F7FA] pb-[104px] no-scrollbar">
      {/* Non-sticky Big Title Row (scrolls away cleanly when scrolling down) */}
      <div className="bg-white px-4 pt-2.5 pb-2 flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-slate-900">发现</h1>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            aria-label="搜索发现内容"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              setProfileAuthor({
                name: '小粉笔',
                isOfficial: true,
                followed: false,
              })
            }
            aria-label="查看个人动态"
            className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 cursor-pointer"
          >
            <FenbiMascotAvatar className="w-full h-full" />
          </button>
        </div>
      </div>

      {/* Sticky Category Sub-tabs Only (stays pinned at top on scroll) */}
      <UnifiedTabBar
        tabs={DISCOVER_TABS}
        activeId={activeTab}
        onChange={(nextTab) => {
          if (nextTab !== activeTab) {
            setActiveTab(nextTab);
            triggerFeedSwitch();
          }
        }}
        className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-100"
      />

      {/* Feed Cards */}
      {isFeedSwitching ? (
        <DiscoverFeedSkeleton />
      ) : (
      <div key={activeTab} className="px-3.5 pt-3 space-y-2.5 animate-content-reveal">
        {visiblePosts.map((post) => (
          <article
            key={post.id}
            className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div
                onClick={() =>
                  setProfileAuthor({
                    name: post.author,
                    avatarUrl: post.avatarUrl,
                    isOfficial: post.authorType === 'official' || post.authorType === 'ai',
                    followed: post.followed,
                    postId: post.id,
                  })
                }
                className="flex items-center gap-2.5 min-w-0 cursor-pointer"
              >
                <div className="relative shrink-0">
                  {post.avatarUrl ? (
                    <img
                      src={post.avatarUrl}
                      alt={post.author}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-slate-100"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-100 bg-[#EEF4FF]">
                      <FenbiMascotAvatar className="w-full h-full" />
                    </div>
                  )}
                  {(post.authorType === 'official' || post.authorType === 'ai') && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#2E74FF] border-[1.5px] border-white flex items-center justify-center text-white text-[8px] font-extrabold leading-none">
                      V
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-slate-900 truncate">
                    {post.author}
                  </div>
                  <div className="text-[11px] text-slate-400">{post.timeOrTag}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleFollow(post.id)}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer shrink-0 ${
                  post.followed
                    ? 'bg-slate-100 text-slate-500'
                    : 'bg-[#3A7AFE] text-white hover:bg-[#2864EB]'
                }`}
              >
                {post.followed ? '已关注' : '+ 关注'}
              </button>
            </div>

            {/* Clickable Post Body -> Opens 动态详情 */}
            <div onClick={() => setDetailPostId(post.id)} className="cursor-pointer">
              {(post.title || post.hashtag) && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {post.isPinned && (
                    <span className="px-1.5 py-0.5 rounded bg-[#3A7AFE] text-white text-[10px] font-bold shrink-0">
                      顶
                    </span>
                  )}
                  {post.hashtag && (
                    <span className="text-[14.5px] font-medium text-[#2E74FF]">{post.hashtag}</span>
                  )}
                  {post.title && (
                    <h2 className="text-[15.5px] font-bold text-slate-900 leading-snug">
                      {post.title}
                    </h2>
                  )}
                </div>
              )}

              <p className="mt-2 text-[13.5px] text-slate-700 leading-relaxed whitespace-pre-line">
                {post.content}
              </p>

              {/* Reposted Quoted Post Card */}
              {post.repostedPost && (
                <div className="mt-2.5 rounded-xl bg-[#F7F8FA] p-3 border border-slate-100/80">
                  <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-800">
                    {post.repostedPost.isPinned && (
                      <span className="px-1 py-[1px] rounded bg-[#3A7AFE] text-white text-[9.5px] font-bold">
                        顶
                      </span>
                    )}
                    <span className="truncate">
                      @{post.repostedPost.author}
                      {post.repostedPost.title ? ` · ${post.repostedPost.title}` : ''}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-slate-500 leading-relaxed line-clamp-2">
                    {post.repostedPost.content}
                  </p>
                </div>
              )}
            </div>

            {post.hasImagePlaceholder && (
              <div
                onClick={onOpenAiTeacher}
                className="mt-3 w-36 h-36 rounded-xl bg-slate-100 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#EEF4FF] transition-colors"
              >
                <FenbiLogo className="w-10 h-10 opacity-30" />
                <span className="text-[11px] text-slate-400">点击咨询 AI 老师</span>
              </div>
            )}

            {/* Bottom 3 Action Bar: 分享 - 评论 - 点赞 */}
            <div className="mt-3.5 pt-2.5 border-t border-slate-100/80 grid grid-cols-3 items-center text-[12.5px] text-slate-500 tabular-nums">
              {/* 1. Share / Repost */}
              <button
                type="button"
                onClick={() => setSharingPostId(post.id)}
                className="inline-flex items-center justify-center gap-1.5 py-1 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                aria-label="分享动态"
              >
                <ExternalLink className="w-[15px] h-[15px]" strokeWidth={1.75} />
                <span>{post.shares && post.shares > 0 ? post.shares : '分享'}</span>
              </button>

              {/* 2. Comment -> Opens 动态详情 */}
              <button
                type="button"
                onClick={() => setDetailPostId(post.id)}
                className="inline-flex items-center justify-center gap-1.5 py-1 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                aria-label="查看评论与动态详情"
              >
                <MessageSquare className="w-[15px] h-[15px]" strokeWidth={1.75} />
                <span>{post.comments > 0 ? post.comments : '评论'}</span>
              </button>

              {/* 3. Like -> Celebratory Burst Effect in place (no new page) */}
              <div className="flex items-center justify-center">
                <LikeEffectButton
                  liked={!!post.liked}
                  count={post.likes}
                  onToggle={() => toggleLike(post.id)}
                  size="md"
                  className="py-1 px-2.5 rounded-lg hover:bg-slate-50"
                />
              </div>
            </div>
          </article>
        ))}

        {visiblePosts.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center text-[13.5px] text-slate-400">
            暂无关注动态，去「推荐」逛逛并关注感兴趣的老师吧
          </div>
        )}
      </div>
      )}

      {/* Floating Compose Button */}
      <button
        type="button"
        onClick={() => setShowComposer(true)}
        className="fixed lg:absolute bottom-[98px] right-4 z-20 w-12 h-12 rounded-full bg-gradient-to-br from-[#4285FF] to-[#2663EB] text-white shadow-lg shadow-[#3A7AFE]/35 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        aria-label="发布动态"
      >
        <PenSquare className="w-5 h-5" />
      </button>

      {/* Full-Screen 1:1 发表 Composer Page (Matches Screenshot 3) */}
      {showComposer &&
        portalTarget &&
        createPortal(
          <div className="absolute inset-0 z-[75] bg-white flex flex-col animate-slide-up">
            <StatusBar time="9:41" />

            {/* Top Action Bar: 取消 / 发表 */}
            <div className="h-[44px] px-4 flex items-center justify-between bg-white shrink-0">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="text-[16px] font-normal text-[#1E222B] cursor-pointer hover:opacity-75 transition-opacity"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handlePublish}
                className="text-[16px] font-medium text-[#2E74FF] cursor-pointer hover:opacity-80 transition-opacity"
              >
                发表
              </button>
            </div>

            {/* Editor Body */}
            <div className="flex-1 px-4 pt-3 pb-6 overflow-y-auto no-scrollbar flex flex-col">
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="说点什么..."
                autoFocus
                className="w-full min-h-[168px] text-[16px] text-[#1E222B] placeholder:text-[#C5CBD6] leading-relaxed bg-transparent outline-none resize-none"
              />

              {/* Image Grid + Rounded Square "+" Picker Tile */}
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {composerImages.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative w-[78px] h-[78px] rounded-[8px] overflow-hidden bg-[#F7F8FA]"
                  >
                    <img
                      src={src}
                      alt={`已选图片 ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setComposerImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="删除图片"
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {composerImages.length < 9 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="添加图片"
                    className="w-[78px] h-[78px] rounded-[8px] bg-[#F7F8FA] hover:bg-[#EFF2F6] active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <svg viewBox="0 0 28 28" fill="none" className="w-[26px] h-[26px]">
                      <path
                        d="M14 5V23M5 14H23"
                        stroke="#C5CBD6"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleSelectComposerImage}
                className="hidden"
              />
            </div>

            {/* Bottom 4-Action Toolbar: 好友 / 话题 / 长文 / 草稿 */}
            <div className="shrink-0 bg-white border-t border-[#F0F2F5] px-2 pt-2.5 pb-7">
              <div className="grid grid-cols-4 items-center">
                {/* 好友 */}
                <button
                  type="button"
                  onClick={() => setNewContent((prev) => `${prev}@备考搭子 `)}
                  className="relative flex items-center justify-center gap-1.5 py-1.5 text-[13.5px] text-[#7D8594] hover:text-[#1E222B] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="w-[20px] h-[20px] rounded-full rounded-br-[4px] bg-[#FF6B1A] text-white text-[12px] font-bold flex items-center justify-center leading-none"
                  >
                    @
                  </span>
                  <span>好友</span>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-[1px] h-3.5 bg-[#ECEFF4]"
                  />
                </button>

                {/* 话题 */}
                <button
                  type="button"
                  onClick={() => setNewContent((prev) => `${prev}#2027国省考上岸打卡# `)}
                  className="relative flex items-center justify-center gap-1.5 py-1.5 text-[13.5px] text-[#7D8594] hover:text-[#1E222B] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="w-[20px] h-[20px] rounded-full rounded-br-[4px] bg-[#3A7AFE] text-white text-[12px] font-bold flex items-center justify-center leading-none"
                  >
                    #
                  </span>
                  <span>话题</span>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-[1px] h-3.5 bg-[#ECEFF4]"
                  />
                </button>

                {/* 长文 */}
                <button
                  type="button"
                  onClick={() => showToast('已切换长文排版模式')}
                  className="relative flex items-center justify-center gap-1.5 py-1.5 text-[13.5px] text-[#7D8594] hover:text-[#1E222B] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="w-[19px] h-[19px] rounded-[5px] bg-[#FFB300] flex flex-col items-center justify-center gap-[2.5px] px-[4px]"
                  >
                    <span className="w-full h-[1.8px] rounded-full bg-white" />
                    <span className="w-[70%] self-start h-[1.8px] rounded-full bg-white" />
                  </span>
                  <span>长文</span>
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-[1px] h-3.5 bg-[#ECEFF4]"
                  />
                </button>

                {/* 草稿 */}
                <button
                  type="button"
                  onClick={() => showToast('内容已保存至草稿箱')}
                  className="flex items-center justify-center gap-1.5 py-1.5 text-[13.5px] text-[#7D8594] hover:text-[#1E222B] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="w-[19px] h-[19px] rounded-[5px] bg-[#3A7AFE] flex items-center justify-center"
                  >
                    <svg viewBox="0 0 14 14" fill="none" className="w-[11px] h-[11px]">
                      <path
                        d="M9.6 2.6L11.4 4.4L5 10.8H3.2V9L9.6 2.6Z"
                        fill="#FFFFFF"
                      />
                    </svg>
                  </span>
                  <span>草稿</span>
                </button>
              </div>
            </div>
          </div>,
          portalTarget
        )}

      {/* Full-Screen 动态详情 Page (Triggered by 评论 or tapping post content) */}
      <PostDetailOverlay
        post={activeDetailPost}
        comments={activeDetailPost ? commentsMap[activeDetailPost.id] || [] : []}
        portalContainer={portalTarget}
        onClose={() => setDetailPostId(null)}
        onToggleFollow={toggleFollow}
        onToggleLikePost={toggleLike}
        onToggleBookmark={toggleBookmark}
        onOpenShare={(post) => setSharingPostId(post.id)}
        onAddComment={handleAddDetailComment}
        onToggleCommentLike={handleToggleCommentLike}
        onOpenAiTeacher={onOpenAiTeacher}
      />

      {/* Full-Screen 分享转发 Page (Triggered by 分享 on card or detail bottom bar) */}
      <SharePostOverlay
        post={activeSharingPost}
        portalContainer={portalTarget}
        onClose={() => setSharingPostId(null)}
        onPublishShare={handlePublishShare}
      />

      {/* Full-Screen 1:1 用户个人主页 (27_用户个人主页.png) */}
      {profileAuthor &&
        portalTarget &&
        createPortal(
          <UserProfileOverlay
            authorName={profileAuthor.name}
            avatarUrl={profileAuthor.avatarUrl}
            isOfficial={profileAuthor.isOfficial}
            initialFollowed={profileAuthor.followed}
            posts={posts}
            onClose={() => setProfileAuthor(null)}
            onToggleFollow={() => {
              if (profileAuthor.postId) toggleFollow(profileAuthor.postId);
            }}
            onSelectPost={(postId) => {
              const exists = posts.some((p) => p.id === postId);
              if (exists) {
                setProfileAuthor(null);
                setDetailPostId(postId);
              }
            }}
          />,
          portalTarget
        )}

      {/* Subtle Floating Toast Feedback */}
      {toastMsg &&
        portalTarget &&
        createPortal(
          <div className="pointer-events-none absolute inset-x-0 bottom-24 z-[90] flex justify-center px-6">
            <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px] font-medium shadow-lg backdrop-blur-md animate-fade-scale">
              {toastMsg}
            </div>
          </div>,
          portalTarget
        )}
    </div>
  );
};
