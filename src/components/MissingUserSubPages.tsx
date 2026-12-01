import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  MoreHorizontal,
  ExternalLink,
  MessageSquare,
  ThumbsUp,
  HelpCircle,
} from 'lucide-react';
import { FeedPost } from '../types/app';
import { FenbiMascotAvatar, StatusBar } from './FenbiIcons';

/**
 * 1:1 还原 27_用户个人主页.png — 发现页「个人动态」主页
 */
export const UserProfileOverlay: React.FC<{
  authorName: string;
  avatarUrl?: string;
  isOfficial?: boolean;
  initialFollowed?: boolean;
  posts: FeedPost[];
  onClose: () => void;
  onToggleFollow?: () => void;
  onSelectPost?: (postId: string) => void;
}> = ({
  authorName,
  avatarUrl,
  isOfficial = true,
  initialFollowed = false,
  posts,
  onClose,
  onToggleFollow,
  onSelectPost,
}) => {
  const [followed, setFollowed] = useState(initialFollowed);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1500);
  };

  const authorPosts = posts.filter((p) => p.author === authorName);
  const displayPosts =
    authorPosts.length > 0
      ? authorPosts
      : [
          {
            id: 'profile_default_1',
            author: authorName,
            authorType: 'official' as const,
            timeOrTag: '2026-11-29',
            hashtag: '#27国考#',
            title: '【参与有奖】',
            content: '国考告一段落，考完的感受、想吐槽的点，都来评论区说说吧，大家一起聊聊~',
            category: '推荐' as const,
            views: 3200,
            shares: 43,
            comments: 447,
            likes: 72,
            liked: true,
            followed: false,
          },
          {
            id: 'profile_default_2',
            author: authorName,
            authorType: 'official' as const,
            timeOrTag: '2026-11-29',
            hashtag: '#27国考#',
            content:
              '愿大家进考场不慌，看题有思路，落笔有底气，把自己的最佳状态拿出来，考出满意成绩！！！小粉笔在这儿给你们加油！',
            category: '推荐' as const,
            views: 1980,
            shares: 18,
            comments: 126,
            likes: 95,
            liked: false,
            followed: false,
          },
        ];

  return (
    <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-slide-up overflow-hidden">
      {/* Top Decorative Yellow & Fenbi-Blue Circles matching 27_用户个人主页.png */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-9 left-8 w-20 h-20 rounded-full bg-[#FFD22E]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 w-[160px] h-[160px] rounded-full bg-[#3A7AFE]"
      />

      <div className="relative z-10">
        <StatusBar time="3:56" />
        {/* Nav Header */}
        <div className="h-[44px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
          </button>
          <h2 className="text-[16.5px] font-semibold text-[#1E222B]">个人动态</h2>
          <button
            type="button"
            onClick={() => showNotice('已复制主页链接')}
            aria-label="更多"
            className="w-9 h-9 flex items-center justify-center text-white cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar">
        {/* Profile Hero Block */}
        <div className="px-5 pt-4 pb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[22px] font-bold text-[#1E222B] truncate">{authorName}</h1>
            <div className="mt-2.5 flex items-center gap-4 text-[14px] tabular-nums">
              <span>
                <strong className="font-bold text-[#1E222B]">
                  {isOfficial ? '168123' : '326'}
                </strong>
                <span className="ml-1 text-[#8E95A2] text-[13px]">· 粉丝</span>
              </span>
              <span>
                <strong className="font-bold text-[#1E222B]">{isOfficial ? '76' : '28'}</strong>
                <span className="ml-1 text-[#8E95A2] text-[13px]">· 关注</span>
              </span>
            </div>
            <div className="mt-2 text-[12.5px] text-[#8E95A2]">IP属地：北京</div>
          </div>

          <div className="relative shrink-0 mt-1">
            <div className="w-[68px] h-[68px] rounded-full overflow-hidden border-[3px] border-white shadow-[0_6px_18px_rgba(46,116,255,0.16)] bg-[#EEF4FF]">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={authorName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <FenbiMascotAvatar className="w-full h-full" />
              )}
            </div>
            {isOfficial && (
              <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#2E74FF] border-2 border-white text-white text-[10px] font-black flex items-center justify-center">
                V
              </span>
            )}
          </div>
        </div>

        {/* Sticky Sub-tab: 动态 + Follow Button */}
        <div className="sticky top-0 z-20 bg-white px-5 py-2.5 border-b border-[#F1F3F6] flex items-center justify-between">
          <div className="relative pb-1">
            <span className="text-[15px] font-semibold text-[#1E222B]">动态</span>
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[18px] h-[3px] rounded-full bg-[#2E74FF]" />
          </div>
          <button
            type="button"
            onClick={() => {
              setFollowed((v) => !v);
              onToggleFollow?.();
              showNotice(!followed ? `已关注 ${authorName}` : '已取消关注');
            }}
            className={`px-3.5 py-1 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
              followed ? 'bg-[#F2F4F7] text-[#8E95A2]' : 'bg-[#EEF5FF] text-[#2E74FF]'
            }`}
          >
            {followed ? '已关注' : '+关注'}
          </button>
        </div>

        {/* User Feed List */}
        <div className="divide-y-[8px] divide-[#F5F7FA] pb-10">
          {displayPosts.map((post) => {
            const isLiked = likedIds[post.id] ?? !!post.liked;
            const likeCount =
              post.likes + (isLiked === !!post.liked ? 0 : isLiked ? 1 : -1);
            return (
              <article key={post.id} className="px-4 py-4 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="relative w-9 h-9 shrink-0">
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#EEF4FF] border border-slate-100">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={authorName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FenbiMascotAvatar className="w-full h-full" />
                        )}
                      </div>
                      {isOfficial && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#2E74FF] border border-white text-white text-[8px] font-black flex items-center justify-center">
                          V
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-[14px] font-semibold text-[#1E222B]">
                        {post.author}
                      </div>
                      <div className="text-[11px] text-[#9AA1AE]">{post.timeOrTag}</div>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => onSelectPost?.(post.id)}
                  className="mt-2.5 cursor-pointer"
                >
                  {(post.hashtag || post.title) && (
                    <div className="text-[14.5px] leading-snug mb-1">
                      {post.hashtag && (
                        <span className="text-[#2E74FF] font-medium mr-1">{post.hashtag}</span>
                      )}
                      {post.title && (
                        <span className="font-semibold text-[#1E222B]">{post.title}</span>
                      )}
                    </div>
                  )}
                  <p className="text-[14px] text-[#2C3440] leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>
                </div>

                {/* Action Row */}
                <div className="mt-3.5 pt-2.5 border-t border-[#F4F5F7] grid grid-cols-3 text-[12.5px] text-[#7D8594] tabular-nums">
                  <button
                    type="button"
                    onClick={() => showNotice('已复制动态链接')}
                    className="flex items-center justify-center gap-1.5 py-1 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.7} />
                    <span>{post.shares || '分享'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPost?.(post.id)}
                    className="flex items-center justify-center gap-1.5 py-1 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" strokeWidth={1.7} />
                    <span>{post.comments || '评论'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLikedIds((prev) => ({ ...prev, [post.id]: !isLiked }))
                    }
                    className={`flex items-center justify-center gap-1.5 py-1 cursor-pointer ${
                      isLiked ? 'text-[#FF4D4F]' : ''
                    }`}
                  >
                    <ThumbsUp
                      className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`}
                      strokeWidth={1.7}
                    />
                    <span>{Math.max(0, likeCount)}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-16 z-30 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px]">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 1:1 还原 40_扫一扫.png — 扫码取景页
 */
export const QrScannerOverlay: React.FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="absolute inset-0 z-[85] bg-black flex flex-col animate-fade-scale">
      <StatusBar time="4:04" dark />

      {/* Top Bar: Back & Help */}
      <div className="h-[46px] px-3 flex items-center justify-between text-white shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-[23px] h-[23px]" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={() => showNotice('支持扫描粉笔图书二维码、网页端登录码及课程兑换码')}
          aria-label="扫码帮助"
          className="w-9 h-9 flex items-center justify-center cursor-pointer"
        >
          <HelpCircle className="w-[20px] h-[20px]" strokeWidth={1.8} />
        </button>
      </div>

      {/* Viewfinder Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-10">
        <div
          onClick={() => showNotice('未检测到二维码，请将图书或网页二维码对准取景框')}
          className="relative w-[240px] h-[240px] cursor-pointer"
        >
          {/* 4 Blue Corner Brackets matching 40_扫一扫.png */}
          <span className="absolute top-0 left-0 w-4 h-4 border-t-[3px] border-l-[3px] border-[#2563EB] rounded-tl-[2px]" />
          <span className="absolute top-0 right-0 w-4 h-4 border-t-[3px] border-r-[3px] border-[#2563EB] rounded-tr-[2px]" />
          <span className="absolute bottom-0 left-0 w-4 h-4 border-b-[3px] border-l-[3px] border-[#2563EB] rounded-bl-[2px]" />
          <span className="absolute bottom-0 right-0 w-4 h-4 border-b-[3px] border-r-[3px] border-[#2563EB] rounded-br-[2px]" />

          {/* Subtle Blue Scan Line */}
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#2E74FF]/80 to-transparent shadow-[0_0_12px_rgba(46,116,255,0.8)] animate-pulse" />
        </div>
      </div>

      {/* Bottom Hint matching 40_扫一扫.png */}
      <div className="pb-14 text-center">
        <p className="text-[13.5px] text-[#7D8594]">请将二维码置于取景框内</p>
      </div>

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-30 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-white/18 backdrop-blur-md text-white text-[12.5px]">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 1:1 还原 45_修改密码.png — 修改密码表单页
 */
export const ChangePasswordOverlay: React.FC<{
  onClose: () => void;
  onSuccess: (msg: string) => void;
}> = ({ onClose, onSuccess }) => {
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState('');

  const canSubmit = oldPwd.length >= 6 && newPwd.length >= 6 && confirmPwd.length >= 6;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    if (newPwd !== confirmPwd) {
      setError('两次输入的新密码不一致');
      return;
    }
    onSuccess('密码修改成功');
    onClose();
  };

  return (
    <div className="absolute inset-0 z-[88] bg-white flex flex-col animate-slide-up">
      <StatusBar time="4:07" />
      <div className="h-[44px] px-3 flex items-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="px-9 pt-8 flex-1">
        <h1 className="text-[22px] font-bold text-[#1E222B] mb-8">修改密码</h1>

        <div className="space-y-5">
          <input
            type="password"
            value={oldPwd}
            onChange={(e) => {
              setOldPwd(e.target.value);
              setError('');
            }}
            placeholder="请输入旧密码"
            className="w-full pb-2.5 border-b border-[#ECEFF4] focus:border-[#2E74FF] text-[15px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none transition-colors"
          />
          <input
            type="password"
            value={newPwd}
            onChange={(e) => {
              setNewPwd(e.target.value);
              setError('');
            }}
            placeholder="请输入新密码"
            className="w-full pb-2.5 border-b border-[#ECEFF4] focus:border-[#2E74FF] text-[15px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none transition-colors"
          />
          <input
            type="password"
            value={confirmPwd}
            onChange={(e) => {
              setConfirmPwd(e.target.value);
              setError('');
            }}
            placeholder="请再次输入新密码"
            className="w-full pb-2.5 border-b border-[#ECEFF4] focus:border-[#2E74FF] text-[15px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none transition-colors"
          />
        </div>

        <p className="mt-3 text-[12px] text-[#7D8594] leading-relaxed">
          请设置6位以上包含数字、字母和特殊符号中至少两种组合的密码
        </p>

        {error && <p className="mt-2 text-[12px] text-[#FF4D4F]">{error}</p>}

        <button
          type="submit"
          disabled={!canSubmit}
          className={`mt-8 w-full h-[46px] rounded-full text-[15.5px] font-medium text-white transition-colors ${
            canSubmit
              ? 'bg-[#2E74FF] cursor-pointer active:scale-[0.99]'
              : 'bg-[#94B9FF] cursor-not-allowed'
          }`}
        >
          提交
        </button>
      </form>
    </div>
  );
};

/**
 * 1:1 还原 46_更换手机号.png — 验证当前账号 / 更换手机号页
 */
export const ChangePhoneOverlay: React.FC<{
  phone?: string;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}> = ({ phone = '13470030630', onClose, onSuccess }) => {
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countdown]);

  const canNext = code.trim().length >= 4;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canNext) return;
    onSuccess('手机号验证通过');
    onClose();
  };

  return (
    <div className="absolute inset-0 z-[88] bg-white flex flex-col animate-slide-up">
      <StatusBar time="4:07" />
      <div className="h-[44px] px-3 flex items-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="px-9 pt-8 flex-1">
        <h1 className="text-[22px] font-bold text-[#1E222B]">验证当前账号</h1>

        <div className="mt-7 text-[19px] font-medium text-[#1E222B] tabular-nums tracking-wide">
          {phone || '13470030630'}
        </div>

        <div className="mt-7 pb-2.5 border-b border-[#ECEFF4] flex items-center justify-between gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="请输入验证码"
            className="flex-1 text-[15px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none"
          />
          <button
            type="button"
            disabled={countdown > 0}
            onClick={() => {
              setCountdown(60);
              setCode('6688');
            }}
            className={`text-[14px] shrink-0 cursor-pointer ${
              countdown > 0 ? 'text-[#9AA1AE]' : 'text-[#2E74FF]'
            }`}
          >
            {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
          </button>
        </div>

        <button
          type="submit"
          disabled={!canNext}
          className={`mt-9 w-full h-[46px] rounded-full text-[15.5px] font-medium text-white transition-colors ${
            canNext
              ? 'bg-[#2E74FF] cursor-pointer active:scale-[0.99]'
              : 'bg-[#94B9FF] cursor-not-allowed'
          }`}
        >
          下一步
        </button>

        <p className="mt-6 text-[12px] text-[#8E95A2] leading-relaxed">
          1.关联手机号180天只能修改一次，修改成功后即消耗修改次数，请谨慎修改。
        </p>
      </form>
    </div>
  );
};

export interface ShippingAddressItem {
  id: string;
  name: string;
  phone: string;
  region: string;
  detail: string;
}

/**
 * 1:1 还原 47_我的收货地址.png 下的「添加新地址」表单页
 */
export const AddAddressFormOverlay: React.FC<{
  onClose: () => void;
  onSave: (addr: ShippingAddressItem) => void;
}> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('北京市 朝阳区');
  const [detail, setDetail] = useState('');

  const canSave = name.trim() && phone.trim() && detail.trim();

  return (
    <div className="absolute inset-0 z-[89] bg-[#F7F8FA] flex flex-col animate-slide-up">
      <StatusBar time="4:08" />
      <div className="h-[46px] px-3 bg-white flex items-center justify-between border-b border-[#F2F3F5] shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
        <h2 className="text-[16.5px] font-semibold text-[#1E222B]">添加新地址</h2>
        <div className="w-9" />
      </div>

      <div className="mt-2.5 bg-white px-4 divide-y divide-[#F3F4F6]">
        <div className="py-3.5 flex items-center gap-3">
          <span className="w-16 text-[14px] text-[#454D5B] shrink-0">收货人</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="请填写收货人姓名"
            className="flex-1 text-[14px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none"
          />
        </div>
        <div className="py-3.5 flex items-center gap-3">
          <span className="w-16 text-[14px] text-[#454D5B] shrink-0">手机号</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="请填写收货人手机号"
            className="flex-1 text-[14px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none"
          />
        </div>
        <div className="py-3.5 flex items-center gap-3">
          <span className="w-16 text-[14px] text-[#454D5B] shrink-0">所在地区</span>
          <input
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="flex-1 text-[14px] text-[#1E222B] outline-none"
          />
        </div>
        <div className="py-3.5 flex items-start gap-3">
          <span className="w-16 text-[14px] text-[#454D5B] shrink-0 pt-0.5">详细地址</span>
          <textarea
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            rows={3}
            placeholder="街道、楼牌号等"
            className="flex-1 text-[14px] text-[#1E222B] placeholder:text-[#C5CBD6] outline-none resize-none"
          />
        </div>
      </div>

      <div className="px-4 pt-6">
        <button
          type="button"
          disabled={!canSave}
          onClick={() => {
            if (!canSave) return;
            onSave({
              id: `addr_${Date.now()}`,
              name: name.trim(),
              phone: phone.trim(),
              region: region.trim(),
              detail: detail.trim(),
            });
            onClose();
          }}
          className={`w-full h-[44px] rounded-full text-[15px] font-medium text-white transition-colors ${
            canSave ? 'bg-[#2E74FF] cursor-pointer' : 'bg-[#94B9FF] cursor-not-allowed'
          }`}
        >
          保存地址
        </button>
      </div>
    </div>
  );
};
