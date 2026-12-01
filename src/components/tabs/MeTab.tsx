import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, X } from 'lucide-react';
import { UserState } from '../../types/app';
import { FenbiMascotAvatar } from '../FenbiIcons';
import { MeSubPages, MeSubPageId } from '../MeSubPages';
import { useCutoutImage } from '../PracticeGuideOverlay';
import { QrScannerOverlay } from '../MissingUserSubPages';
import { VipCenterOverlay } from '../PracticeSubPages';

const ME_VIP_DIAMOND = '/src/assets/images/me_vip_diamond_exact_1796015503275.jpg';
const ME_PLANNER_ADVISOR = '/src/assets/images/me_planner_portrait_exact_1796015503104.jpg';
const ME_COURSE_CALENDAR = '/src/assets/images/me_course_calendar_1796015195139.jpg';
const ME_EMPTY_COURSES =
  '/assets/aistudio/today_no_courses_illustration_transparent_3x_6446c571.png';
const ME_LECTURER_YUZHIRUI = '/src/assets/images/me_lecturer_yuzhirui_1796015196816.jpg';

interface MeTabProps {
  user: UserState;
  onTriggerLogin: () => void;
  onLogout: () => void;
  onOpenAiTeacher: () => void;
  onOpenMyCourses?: () => void;
  portalContainerRef?: React.RefObject<HTMLElement | null>;
}

type MeIconName =
  | 'scan'
  | 'settings'
  | 'open_class'
  | 'history'
  | 'download'
  | 'favorite'
  | 'order'
  | 'wallet'
  | 'coupon'
  | 'speaker'
  | 'message'
  | 'service'
  | 'phone'
  | 'qualification';

const MENU_SVG_ICONS: Partial<Record<MeIconName, string>> = {
  history: '/assets/aistudio/01_history_036b6acb.svg',
  download: '/assets/aistudio/02_download_58b2bca2.svg',
  favorite: '/assets/aistudio/03_favorite_47728f05.svg',
  order: '/assets/aistudio/04_clipboard_9d035840.svg',
  wallet: '/assets/aistudio/05_wallet_eed1f95c.svg',
  coupon: '/assets/aistudio/06_ticket_04aa2f1b.svg',
  speaker: '/assets/aistudio/07_device_7861125a.svg',
  message: '/assets/aistudio/08_chat_9d5abab1.svg',
  service: '/assets/aistudio/09_headset_86f8fd43.svg',
  phone: '/assets/aistudio/10_phone_4a60fac3.svg',
  qualification: '/assets/aistudio/11_medal_37ffe2e3.svg',
};

/** 粉笔「我」页统一双色图标 */
const MeDuotoneIcon: React.FC<{ name: MeIconName; className?: string }> = ({
  name,
  className = 'w-[21px] h-[21px]',
}) => {
  const svgSrc = MENU_SVG_ICONS[name];
  if (svgSrc) {
    return (
      <img
        src={svgSrc}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        draggable={false}
        className={`object-contain select-none ${className}`}
      />
    );
  }

  switch (name) {
    case 'scan':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 9V6.5C4.5 5.4 5.4 4.5 6.5 4.5H9M15 4.5H17.5C18.6 4.5 19.5 5.4 19.5 6.5V9M19.5 15V17.5C19.5 18.6 18.6 19.5 17.5 19.5H15M9 19.5H6.5C5.4 19.5 4.5 18.6 4.5 17.5V15"
            stroke="#2C3440"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M8.5 12H15.5" stroke="#2E74FF" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'settings':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5L19 7.5V16.5L12 20.5L5 16.5V7.5L12 3.5Z"
            stroke="#2C3440"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="#2E74FF" />
        </svg>
      );
    case 'open_class':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 6.5C4 5.4 4.9 4.5 6 4.5H18C19.1 4.5 20 5.4 20 6.5V15.5C20 16.6 19.1 17.5 18 17.5H9.2L5.2 20V17.5H6C4.9 17.5 4 16.6 4 15.5V6.5Z"
            stroke="#2C3440"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M10.4 8.6L14.8 11L10.4 13.4V8.6Z" fill="#2E74FF" />
        </svg>
      );
    default:
      return null;
  }
};

