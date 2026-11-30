import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  Check,
  ThumbsUp,
  MessageSquare,
  Star,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { FeedComment, FeedPost } from '../types/app';
import { FenbiLogo, FenbiMascotAvatar, StatusBar } from './FenbiIcons';
import { CONTENT_AVATARS, TEACHER_AVATARS } from '../data/fenbiData';

export const INITIAL_COMMENTS_BY_POST: Record<string, FeedComment[]> = {
  f1: [
    {
      id: 'c_f1_1',
      author: '用户095gx6',
      avatarUrl: CONTENT_AVATARS.studentCat,
      badge: '行测',
      timeLocation: '09:26 · 来自湖南',
      content: '特殊线条秒杀法太实用了！之前平面拼合每次都要画两分钟，用平行等长边排除干扰项 20 秒就能出答案。',
      likes: 15,
      liked: false,
    },
    {
      id: 'c_f1_2',
      author: '用户09qNt3',
      avatarUrl: CONTENT_AVATARS.studentGirl,
      badge: '申论',
      timeLocation: '09:49 · 来自湖南',
      content: '刚刷完 15 道图形推理真题，按这个思路正确率直接拉到 90% 了！',
      likes: 8,
      liked: false,
    },
    {
      id: 'c_f1_3',
      author: '上岸冲刺小陈',
      avatarUrl: CONTENT_AVATARS.seniorZhou,
      timeLocation: '10:12 · 来自江苏',
      content: '收藏了！求老师下次再出一期立体拼合和六面体折纸盒的速解技巧~',
      likes: 6,
      liked: false,
    },
  ],
  f2: [
    {
      id: 'c_f2_1',
      author: '用户095gx6',
      avatarUrl: CONTENT_AVATARS.studentCat,
      badge: '申论',
      timeLocation: '09:26 · 来自湖南',
      content: '冲刺阶段确实容易慌，按 AI 老师给的薄弱模块清单每天定时刷一套，感觉节奏稳多了。',
      likes: 23,
      liked: false,
    },
    {
      id: 'c_f2_2',
      author: '努力考公的林同学',
      avatarUrl: CONTENT_AVATARS.studentGirl,
      badge: '国考',
      timeLocation: '11:05 · 来自山东',
      content: '资料分析和判断推理的错题复盘特别管用，坚持最后两周一起上岸！',
      likes: 11,
      liked: false,
    },
  ],
  f3: [
    {
      id: 'c_f3_1',
      author: '江浙沪上岸锦鲤',
      avatarUrl: CONTENT_AVATARS.studentGirl,
      badge: '行测',
      timeLocation: '1小时前 · 来自浙江',
      content: '请问学长资料分析 22 分钟做完 20 题是怎么提速的？我现在每次都要 28 分钟左右。',
      likes: 19,
      liked: false,
    },
    {
      id: 'c_f3_2',
      author: '用户09qNt3',
      avatarUrl: CONTENT_AVATARS.studentCat,
      badge: '申论',
      timeLocation: '42分钟前 · 来自安徽',
      content: '政治理论错题标出处这个习惯真的神，考前一周只看错题本效率高太多了。',
      likes: 9,
      liked: false,
    },
  ],
  f4: [
    {
      id: 'c_f4_1',
      author: '用户095gx6',
      avatarUrl: CONTENT_AVATARS.studentGirl,
      badge: '申论',
      timeLocation: '昨天 21:14 · 来自北京',
      content: '这个“五段三分式”开头太流畅了，明天模拟考直接套用试试看！',
      likes: 31,
      liked: false,
    },
    {
      id: 'c_f4_2',
      author: '笔试必过阿远',
      avatarUrl: CONTENT_AVATARS.seniorZhou,
      timeLocation: '昨天 22:08 · 来自广东',
      content: '感谢分享，已经抄到金句本里背诵了，祝大家申论都能上 75+！',
      likes: 14,
      liked: false,
    },
  ],
  f5: [
    {
      id: 'c_f5_1',
      author: '早起刷题打卡号',
      avatarUrl: CONTENT_AVATARS.studyCircle,
      badge: '国考',
      timeLocation: '8分钟前 · 来自四川',
      content: '今日打卡：政治理论 30 题正确率 83%，资料分析 4 篇全对！明天继续冲！',
      likes: 12,
      liked: false,
    },
    {
      id: 'c_f5_2',
      author: '用户09qNt3',
      avatarUrl: CONTENT_AVATARS.studentCat,
      badge: '申论',
      timeLocation: '3分钟前 · 来自河南',
      content: '第 18 天打卡报道，互相监督真的比一个人死磕容易坚持。',
      likes: 7,
      liked: false,
    },
  ],
};

const LIKER_AVATARS = [
  CONTENT_AVATARS.studentGirl,
  CONTENT_AVATARS.studentCat,
  CONTENT_AVATARS.seniorZhou,
  CONTENT_AVATARS.studyCircle,
  TEACHER_AVATARS[1],
  TEACHER_AVATARS[2],
];

interface LikeEffectButtonProps {
  liked: boolean;
  count?: number;
  onToggle: () => void;
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
  className?: string;
}

export const LikeEffectButton: React.FC<LikeEffectButtonProps> = ({
  liked,
  count,
  onToggle,
  size = 'md',
  iconOnly = false,
  className = '',
}) => {
  const [burstKey, setBurstKey] = useState(0);
  const [bursting, setBursting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const willLike = !liked;
    onToggle();
    if (willLike) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setBurstKey((k) => k + 1);
      setBursting(true);
      timerRef.current = window.setTimeout(() => {
        setBursting(false);
      }, 650);
    } else {
      setBursting(false);
    }
  };

  const iconSizeClass =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-[21px] h-[21px]' : 'w-4 h-4';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative inline-flex items-center gap-1.5 select-none cursor-pointer transition-colors ${
        liked ? 'text-[#2E74FF] font-semibold' : 'text-slate-500 hover:text-slate-700'
      } ${className}`}
      aria-label={liked ? '取消点赞' : '点赞'}
    >
      <span className="relative inline-flex items-center justify-center">
        {bursting && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {/* Expanding halo ring */}
            <span className="absolute left-1/2 top-1/2 w-5 h-5 rounded-full border-2 border-[#2E74FF]/70 animate-like-ring" />
            {/* 6 radial burst confetti particles */}
            <span className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#2E74FF] animate-like-s1" />
            <span className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#FF6B4A] animate-like-s2" />
            <span className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#FFB800] animate-like-s3" />
            <span className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-like-s4" />
            <span className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#FF8A3D] animate-like-s5" />
            <span className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-[#34C759] animate-like-s6" />
            {/* Floating +1 micro-feedback */}
            <span className="absolute left-1/2 -top-1 text-[10.5px] font-bold text-[#2E74FF] whitespace-nowrap animate-like-float">
              +1
            </span>
          </span>
        )}
        <ThumbsUp
          className={`${iconSizeClass} transition-transform ${
            bursting ? 'animate-like-pop' : ''
          } ${liked ? 'fill-[#2E74FF] text-[#2E74FF]' : ''}`}
          strokeWidth={liked ? 2 : 1.75}
        />
      </span>
      {!iconOnly && count !== undefined && (
        <span className="tabular-nums leading-none">{count}</span>
      )}
    </button>
  );
};

interface SharePostOverlayProps {
  post: FeedPost | null;
  portalContainer: HTMLElement | null;
  onClose: () => void;
  onPublishShare: (post: FeedPost, thought: string, alsoComment: boolean) => void;
}

export const SharePostOverlay: React.FC<SharePostOverlayProps> = ({
  post,
  portalContainer,
  onClose,
  onPublishShare,
}) => {
  const [thought, setThought] = useState('');
  const [alsoComment, setAlsoComment] = useState(true);

  useEffect(() => {
    if (post) {
      setThought('');
      setAlsoComment(true);
    }
  }, [post]);

  if (!post || !portalContainer) return null;

  const targetPost = post.repostedPost
    ? {
        isPinned: post.repostedPost.isPinned,
        hashtag: post.repostedPost.hashtag,
        title: post.repostedPost.title,
        content: post.repostedPost.content,
        imageUrl: post.repostedPost.imageUrl,
        author: post.repostedPost.author,
      }
    : {
        isPinned: post.isPinned,
        hashtag: post.hashtag,
        title: post.title,
        content: post.content,
        imageUrl: post.imageUrl,
        author: post.author,
      };

  const handleSubmit = () => {
    onPublishShare(post, thought.trim(), alsoComment);
  };

  return createPortal(
    <div className="absolute inset-0 z-[75] bg-white flex flex-col animate-slide-up">
      {/* Official Apple iOS 54px Status Bar */}
      <div className="bg-white shrink-0">
        <StatusBar time="9:41" />
      </div>

      {/* Header: 取消 | 发表 */}
      <header className="h-11 px-4 flex items-center justify-between bg-white shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="text-[15.5px] font-medium text-[#1E222B] hover:text-slate-600 cursor-pointer py-1"
        >
          取消
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="text-[15.5px] font-semibold text-[#2E74FF] hover:text-[#1D5EE6] cursor-pointer py-1"
        >
          发表
        </button>
      </header>

      {/* Scrollable Share Composer Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-6 flex flex-col">
        <textarea
          autoFocus
          rows={5}
          maxLength={140}
          value={thought}
          onChange={(e) => setThought(e.target.value)}
          placeholder="说点分享心得吧........."
          className="w-full min-h-[124px] text-[15px] leading-relaxed text-[#1E222B] placeholder:text-[#C5CAD3] caret-[#2E74FF] bg-transparent outline-none resize-none"
        />

        {/* Embedded Original Post Card (Matches Reference Screenshot 1) */}
        <div className="mt-2 rounded-[12px] bg-[#F7F8FA] p-3.5">
          {(targetPost.isPinned || targetPost.hashtag || targetPost.title) && (
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {targetPost.isPinned && (
                <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-[4px] bg-[#3A7AFE] text-white text-[10.5px] font-bold shrink-0">
                  顶
                </span>
              )}
              {targetPost.hashtag && (
                <span className="text-[14.5px] font-medium text-[#3A7AFE]">
                  {targetPost.hashtag}
                </span>
              )}
              {targetPost.title && (
                <span className="text-[14.5px] font-semibold text-[#1E222B] leading-snug">
                  {targetPost.title}
                </span>
              )}
            </div>
          )}

          <p className="text-[13.5px] text-[#333945] leading-[1.65] whitespace-pre-line line-clamp-4">
            {targetPost.content}
          </p>

          {targetPost.imageUrl && (
            <div className="mt-3 w-[148px] h-[148px] rounded-[10px] overflow-hidden bg-white border border-slate-100">
              <img
                src={targetPost.imageUrl}
                alt={targetPost.title || targetPost.author}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {!targetPost.imageUrl && post.hasImagePlaceholder && (
            <div className="mt-3 w-[132px] h-[132px] rounded-[10px] bg-white border border-slate-100 flex flex-col items-center justify-center gap-2">
              <FenbiLogo className="w-9 h-9 opacity-45" />
              <span className="text-[11px] text-slate-400">AI 冲刺备考计划</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Toolbar: 同时评论 + 0/140 */}
      <div className="shrink-0 bg-white border-t border-slate-100 px-4 pt-3 pb-7 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setAlsoComment((prev) => !prev)}
          className="inline-flex items-center gap-2 cursor-pointer select-none"
        >
          <span
            className={`w-[18px] h-[18px] rounded-[4px] flex items-center justify-center transition-colors border ${
              alsoComment
                ? 'bg-[#EEF4FF] border-[#7EA8FF] text-[#2E74FF]'
                : 'bg-white border-slate-300 text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5" strokeWidth={2.75} />
          </span>
          <span
            className={`text-[13.5px] transition-colors ${
              alsoComment ? 'text-[#8C93A0]' : 'text-slate-400'
            }`}
          >
            同时评论
          </span>
        </button>

        <span
          className={`text-[13px] tabular-nums ${
            thought.length >= 130 ? 'text-rose-500 font-medium' : 'text-[#A0A7B4]'
          }`}
        >
          {thought.length}/140
        </span>
      </div>
    </div>,
    portalContainer
  );
};