interface MenuRowItem {
  label: string;
  icon: MeIconName;
  rightText?: string;
  hideChevron?: boolean;
}

const MENU_GROUPS: MenuRowItem[][] = [
  [
    { label: '观看历史', icon: 'history' },
    { label: '缓存下载', icon: 'download' },
    { label: '收藏课程', icon: 'favorite' },
  ],
  [
    { label: '我的订单', icon: 'order' },
    { label: '我的钱包', icon: 'wallet' },
    { label: '优惠券', icon: 'coupon' },
  ],
  [{ label: '我的音箱', icon: 'speaker' }],
  [
    { label: '我的消息', icon: 'message' },
    { label: '在线客服', icon: 'service' },
    { label: '电话客服', icon: 'phone', rightText: '4008 536 100', hideChevron: true },
    { label: '平台资质', icon: 'qualification' },
  ],
];

const FULLSCREEN_SUB_PAGES = new Set<string>([
  '公开课',
  '观看历史',
  '缓存下载',
  '收藏课程',
  '我的订单',
  '我的钱包',
  '优惠券',
  '我的音箱',
  '我的消息',
  '在线客服',
  '平台资质',
  '设置',
  '账号信息',
]);

export const MeTab: React.FC<MeTabProps> = ({
  user,
  onTriggerLogin,
  onLogout,
  onOpenAiTeacher,
  onOpenMyCourses,
  portalContainerRef,
}) => {
  const [drawerTitle, setDrawerTitle] = useState<string | null>(null);
  const [activeSubPage, setActiveSubPage] = useState<MeSubPageId | null>(null);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [showVipCenter, setShowVipCenter] = useState(false);

  const vipDiamondUrl = useCutoutImage(ME_VIP_DIAMOND, true);
  const courseCalendarUrl = useCutoutImage(ME_COURSE_CALENDAR, true);

  const displayName = user.isLoggedIn ? user.nickname : '幸福大湖鱼 0331';

  const handleOpenItem = (label: string) => {
    if (FULLSCREEN_SUB_PAGES.has(label)) {
      setActiveSubPage(label as MeSubPageId);
    } else {
      setDrawerTitle(label);
    }
  };

  const renderDrawerBody = () => {
    switch (drawerTitle) {
      case '会员中心':
        return (
          <div className="space-y-3 text-[13px] text-slate-600">
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF4DC] to-[#FFE7BA] text-amber-950">
              <div className="font-bold text-[15px]">粉笔 AI·SVIP 全新上线</div>
              <p className="text-[12px] mt-1">含智能刷题精解、AI 申论批改、历年模考报告与专属冲刺题库</p>
            </div>
            <p>当前状态：{user.isMember ? '体验会员生效中' : '未开通（可领 7 天新人体验卡）'}</p>
          </div>
        );
      case '公开课':
        return (
          <div className="space-y-3 text-[13px] text-slate-600">
            <div className="p-3.5 rounded-2xl bg-[#FFF8EE] border border-amber-100">
              <div className="flex items-center gap-2 text-amber-600 text-[11.5px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#FF8A1D] animate-pulse" />
                <span>正在直播 · 今天 12:00-12:45</span>
              </div>
              <div className="mt-1.5 text-[14.5px] font-bold text-slate-900">
                【11月20日-11月26日】一周回顾：时政积累 28
              </div>
              <div className="mt-2 flex items-center gap-2 text-[12px] text-slate-500">
                <img
                  src={ME_LECTURER_YUZHIRUI}
                  alt="于智睿"
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover object-top"
                />
                <span>主讲：于智睿 · 近期共有 34 节免费公开课</span>
              </div>
            </div>
          </div>
        );
      case '我的钱包':
        return (
          <div className="space-y-3 text-[13px] text-slate-600">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50">
                <div className="text-[11.5px] text-slate-400">账户余额</div>
                <div className="text-[18px] font-bold text-slate-900 mt-1 tabular-nums">¥ 0.00</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50">
                <div className="text-[11.5px] text-amber-700">粉币余额</div>
                <div className="text-[18px] font-bold text-amber-600 mt-1 tabular-nums">
                  {user.coins}
                </div>
              </div>
            </div>
          </div>
        );
      case '电话客服':
        return (
          <div className="space-y-3 text-[13px] text-slate-600">
            <p>
              官方客服热线：<strong className="text-slate-900 tabular-nums">4008 536 100</strong>
            </p>
            <p>服务时间：每日 08:30 - 22:00（全年无休）</p>
          </div>
        );
      case '平台资质':
        return (
          <div className="space-y-2.5 text-[13px] text-slate-600">
            <p className="font-medium text-slate-800">北京粉笔蓝天科技有限公司</p>
            <p className="text-[12px] text-slate-500">
              ICP 备案号：京ICP备15039397号 · 广播电视节目制作经营许可证及网络文化经营资质公示
            </p>
          </div>
        );
      default:
        return (
          <div className="space-y-2.5 text-[13px] text-slate-600">
            <p>当前为「{drawerTitle}」功能详情页预览。</p>
            <p className="text-[12px] text-slate-400">
              当前账号：{displayName}（{user.isLoggedIn ? '已登录' : '点击头像可切换登录'}）
            </p>
            {user.isLoggedIn && drawerTitle === '设置' && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setDrawerTitle(null);
                }}
                className="mt-2 w-full h-10 rounded-full bg-rose-50 text-rose-600 font-semibold cursor-pointer"
              >
                退出当前账号
              </button>
            )}
            {!user.isLoggedIn && drawerTitle === '账号信息' && (
              <button
                type="button"
                onClick={() => {
                  setDrawerTitle(null);
                  onTriggerLogin();
                }}
                className="mt-2 w-full h-10 rounded-full bg-[#EEF4FF] text-[#2E74FF] font-semibold cursor-pointer"
              >
                前往手机号登录 / 切换账号
              </button>
            )}
          </div>
        );
    }
  };

  return (
    <div className="relative flex-1 overflow-y-auto bg-[#F5F7FA] pb-28 no-scrollbar">
      {/* Soft Fenbi Airy Top Header Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[250px] bg-gradient-to-b from-[#EDF4FF] via-[#F2F7FF] to-[#F5F7FA]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 rounded-full bg-[#D9E9FF]/55 blur-3xl"
      />

      {/* Top Content Wrapper */}
      <div className="relative z-10">
        {/* Top-right Scan & Settings Icons */}
        <div className="px-4 pt-1 pb-1.5 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => setShowQrScanner(true)}
            className="w-8 h-8 rounded-full hover:bg-white/60 flex items-center justify-center cursor-pointer transition-colors"
            aria-label="扫一扫"
          >
            <MeDuotoneIcon name="scan" className="w-[21px] h-[21px]" />
          </button>
          <button
            type="button"
            onClick={() => handleOpenItem('设置')}
            className="relative w-8 h-8 rounded-full hover:bg-white/60 flex items-center justify-center cursor-pointer transition-colors"
            aria-label="设置"
          >
            <MeDuotoneIcon name="settings" className="w-[21px] h-[21px]" />
            <span className="absolute top-[5px] right-[4px] w-[7px] h-[7px] rounded-full bg-[#FF4D4F] ring-[1.5px] ring-[#EDF4FF]" />
          </button>
        </div>

        {/* User Profile Row (Keeps User's Uploaded Fenbi 3D Avatar) */}
        <div className="px-4 pt-0.5 pb-5">
          <button
            type="button"
            onClick={() => handleOpenItem('账号信息')}
            className="w-full flex items-center justify-between text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[56px] h-[56px] rounded-full border-2 border-white/90 shadow-[0_4px_14px_rgba(46,116,255,0.14)] overflow-hidden shrink-0 bg-white">
                <FenbiMascotAvatar className="w-full h-full" />
              </div>
              <div className="text-[20px] font-bold text-[#1E222B] tracking-[-0.01em] truncate group-hover:text-[#2E74FF] transition-colors">
                {displayName}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#A0A7B4] shrink-0" strokeWidth={2} />
          </button>

          {/* Dual Feature Cards: 会员中心 & 备考规划师 (1:1 Glass Rim & Exact Floating Emblem Match) */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {/* Left Card: 会员中心 */}
            <button
              type="button"
              onClick={() => setShowVipCenter(true)}
              className="relative rounded-[13px] p-[1px] bg-gradient-to-br from-white via-[#FFF7EA] to-[#FAD8A3] shadow-[0_4px_14px_rgba(222,162,74,0.11)] text-left cursor-pointer active:scale-[0.985] transition-transform"
            >
              <div className="relative rounded-[12px] bg-gradient-to-br from-[#FFF4E2] via-[#FFEDD2] to-[#FFE2B9] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95)] px-3 py-3 flex flex-col justify-center">
                {/* Floating 3D VIP Diamond Shield Emblem overlapping top-right */}
                <img
                  src={vipDiamondUrl}
                  alt="VIP 钻石徽章"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="pointer-events-none absolute -top-[16px] right-[5px] w-[46px] h-[46px] object-contain drop-shadow-[0_5px_9px_rgba(196,126,34,0.28)] select-none"
                />
                <div className="text-[15px] font-semibold text-[#2E3846] leading-tight tracking-[-0.01em] pr-8">
                  会员中心
                </div>
                <div className="mt-1.5 text-[10.5px] font-normal text-[#A86919] leading-none whitespace-nowrap tracking-[-0.01em]">
                  AI加持·SVIP全新上线! &gt;
                </div>
              </div>
            </button>

            {/* Right Card: 备考规划师 */}
            <button
              type="button"
              onClick={onOpenAiTeacher}
              className="relative rounded-[13px] p-[1px] bg-gradient-to-br from-white via-[#F1F6FF] to-[#C8DEFF] shadow-[0_4px_14px_rgba(64,124,255,0.09)] text-left cursor-pointer active:scale-[0.985] transition-transform"
            >
              <div className="relative rounded-[12px] bg-gradient-to-br from-[#EFF5FF] via-[#E6F0FF] to-[#D6E5FF] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95)] px-3 py-3 flex flex-col justify-center">
                {/* Floating Rounded Vertical Pointy-Top Hexagon Portrait Badge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[17px] right-[6px] w-[44px] h-[50px] drop-shadow-[0_5px_10px_rgba(74,126,232,0.22)] select-none"
                >
                  <svg viewBox="0 0 88 100" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="plannerHexShell" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                        <stop offset="55%" stopColor="#F4F8FF" stopOpacity="0.96" />
                        <stop offset="100%" stopColor="#DCEBFF" stopOpacity="0.96" />
                      </linearGradient>
                      <linearGradient id="plannerHexInnerRim" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#A9C8FF" stopOpacity="0.7" />
                      </linearGradient>
                      <clipPath id="plannerHexClip">
                        <path d="M 39.2 14.2 Q 44 11.5 48.8 14.2 L 70.7 26.8 Q 75.5 29.5 75.5 35 L 75.5 65 Q 75.5 70.5 70.7 73.2 L 48.8 85.8 Q 44 88.5 39.2 85.8 L 17.3 73.2 Q 12.5 70.5 12.5 65 L 12.5 35 Q 12.5 29.5 17.3 26.8 Z" />
                      </clipPath>
                    </defs>
                    {/* Outer translucent frosted white hexagon shell */}
                    <path
                      d="M 37.9 6.4 Q 44 3 50.1 6.4 L 76.9 21.6 Q 83 25 83 32 L 83 68 Q 83 75 76.9 78.4 L 50.1 93.6 Q 44 97 37.9 93.6 L 11.1 78.4 Q 5 75 5 68 L 5 32 Q 5 25 11.1 21.6 Z"
                      fill="url(#plannerHexShell)"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                    {/* Clipped advisor portrait on matching sky-blue gradient */}
                    <image
                      href={ME_PLANNER_ADVISOR}
                      x="8"
                      y="9"
                      width="72"
                      height="82"
                      preserveAspectRatio="xMidYMin slice"
                      clipPath="url(#plannerHexClip)"
                    />
                    {/* Subtle inner glass rim highlight */}
                    <path
                      d="M 39.2 14.2 Q 44 11.5 48.8 14.2 L 70.7 26.8 Q 75.5 29.5 75.5 35 L 75.5 65 Q 75.5 70.5 70.7 73.2 L 48.8 85.8 Q 44 88.5 39.2 85.8 L 17.3 73.2 Q 12.5 70.5 12.5 65 L 12.5 35 Q 12.5 29.5 17.3 26.8 Z"
                      fill="none"
                      stroke="url(#plannerHexInnerRim)"
                      strokeWidth="1.4"
                    />
                  </svg>
                </div>
                <div className="text-[15px] font-semibold text-[#2E3846] leading-tight tracking-[-0.01em] pr-10">
                  备考规划师
                </div>
                <div className="mt-1.5 text-[10.5px] font-normal text-[#466BC2] leading-none whitespace-nowrap">
                  刷题打卡赢奖品&gt;
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Main Card Stack */}
        <div className="px-3.5 space-y-3">
          {/* Card 1: 我的课程 */}
          <section className="bg-white rounded-[14px] px-4 pt-3.5 pb-5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#F3F5F8]">
              <button
                type="button"
                onClick={() => (onOpenMyCourses ? onOpenMyCourses() : setDrawerTitle('我的课程'))}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <span className="text-[15.5px] font-semibold text-[#1E222B]">我的课程</span>
                <img
                  src={courseCalendarUrl}
                  alt="课程日历"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-[22px] h-[22px] object-contain select-none"
                />
              </button>
              <button
                type="button"
                onClick={() => (onOpenMyCourses ? onOpenMyCourses() : setDrawerTitle('全部课程'))}
                className="inline-flex items-center gap-0.5 text-[13px] text-[#9AA1AE] hover:text-slate-700 cursor-pointer"
              >
                <span>全部</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>

            {/* Empty State Illustration (Uploaded Transparent 3x PNG with Natural Aspect Ratio) */}
            <div
              onClick={() => (onOpenMyCourses ? onOpenMyCourses() : setDrawerTitle('我的课程'))}
              className="mt-3 py-3 flex items-center justify-center cursor-pointer"
            >
              <img
                src={ME_EMPTY_COURSES}
                alt="今日暂无课程"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-[232px] max-w-[78%] h-auto object-contain select-none"
              />
            </div>
          </section>

          {/* Card 2: 公开课 */}
          <section className="bg-white rounded-[14px] px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#F3F5F8]">
              <button
                type="button"
                onClick={() => handleOpenItem('公开课')}
                className="inline-flex items-center gap-2.5 cursor-pointer"
              >
                <MeDuotoneIcon name="open_class" className="w-[20px] h-[20px]" />
                <span className="text-[15.5px] font-medium text-[#1E222B]">公开课</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenItem('公开课')}
                className="inline-flex items-center gap-0.5 text-[13px] text-[#9AA1AE] hover:text-slate-700 cursor-pointer"
              >
                <span>
                  近期有 <strong className="text-[#2E74FF] font-semibold tabular-nums">34</strong>{' '}
                  节公开课
                </span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>

            {/* Live Open Class Item */}
            <div
              onClick={() => handleOpenItem('公开课')}
              className="pt-3.5 cursor-pointer"
            >
              <h3 className="text-[15px] font-semibold text-[#1E222B] leading-snug tracking-[-0.01em]">
                【11月20日-11月26日】一周回顾：时政积累 28
              </h3>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={ME_LECTURER_YUZHIRUI}
                    alt="于智睿"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-[26px] h-[26px] rounded-full object-cover object-top border border-slate-100 shrink-0"
                  />
                  <span className="text-[13px] text-[#7D8594] shrink-0">于智睿</span>
                  <span className="w-[1px] h-3 bg-slate-200 shrink-0" />
                  <span className="text-[13px] text-[#9AA1AE] truncate tabular-nums">
                    今天 12:00-12:45
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#FFAF36] to-[#FF8A1D] text-white text-[12px] font-medium shadow-[0_3px_10px_rgba(255,138,29,0.28)] shrink-0">
                  <span className="inline-flex items-end gap-[2px] h-[9px]" aria-hidden="true">
                    <span className="w-[2px] h-[5px] rounded-full bg-white" />
                    <span className="w-[2px] h-[9px] rounded-full bg-white" />
                    <span className="w-[2px] h-[6px] rounded-full bg-white" />
                  </span>
                  <span>直播中</span>
                </span>
              </div>
            </div>
          </section>

          {/* 4 Grouped Menu Cards (Matches Reference Screenshots 1 & 2 1:1) */}
          {MENU_GROUPS.map((group, groupIdx) => (
            <section
              key={groupIdx}
              className="bg-white rounded-[14px] overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.025)]"
            >
              {group.map((row, rowIdx) => (
                <div key={row.label} className="relative">
                  <button
                    type="button"
                    onClick={() => handleOpenItem(row.label)}
                    className="w-full h-[52px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <MeDuotoneIcon name={row.icon} className="w-[21px] h-[21px] shrink-0" />
                      <span className="text-[15px] font-normal text-[#1E222B] truncate">
                        {row.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {row.rightText && (
                        <span className="text-[13.5px] text-[#8C93A0] tabular-nums">
                          {row.rightText}
                        </span>
                      )}
                      {!row.hideChevron && (
                        <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                      )}
                    </div>
                  </button>
                  {rowIdx < group.length - 1 && (
                    <div className="ml-[50px] mr-4 h-[1px] bg-[#F3F5F8]" />
                  )}
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>

      {/* Sub-page Preview Drawer (portaled to phone frame so it anchors cleanly when scrolled) */}
      {drawerTitle &&
        (portalContainerRef?.current ? (
          createPortal(
            <div
              onClick={() => setDrawerTitle(null)}
              className="absolute inset-0 bg-black/45 z-[70] flex items-end"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-3xl p-5 pb-7 animate-slide-up"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-[16px] font-bold text-slate-900">{drawerTitle}</h3>
                  <button
                    type="button"
                    onClick={() => setDrawerTitle(null)}
                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                    aria-label="关闭弹窗"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="py-4">{renderDrawerBody()}</div>
                <button
                  type="button"
                  onClick={() => setDrawerTitle(null)}
                  className="w-full h-10 rounded-full bg-[#3A7AFE] text-white text-[14px] font-medium cursor-pointer"
                >
                  关闭
                </button>
              </div>
            </div>,
            portalContainerRef.current
          )
        ) : (
          <div className="fixed inset-0 bg-black/45 z-30 flex items-end">
            <div className="w-full bg-white rounded-t-3xl p-5 animate-slide-up">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-[16px] font-bold text-slate-900">{drawerTitle}</h3>
                <button
                  type="button"
                  onClick={() => setDrawerTitle(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                  aria-label="关闭弹窗"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="py-4">{renderDrawerBody()}</div>
              <button
                type="button"
                onClick={() => setDrawerTitle(null)}
                className="w-full h-10 rounded-full bg-[#3A7AFE] text-white text-[14px] font-medium cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        ))}

      {/* Full-Screen Level-2 & Level-3 Secondary Pages */}
      <MeSubPages
        activePage={activeSubPage}
        user={user}
        portalContainer={portalContainerRef?.current || null}
        onClose={() => setActiveSubPage(null)}
        onTriggerLogin={onTriggerLogin}
        onLogout={onLogout}
      />

      {/* 1:1 Restored QR Scanner Page (40_扫一扫.png) */}
      {showQrScanner &&
        portalContainerRef?.current &&
        createPortal(
          <QrScannerOverlay onClose={() => setShowQrScanner(false)} />,
          portalContainerRef.current
        )}

      {/* 1:1 Restored VIP / SVIP Center Page (05_会员中心.png) */}
      {showVipCenter &&
        portalContainerRef?.current &&
        createPortal(
          <VipCenterOverlay onClose={() => setShowVipCenter(false)} />,
          portalContainerRef.current
        )}
    </div>
  );
};