interface PostDetailOverlayProps {
  post: FeedPost | null;
  comments: FeedComment[];
  portalContainer: HTMLElement | null;
  onClose: () => void;
  onToggleFollow: (postId: string) => void;
  onToggleLikePost: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onOpenShare: (post: FeedPost) => void;
  onAddComment: (postId: string, content: string, replyTo?: string) => void;
  onToggleCommentLike: (postId: string, commentId: string) => void;
  onOpenAiTeacher: () => void;
}

export const PostDetailOverlay: React.FC<PostDetailOverlayProps> = ({
  post,
  comments,
  portalContainer,
  onClose,
  onToggleFollow,
  onToggleLikePost,
  onToggleBookmark,
  onOpenShare,
  onAddComment,
  onToggleCommentLike,
  onOpenAiTeacher,
}) => {
  const [draft, setDraft] = useState('');
  const [replyTarget, setReplyTarget] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const commentsSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft('');
    setReplyTarget(null);
  }, [post?.id]);

  if (!post || !portalContainer) return null;

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddComment(post.id, draft.trim(), replyTarget || undefined);
    setDraft('');
    setReplyTarget(null);
  };

  const handleStartReply = (authorName: string) => {
    setReplyTarget(authorName);
    inputRef.current?.focus();
  };

  const handleScrollToComments = () => {
    commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const totalDisplayComments = Math.max(post.comments, comments.length);

  return createPortal(
    <div className="absolute inset-0 z-[70] bg-white flex flex-col animate-slide-in-right">
      {/* Official Apple iOS 54px Status Bar */}
      <div className="bg-white shrink-0">
        <StatusBar time="9:41" />
      </div>

      {/* Navigation Header: < | 动态详情 */}
      <header className="h-11 px-3 flex items-center justify-between bg-white border-b border-slate-100 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#1E222B] cursor-pointer"
          aria-label="返回发现"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={2} />
        </button>
        <h2 className="text-[16px] font-semibold text-[#1E222B]">动态详情</h2>
        <div className="w-8" />
      </header>

      {/* Scrollable Post Content + Comments */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#F5F7FA]">
        {/* Original Post Card */}
        <section className="bg-white px-4 pt-4 pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                {post.avatarUrl ? (
                  <img
                    src={post.avatarUrl}
                    alt={post.author}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-slate-100"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-100 bg-[#EEF4FF]">
                    <FenbiMascotAvatar className="w-full h-full" />
                  </div>
                )}
                {(post.authorType === 'official' || post.authorType === 'ai') && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#2E74FF] border-[1.5px] border-white flex items-center justify-center text-white text-[9px] font-extrabold leading-none">
                    V
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#1E222B] truncate">
                  {post.author}
                </div>
                <div className="text-[12px] text-[#9AA1AE] mt-0.5">{post.timeOrTag}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleFollow(post.id)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer shrink-0 ${
                post.followed
                  ? 'bg-slate-100 text-slate-500'
                  : 'bg-[#EEF5FF] text-[#2E74FF] hover:bg-[#DCEBFF]'
              }`}
            >
              {post.followed ? '已关注' : '+ 关注'}
            </button>
          </div>

          {/* Hashtag + Title */}
          {(post.hashtag || post.title) && (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {post.hashtag && (
                <span className="text-[15px] font-medium text-[#2E74FF]">{post.hashtag}</span>
              )}
              {post.title && (
                <h1 className="text-[15.5px] font-bold text-[#1E222B] leading-snug">
                  {post.title}
                </h1>
              )}
            </div>
          )}

          {/* Body Content */}
          <p className="mt-2 text-[14.5px] text-[#262B35] leading-[1.7] whitespace-pre-line">
            {post.content}
          </p>

          {/* Post Media */}
          {post.imageUrl && (
            <div className="mt-3.5 w-[210px] max-w-full rounded-[12px] overflow-hidden border border-slate-100 bg-slate-50">
              <img
                src={post.imageUrl}
                alt={post.title || post.author}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>
          )}

          {post.hasImagePlaceholder && !post.imageUrl && (
            <div
              onClick={onOpenAiTeacher}
              className="mt-3.5 w-40 h-40 rounded-xl bg-slate-100 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#EEF4FF] transition-colors"
            >
              <FenbiLogo className="w-11 h-11 opacity-35" />
              <span className="text-[11.5px] text-slate-400">点击咨询 AI 老师</span>
            </div>
          )}

          {/* Embedded Reposted Post if applicable */}
          {post.repostedPost && (
            <div className="mt-3 rounded-[12px] bg-[#F7F8FA] p-3">
              <div className="text-[12.5px] font-semibold text-slate-800">
                @{post.repostedPost.author}
                {post.repostedPost.title ? ` · ${post.repostedPost.title}` : ''}
              </div>
              <p className="mt-1 text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                {post.repostedPost.content}
              </p>
            </div>
          )}

          {/* Liker Avatars Strip + Interactive Like Button (Matches Reference Screenshot 2) */}
          <div className="mt-5 pt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {post.liked && (
                <div className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-[#2E74FF]/30 bg-white shrink-0 animate-fade-scale">
                  <FenbiMascotAvatar className="w-full h-full" />
                </div>
              )}
              {LIKER_AVATARS.slice(0, post.liked ? 5 : 6).map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt="点赞同学"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-slate-100 shrink-0"
                />
              ))}
            </div>

            <LikeEffectButton
              liked={!!post.liked}
              count={post.likes}
              onToggle={() => onToggleLikePost(post.id)}
              size="md"
              className="text-[13.5px] py-1 px-1"
            />
          </div>
        </section>

        {/* Section Gap */}
        <div className="h-2 bg-[#F5F7FA]" />

        {/* All Comments Section (全部评论) */}
        <section ref={commentsSectionRef} className="bg-white px-4 pt-4 pb-8 min-h-[280px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15.5px] font-semibold text-[#1E222B]">全部评论</h3>
            <span className="text-[12px] text-slate-400 tabular-nums">
              共 {totalDisplayComments} 条
            </span>
          </div>

          <div className="space-y-5">
            {comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-2.5">
                {comment.avatarUrl ? (
                  <img
                    src={comment.avatarUrl}
                    alt={comment.author}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-slate-100 shrink-0 mt-0.5"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-100 shrink-0 mt-0.5 bg-[#EEF4FF]">
                    <FenbiMascotAvatar className="w-full h-full" />
                  </div>
                )}

                <div className="flex-1 min-w-0 pb-4 border-b border-slate-100/80 last:border-b-0">
                  {/* Author Name (Orange-Amber) + Optional Subject Badge */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[13.5px] font-medium text-[#DF7A28]">
                      {comment.author}
                    </span>
                    {comment.badge && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-[#FFF2E5] text-[#7A3E12] text-[10px] font-semibold">
                        <ShieldCheck className="w-2.5 h-2.5 text-[#7A3E12]" />
                        <span>{comment.badge}</span>
                      </span>
                    )}
                  </div>

                  {/* Time & Region */}
                  <div className="text-[11.5px] text-[#A0A7B4] mt-0.5">
                    {comment.timeLocation}
                  </div>

                  {/* Comment Body */}
                  <p className="mt-2 text-[14px] text-[#1E222B] leading-[1.6] break-words">
                    {comment.replyTo && (
                      <span className="text-[#2E74FF] mr-1">回复 @{comment.replyTo}：</span>
                    )}
                    {comment.content}
                  </p>

                  {/* Footer Actions: 回复 | 点赞 */}
                  <div className="mt-2.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleStartReply(comment.author)}
                      className="text-[12px] text-[#9AA1AE] hover:text-slate-700 cursor-pointer"
                    >
                      回复
                    </button>

                    <LikeEffectButton
                      liked={!!comment.liked}
                      count={comment.likes}
                      onToggle={() => onToggleCommentLike(post.id, comment.id)}
                      size="sm"
                      className="text-[12px]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Fixed Bottom Comment & Action Bar (Matches Reference Screenshot 2) */}
      <div className="shrink-0 bg-white border-t border-slate-100 px-3.5 pt-2.5 pb-6">
        {replyTarget && (
          <div className="mb-1.5 flex items-center justify-between px-2 text-[11.5px] text-[#2E74FF]">
            <span>正在回复 @{replyTarget}</span>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              取消
            </button>
          </div>
        )}

        <div className="flex items-center gap-3">
          <form onSubmit={handleSubmitComment} className="flex-1 flex items-center gap-2 min-w-0">
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={replyTarget ? `回复 @${replyTarget}...` : '我也说两句...'}
              className="w-full h-9 px-3.5 rounded-full bg-[#F5F7FA] text-[13.5px] text-[#1E222B] placeholder:text-[#A4ABB8] outline-none focus:ring-1 focus:ring-[#2E74FF]/40"
            />
            {draft.trim() && (
              <button
                type="submit"
                className="px-3.5 h-9 rounded-full bg-[#2E74FF] text-white text-[13px] font-semibold shrink-0 cursor-pointer hover:bg-[#1E63EB]"
              >
                发送
              </button>
            )}
          </form>

          {!draft.trim() && (
            <div className="flex items-center gap-4 shrink-0 pr-0.5 text-slate-600">
              {/* Comment count icon with coral-orange pill badge */}
              <button
                type="button"
                onClick={handleScrollToComments}
                className="relative inline-flex items-center justify-center hover:text-slate-900 cursor-pointer"
                aria-label="查看评论"
              >
                <MessageSquare className="w-[21px] h-[21px]" strokeWidth={1.75} />
                <span className="absolute -top-2 -right-2.5 min-w-[20px] h-[15px] px-1 rounded-full bg-[#FF6B4A] text-white text-[9.5px] font-bold flex items-center justify-center leading-none tabular-nums">
                  {totalDisplayComments}
                </span>
              </button>

              {/* Like button with celebratory micro-animation */}
              <LikeEffectButton
                liked={!!post.liked}
                onToggle={() => onToggleLikePost(post.id)}
                size="lg"
                iconOnly
              />

              {/* Bookmark / Star toggle */}
              <button
                type="button"
                onClick={() => onToggleBookmark(post.id)}
                className={`inline-flex items-center justify-center cursor-pointer transition-transform active:scale-90 ${
                  post.bookmarked ? 'text-amber-500' : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label={post.bookmarked ? '取消收藏' : '收藏动态'}
              >
                <Star
                  className={`w-[21px] h-[21px] ${post.bookmarked ? 'fill-amber-400 text-amber-500' : ''}`}
                  strokeWidth={1.75}
                />
              </button>

              {/* Share icon (Opens Share/Repost Composer Page) */}
              <button
                type="button"
                onClick={() => onOpenShare(post)}
                className="inline-flex items-center justify-center text-slate-600 hover:text-[#2E74FF] cursor-pointer transition-colors"
                aria-label="分享动态"
              >
                <ExternalLink className="w-[20px] h-[20px]" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    portalContainer
  );
};
