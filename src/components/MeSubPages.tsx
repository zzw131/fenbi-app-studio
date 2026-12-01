import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Info,
  Plus,
  Search,
  Truck,
  Smartphone,
  ShieldCheck,
  Home,
} from 'lucide-react';
import { TEACHER_AVATARS } from '../data/fenbiData';
import { UserState } from '../types/app';
import { FenbiLogo, FenbiMascotAvatar, StatusBar } from './FenbiIcons';
import { UnifiedTabBar } from './UnifiedTabBar';
import { VideoPlayerOverlay } from './CourseSubPages';
import {
  AddAddressFormOverlay,
  ChangePasswordOverlay,
  ChangePhoneOverlay,
  ShippingAddressItem,
} from './MissingUserSubPages';

export type MeSubPageId =
  | '公开课'
  | '观看历史'
  | '缓存下载'
  | '收藏课程'
  | '我的订单'
  | '我的钱包'
  | '优惠券'
  | '我的音箱'
  | '我的消息'
  | '在线客服'
  | '平台资质'
  | '设置'
  | '账号信息';

interface MeSubPagesProps {
  activePage: MeSubPageId | null;
  user: UserState;
  portalContainer: HTMLElement | null;
  onClose: () => void;
  onTriggerLogin: () => void;
  onLogout: () => void;
}

const COURSE_FILTER_TABS = [
  '公考笔试',
  '事业单位',
  '教师',
  '就业学院',
  '公考面试',
  '军队文职',
  '医疗',
];

const COUPON_TABS = ['未使用', '已使用', '已过期'];

const CACHE_MENU_ITEMS = [
  { id: 'course_cache', title: '课程缓存', emptyText: '暂时没有课程', showTabs: true, showStorage: true },
  { id: 'handout_cache', title: '讲义缓存', emptyText: '暂时没有讲义', showTabs: true, showStorage: false },
  { id: 'note_cache', title: '笔记缓存', emptyText: '暂时没有笔记', showTabs: false, showStorage: false },
  { id: 'group_file', title: '群文件', emptyText: '暂时没有群文件', showTabs: false, showStorage: false },
  { id: 'teacher_note', title: '老师笔记', emptyText: '暂时没有老师笔记', showTabs: false, showStorage: false },
] as const;

const CS_QUICK_ENTRIES = [
  '公考课程咨询',
  '事考课程咨询',
  '教师课程咨询',
  '央国民企课程咨询',
  '遴选课程咨询',
  '专升本及考研课程咨询',
  '题库与模考问题咨询',
  '课程售后业务办理',
  '物流问题',
];

const CS_SERVICE_CARDS = [
  { id: 'vip', label: '会员信息查询', bg: 'bg-[#FFF5E6]', iconColor: 'text-[#FFA726]', kind: 'vip' as const },
  { id: 'logistics', label: '物流查询', bg: 'bg-[#EDF5FF]', iconColor: 'text-[#3A7AFE]', kind: 'logistics' as const },
  { id: 'phone', label: '更换手机号', bg: 'bg-[#FFF3E5]', iconColor: 'text-[#FF8A1D]', kind: 'phone' as const },
  { id: 'password', label: '修改登录密码', bg: 'bg-[#EDF5FF]', iconColor: 'text-[#3A7AFE]', kind: 'password' as const },
  { id: 'address', label: '未发货修改地址', bg: 'bg-[#FFF6E5]', iconColor: 'text-[#FFB300]', kind: 'address' as const },
];

const CS_SUGGESTION_PILLS = ['软件使用咨询', '题目纠错', '优化建议'];

const CS_REPLIES: Record<string, string> = {
  公考课程咨询:
    '您好！2027 国省考笔试系统班、AI 刷题冲刺班及申论批改课均已开班，您可以在底部「课程」Tab 按省份查看最新课表与试听课。',
  事考课程咨询:
    '事业单位联考（A/B/C/D/E类）职测+综应系统课程已同步更新，支持直播回放与无限次倍速复习。',
  教师课程咨询:
    '教资笔面试及教师招聘全学科系统班均可按学段与学科定向匹配，点击「课程 - 教师」即可查看详情。',
  课程售后业务办理:
    '购课后支持 7 天内未开课无忧退换及协议班退费自助申请，您可以在「我 - 我的订单」中查看订单编号后提交办理。',
  物流问题:
    '配套纸质图书与讲义一般在下单后 24-48 小时内由北京/华东/华南仓就近发出，可在下方「物流查询」实时追踪快递单号。',
  会员信息查询:
    '您当前账户暂未开通粉笔 SVIP 会员，开通后可享 AI 申论批改、模考报告导出及高频易错题精讲权益。',
  更换手机号:
    '请前往「我 - 右上角设置 - 账号与安全 - 更换绑定手机号」，通过原手机号验证码或实名认证即可快速换绑。',
  修改登录密码:
    '请前往「我 - 右上角设置 - 账号与安全 - 修改登录密码」，验证短信验证码后即可设置新密码。',
  软件使用咨询:
    '如遇离线缓存播放、错题本同步或答题卡显示问题，建议升级至最新版本或在「设置 - 清理缓存」后重试。',
  题目纠错:
    '感谢反馈！您在答题页右上角或解析页底部点击「纠错」提交题号与说明，教研老师将在 24 小时内核实修正。',
  优化建议:
    '已收到您的宝贵建议！我们的产品团队会认真评估每一条备考同学的体验反馈，持续打磨刷题与听课体验。',
};

/** 粉笔二级页统一 3D 磨砂淡蓝线圈本空状态插画（1:1 还原参考图 1/3/4） */
const EmptyNotebookIllustration: React.FC = () => (
  <svg
    viewBox="0 0 120 116"
    fill="none"
    className="w-[104px] h-[100px] select-none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="emptyHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#E6EEFA" stopOpacity="0.72" />
        <stop offset="72%" stopColor="#EEF3FA" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#F5F7FA" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="padBack" x1="25" y1="22" x2="94" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D6E2F5" />
        <stop offset="100%" stopColor="#A6BBD9" />
      </linearGradient>
      <linearGradient id="padFront" x1="28" y1="24" x2="84" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F7FAFF" />
        <stop offset="65%" stopColor="#E5EEF9" />
        <stop offset="100%" stopColor="#CFDDF1" />
      </linearGradient>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8CA4C8" />
        <stop offset="100%" stopColor="#C1D1E8" />
      </linearGradient>
      <filter id="padShadow" x="14" y="18" width="94" height="90" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#7E97BC" floodOpacity="0.18" />
      </filter>
    </defs>

    {/* Ambient circular halo */}
    <circle cx="60" cy="59" r="49" fill="url(#emptyHalo)" />
    <circle cx="24" cy="46" r="2.2" fill="#DCE5F3" />
    {/* Sparkle star on right */}
    <path
      d="M99 54L101.2 59.8L107 62L101.2 64.2L99 70L96.8 64.2L91 62L96.8 59.8L99 54Z"
      fill="#DFE8F6"
    />

    <g filter="url(#padShadow)">
      {/* Back thick base of notebook */}
      <path
        d="M39 29C39.6 25.6 42.6 23.2 46 23.5L83.5 27C87.1 27.3 89.7 30.6 89.1 34.2L81.5 84.8C81 88.2 78 90.6 74.6 90.3L36.2 86.2C32.7 85.8 30.2 82.6 30.8 79.1L39 29Z"
        fill="url(#padBack)"
      />
      {/* Curled front translucent page */}
      <path
        d="M38.2 26.8C38.8 24 41.4 22.1 44.3 22.4L81 26C84 26.3 86.2 29 85.7 32L77.5 76.2C76.7 80.5 73 83.4 68.7 83L30.5 78.6C27.9 78.3 26.4 75.5 27.6 73.1C31.2 65.8 34.6 46 38.2 26.8Z"
        fill="url(#padFront)"
        stroke="#FFFFFF"
        strokeWidth="1.2"
      />
      {/* Two embossed content lines */}
      <rect
        x="48"
        y="40"
        width="21"
        height="4.6"
        rx="2.3"
        transform="rotate(6 48 40)"
        fill="#FFFFFF"
      />
      <rect
        x="46"
        y="50"
        width="13.5"
        height="4.6"
        rx="2.3"
        transform="rotate(6 46 50)"
        fill="#FFFFFF"
      />
    </g>

    {/* 4 Spiral binding rings */}
    {[45, 56, 67, 78].map((x, idx) => (
      <g key={x} transform={`translate(${x}, ${17 + idx * 1.1})`}>
        <ellipse cx="2.5" cy="9.5" rx="2.6" ry="2.2" fill="#9BB1D1" />
        <path
          d="M1 9.2C0.5 3.6 3.2 0.8 6 1.2C8.4 1.5 9.2 4.3 8.4 7.5"
          stroke="url(#ringGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>
    ))}
  </svg>
);

/** Reusable Horizontal Category Tab Bar delegating to UnifiedTabBar */
const SlidingTabBar: React.FC<{
  tabs: string[];
  activeTab: string;
  onChange: (tab: string) => void;
}> = ({ tabs, activeTab, onChange }) => (
  <UnifiedTabBar
    tabs={tabs}
    activeId={activeTab}
    onChange={onChange}
    className="bg-white border-b border-slate-100 shrink-0"
  />
);

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

export const MeSubPages: React.FC<MeSubPagesProps> = ({
  activePage,
  user,
  portalContainer,
  onClose,
  onTriggerLogin,
  onLogout,
}) => {
  // Level-3 nested screen stack (e.g. 缓存下载 -> 课程缓存, 我的订单 -> 支付成功, 我的钱包 -> 奖金明细/粉币商城, 个人信息 -> 子页面)
  const [nestedCacheId, setNestedCacheId] = useState<string | null>(null);
  const [nestedOrderDetail, setNestedOrderDetail] = useState(false);
  const [nestedWalletSub, setNestedWalletSub] = useState<string | null>(null);
  const [nestedProfileSub, setNestedProfileSub] = useState<string | null>(null);
  const [openClassTab, setOpenClassTab] = useState<'replay' | 'live' | 'upcoming'>('replay');
  const [bookedOpenClasses, setBookedOpenClasses] = useState<Record<string, boolean>>({});
  const [liveReminder, setLiveReminder] = useState(true);
  const [autoPlayCellular, setAutoPlayCellular] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState(
    user.isLoggedIn ? user.nickname : '幸福大湖鱼 0331'
  );
  const [courseTab, setCourseTab] = useState(COURSE_FILTER_TABS[0]);
  const [couponTab, setCouponTab] = useState(COUPON_TABS[0]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [playingVideo, setPlayingVideo] = useState<{ title: string; teacher?: string } | null>(
    null
  );
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [showChangePhone, setShowChangePhone] = useState(false);
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addresses, setAddresses] = useState<ShippingAddressItem[]>([]);

  // Online Customer Service state
  const [csInput, setCsInput] = useState('');
  const [csMessages, setCsMessages] = useState<ChatMessage[]>([]);
  const csEndRef = useRef<HTMLDivElement | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 1800);
  };

  useEffect(() => {
    setNestedCacheId(null);
    setNestedOrderDetail(false);
    setNestedWalletSub(null);
    setNestedProfileSub(null);
    setPlayingVideo(null);
    setShowChangePwd(false);
    setShowChangePhone(false);
    setShowAddAddr(false);
    setOpenClassTab('replay');
    setNicknameDraft(user.isLoggedIn ? user.nickname : '幸福大湖鱼 0331');
    setCourseTab(COURSE_FILTER_TABS[0]);
    setCouponTab(COUPON_TABS[0]);
    setCsInput('');
  }, [activePage, user.isLoggedIn, user.nickname]);

  useEffect(() => {
    if (csMessages.length > 0) {
      csEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [csMessages]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  if (!activePage || !portalContainer) return null;

  const formatNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  const sendCustomerServiceMsg = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = formatNow();
    const reply =
      CS_REPLIES[clean] ||
      `已收到您关于「${clean}」的咨询，智能小粉笔已为您记录，您也可以拨打官方客服热线 4008 536 100 获取人工一对一协助。`;

    setCsMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: clean, time: now },
      { id: `b_${Date.now() + 1}`, sender: 'bot', text: reply, time: now },
    ]);
    setCsInput('');
  };

  const renderHeader = (
    title: React.ReactNode,
    onBack: () => void,
    rightAction?: React.ReactNode
  ) => (
    <>
      <div className="bg-white shrink-0">
        <StatusBar time="9:41" />
      </div>
      <header className="h-11 px-3 bg-white flex items-center justify-between shrink-0 border-b border-[#F2F4F7]/80">
        <button
          type="button"
          onClick={onBack}
          className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#1E222B] cursor-pointer"
          aria-label="返回"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
        </button>
        <div className="text-[16.5px] font-semibold text-[#1E222B] flex items-center gap-1.5">
          {title}
        </div>
        <div className="min-w-[32px] flex items-center justify-end">{rightAction}</div>
      </header>
    </>
  );

  const renderEmptyCanvas = (text: string) => (
    <div className="flex-1 bg-[#F7F8FA] flex flex-col items-center justify-center pb-16">
      <EmptyNotebookIllustration />
      <p className="mt-2 text-[13.5px] text-[#9AA1AE]">{text}</p>
    </div>
  );

  const renderContent = () => {
    // 1. 观看历史 (Screenshot 1)
    if (activePage === '观看历史') {
      return (
        <>
          {renderHeader('观看历史', onClose)}
          {renderEmptyCanvas('暂无观看历史')}
        </>
      );
    }

    // 2. 缓存下载 (Screenshot 2) + Level-3 课程缓存 (Screenshot 3)
    if (activePage === '缓存下载') {
      const activeCacheItem = CACHE_MENU_ITEMS.find((i) => i.id === nestedCacheId);
      if (activeCacheItem) {
        return (
          <>
            {renderHeader(
              activeCacheItem.title,
              () => setNestedCacheId(null),
              <button
                type="button"
                onClick={() => triggerToast('当前暂无可编辑的离线内容')}
                className="text-[14.5px] font-normal text-[#B4BAC4] hover:text-slate-600 cursor-pointer pr-1"
              >
                编辑
              </button>
            )}
            {activeCacheItem.showTabs && (
              <SlidingTabBar
                tabs={COURSE_FILTER_TABS}
                activeTab={courseTab}
                onChange={setCourseTab}
              />
            )}
            {renderEmptyCanvas(activeCacheItem.emptyText)}
            {activeCacheItem.showStorage && (
              <div className="shrink-0 bg-white border-t border-[#F2F4F7] pt-3 pb-6 text-center text-[12px] text-[#8C93A0]">
                离线直播课占用空间 0M/剩余空间{' '}
                <span className="text-[#2E74FF] font-medium tabular-nums">13711M</span>
              </div>
            )}
          </>
        );
      }

      return (
        <>
          {renderHeader('缓存下载', onClose)}
          <div className="flex-1 bg-[#F7F8FA] px-3.5 pt-3.5 overflow-y-auto no-scrollbar">
            <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              {CACHE_MENU_ITEMS.map((item, idx) => (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setCourseTab(COURSE_FILTER_TABS[0]);
                      setNestedCacheId(item.id);
                    }}
                    className="w-full h-[54px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                  >
                    <span className="text-[15px] font-normal text-[#1E222B]">{item.title}</span>
                    <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                  </button>
                  {idx < CACHE_MENU_ITEMS.length - 1 && (
                    <div className="mx-4 h-[1px] bg-[#F5F7FA]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      );
    }

    // 3. 收藏课程 -> 我的收藏 (Screenshot 4)
    if (activePage === '收藏课程') {
      return (
        <>
          {renderHeader(
            '我的收藏',
            onClose,
            <button
              type="button"
              onClick={() => triggerToast('当前暂无可编辑的收藏课程')}
              className="text-[14.5px] font-normal text-[#5C6675] hover:text-slate-900 cursor-pointer pr-1"
            >
              编辑
            </button>
          )}
          <SlidingTabBar
            tabs={COURSE_FILTER_TABS}
            activeTab={courseTab}
            onChange={setCourseTab}
          />
          {renderEmptyCanvas('暂无收藏课程')}
        </>
      );
    }

    // 0. 公开课 (1:1 restored from reference screenshot 2)
    if (activePage === '公开课') {
      interface OpenClassCardItem {
        id: string;
        title: string;
        series: string;
        teacher: string;
        avatar: string;
        time: string;
        comments: number;
        hasHandout: boolean;
        ctaType: 'replay' | 'live' | 'upcoming';
      }

      const replayItems: OpenClassCardItem[] = [
        {
          id: 'oc_r1',
          title: '常识积累课堂 27',
          series: '【午间充电站】粉笔高效赋能课',
          teacher: '陈妞',
          avatar: TEACHER_AVATARS[1],
          time: '11月27日 12:00-12:45',
          comments: 139,
          hasHandout: true,
          ctaType: 'replay',
        },
        {
          id: 'oc_r2',
          title: '考前抢分规划',
          series: '【2026下半年成事计划】四川事业单位成事计划第3课：考前冲刺规划',
          teacher: '骆希',
          avatar: TEACHER_AVATARS[3],
          time: '11月26日 19:00-20:00',
          comments: 26,
          hasHandout: false,
          ctaType: 'replay',
        },
        {
          id: 'oc_r3',
          title: '削弱题型速练 4',
          series: '【午间充电站】粉笔高效赋能课',
          teacher: '叶寒',
          avatar: '/src/assets/images/me_planner_portrait_exact_1796015503104.jpg',
          time: '11月26日 12:00-12:45',
          comments: 147,
          hasHandout: true,
          ctaType: 'replay',
        },
        {
          id: 'oc_r4',
          title: '词霸养成记 29',
          series: '【午间充电站】粉笔高效赋能课',
          teacher: '魏媛',
          avatar: TEACHER_AVATARS[5],
          time: '11月25日 12:00-12:45',
          comments: 98,
          hasHandout: true,
          ctaType: 'replay',
        },
      ];

      const liveItems: OpenClassCardItem[] = [
        {
          id: 'oc_l1',
          title: '【11月20日-11月26日】一周回顾：时政积累 28',
          series: '【午间充电站】粉笔高效赋能课',
          teacher: '于智睿',
          avatar: '/src/assets/images/me_lecturer_yuzhirui_1796015196816.jpg',
          time: '今天 12:00-12:45',
          comments: 218,
          hasHandout: true,
          ctaType: 'live',
        },
        {
          id: 'oc_l2',
          title: '判断推理高频易错题精讲',
          series: '【2026下半年成事计划】事业单位考前冲刺专项课',
          teacher: '陈妞',
          avatar: TEACHER_AVATARS[1],
          time: '今天 19:00-20:00',
          comments: 64,
          hasHandout: true,
          ctaType: 'live',
        },
      ];

      const upcomingItems: OpenClassCardItem[] = [
        {
          id: 'oc_u1',
          title: '资料分析速算提速专练 12',
          series: '【午间充电站】粉笔高效赋能课',
          teacher: '叶寒',
          avatar: '/src/assets/images/me_planner_portrait_exact_1796015503104.jpg',
          time: '11月30日 12:00-12:45',
          comments: 42,
          hasHandout: true,
          ctaType: 'upcoming',
        },
        {
          id: 'oc_u2',
          title: '公基法律模块高频考点串讲',
          series: '【2026下半年成事计划】四川事业单位成事计划第4课',
          teacher: '骆希',
          avatar: TEACHER_AVATARS[3],
          time: '12月01日 19:00-20:00',
          comments: 19,
          hasHandout: false,
          ctaType: 'upcoming',
        },
        {
          id: 'oc_u3',
          title: '词霸养成记 30',
          series: '【午间充电站】粉笔高效赋能课',
          teacher: '魏媛',
          avatar: TEACHER_AVATARS[5],
          time: '12月02日 12:00-12:45',
          comments: 31,
          hasHandout: true,
          ctaType: 'upcoming',
        },
      ];

      const openClassTabs: { id: 'replay' | 'live' | 'upcoming'; label: string }[] = [
        { id: 'replay', label: '历史回放 · 26' },
        { id: 'live', label: '今日直播 · 2' },
        { id: 'upcoming', label: '即将开课 · 6' },
      ];

      const currentItems =
        openClassTab === 'replay'
          ? replayItems
          : openClassTab === 'live'
            ? liveItems
            : upcomingItems;

      return (
        <>
          {renderHeader(
            '公开课',
            onClose,
            <button
              type="button"
              onClick={() => {
                setOpenClassTab('live');
                triggerToast('正在查看今日直播公开课');
              }}
              className="w-[22px] h-[22px] rounded-[6px] bg-gradient-to-br from-[#FFA229] to-[#FF7D14] flex items-center justify-center gap-[2px] cursor-pointer active:scale-95 transition-transform"
              aria-label="正在直播"
            >
              <span className="w-[2px] h-[5px] rounded-full bg-white" />
              <span className="w-[2px] h-[9px] rounded-full bg-white" />
              <span className="w-[2px] h-[6px] rounded-full bg-white" />
            </button>
          )}

          {/* Unified Tab Bar matching DiscoverTab typography, spacing & gliding indicator */}
          <UnifiedTabBar
            tabs={openClassTabs}
            activeId={openClassTab}
            onChange={setOpenClassTab}
            className="bg-white border-b border-slate-100 shrink-0"
          />

          {/* Open Class Card Feed */}
          <div className="flex-1 bg-[#F5F7FA] px-3.5 pb-10 overflow-y-auto no-scrollbar">
            <div className="pt-3.5 pb-2.5 px-0.5 text-[13.5px] text-[#8C93A0]">事业单位</div>

            <div className="space-y-3">
              {currentItems.map((item) => {
                const isBooked = !!bookedOpenClasses[item.id];
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-[14px] px-4 pt-4 pb-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.025)]"
                  >
                    <h3 className="text-[16px] font-semibold text-[#1E222B] leading-snug tracking-[-0.01em]">
                      {item.title}
                    </h3>

                    {/* Blue Series Pill Tag */}
                    <button
                      type="button"
                      onClick={() => triggerToast(`已进入专题：${item.series}`)}
                      className="mt-2.5 inline-flex items-center gap-1.5 max-w-full px-2 py-1 rounded-[6px] bg-[#EEF5FF] text-[#2E74FF] text-[12px] leading-none cursor-pointer hover:bg-[#E4F0FF] transition-colors"
                    >
                      <span
                        aria-hidden="true"
                        className="w-[14px] h-[14px] rounded-[3.5px] bg-[#4A8CFF] flex items-center justify-center shrink-0"
                      >
                        <svg viewBox="0 0 10 10" fill="none" className="w-[7px] h-[7px]">
                          <path d="M3 2L8 5L3 8V2Z" fill="#FFFFFF" />
                        </svg>
                      </span>
                      <span className="truncate">{item.series}</span>
                      <ChevronRight className="w-3 h-3 text-[#4A8CFF] shrink-0" strokeWidth={2.2} />
                    </button>

                    {/* Teacher & Time Metadata Row */}
                    <div className="mt-3.5 pb-3.5 border-b border-[#F3F5F8] flex items-center gap-2">
                      <img
                        src={item.avatar}
                        alt={item.teacher}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-[26px] h-[26px] rounded-full object-cover object-top bg-[#F5F7FA] shrink-0"
                      />
                      <span className="text-[13px] text-[#7D8594] shrink-0">{item.teacher}</span>
                      <span className="w-[1px] h-3 bg-[#E5E8EE] shrink-0" />
                      <span className="text-[13px] text-[#8C93A0] tabular-nums truncate">
                        {item.time}
                      </span>
                    </div>

                    {/* Footer: Comments, Handout Download, CTA Pill */}
                    <div className="pt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() => triggerToast(`共 ${item.comments} 条课程讨论`)}
                          className="inline-flex items-center gap-1.5 text-[13px] text-[#5C6472] cursor-pointer hover:text-[#1E222B]"
                        >
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            className="w-[14px] h-[14px] text-[#5C6472]"
                            aria-hidden="true"
                          >
                            <path
                              d="M2.5 3.5C2.5 2.7 3.2 2 4 2H12C12.8 2 13.5 2.7 13.5 3.5V9.8C13.5 10.6 12.8 11.3 12 11.3H6.5L3.6 13.6C3.1 14 2.5 13.6 2.5 13V3.5Z"
                              fill="currentColor"
                            />
                            <path
                              d="M5.2 5.6H10.8M5.2 8H8.6"
                              stroke="#FFFFFF"
                              strokeWidth="1.25"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="tabular-nums">{item.comments}</span>
                        </button>

                        {item.hasHandout ? (
                          <button
                            type="button"
                            onClick={() => triggerToast(`正在下载《${item.title}》讲义`)}
                            className="inline-flex items-center gap-1 text-[13px] text-[#5C6472] cursor-pointer hover:text-[#2E74FF]"
                          >
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              className="w-[14px] h-[14px]"
                              aria-hidden="true"
                            >
                              <path
                                d="M8 2.5V10M8 10L5.2 7.2M8 10L10.8 7.2M3 12.8H13"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>下载讲义</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[13px] text-[#B8BFC9] select-none">
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              className="w-[14px] h-[14px]"
                              aria-hidden="true"
                            >
                              <path
                                d="M8 2.5V10M8 10L5.2 7.2M8 10L10.8 7.2M3 12.8H13"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>暂无讲义</span>
                          </span>
                        )}
                      </div>

                      {item.ctaType === 'replay' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPlayingVideo({
                              title: item.title,
                              teacher: `${item.teacher}老师`,
                            })
                          }
                          className="px-4 h-[31px] rounded-full bg-[#2E74FF] text-white text-[13px] font-medium shadow-[0_2px_8px_rgba(46,116,255,0.22)] cursor-pointer active:scale-95 transition-transform shrink-0"
                        >
                          观看回放
                        </button>
                      )}

                      {item.ctaType === 'live' && (
                        <button
                          type="button"
                          onClick={() =>
                            setPlayingVideo({
                              title: item.title,
                              teacher: `${item.teacher}老师`,
                            })
                          }
                          className="px-4 h-[31px] rounded-full bg-gradient-to-r from-[#FFAF36] to-[#FF8A1D] text-white text-[13px] font-medium shadow-[0_2px_8px_rgba(255,138,29,0.26)] cursor-pointer active:scale-95 transition-transform shrink-0"
                        >
                          进入直播
                        </button>
                      )}

                      {item.ctaType === 'upcoming' && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookedOpenClasses((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                            triggerToast(isBooked ? '已取消开课提醒' : '预约成功，开课前 15 分钟提醒您');
                          }}
                          className={`px-4 h-[31px] rounded-full text-[13px] font-medium cursor-pointer active:scale-95 transition-all shrink-0 ${
                            isBooked
                              ? 'bg-[#EEF4FF] text-[#2E74FF]'
                              : 'bg-[#2E74FF] text-white shadow-[0_2px_8px_rgba(46,116,255,0.22)]'
                          }`}
                        >
                          {isBooked ? '已预约' : '预约提醒'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      );
    }

    // 4. 我的订单 (1:1 restored list view from Screenshot 1, clicking drills into Level-3 支付成功 details)
    if (activePage === '我的订单') {
      const orderTeachers = [
        { name: '关晓梦', avatar: TEACHER_AVATARS[1], isLogo: false },
        { name: '方琪', avatar: TEACHER_AVATARS[3], isLogo: false },
        { name: '周沫', avatar: '', isLogo: true },
      ];

      if (nestedOrderDetail) {
        return (
          <>
            {renderHeader(
              <>
                <CheckCircle2 className="w-[19px] h-[19px] text-[#1E222B]" strokeWidth={2.1} />
                <span>支付成功</span>
              </>,
              () => setNestedOrderDetail(false)
            )}
            <div className="flex-1 bg-[#F5F7FA] px-3.5 pt-3.5 space-y-3 overflow-y-auto no-scrollbar">
              {/* Course Order Summary Card */}
              <section className="bg-white rounded-[12px] p-4 shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                <h3 className="text-[17px] font-semibold text-[#1E222B] leading-snug">
                  2021上资格面试通关宝典：音乐
                </h3>
                <p className="mt-1.5 text-[12.5px] text-[#8C93A0] tabular-nums">
                  2021.03.13-2021.04.15 · 9课时
                </p>

                <div className="mt-4 flex items-end justify-between">
                  <div className="flex items-center gap-4">
                    {orderTeachers.map((t) => (
                      <div key={t.name} className="flex flex-col items-center gap-1.5">
                        {t.isLogo ? (
                          <div className="w-8 h-8 flex items-center justify-center">
                            <FenbiLogo className="w-6 h-6" />
                          </div>
                        ) : (
                          <img
                            src={t.avatar}
                            alt={t.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover object-top bg-[#EEF2F7]"
                          />
                        )}
                        <span className="text-[11px] text-[#8C93A0]">{t.name}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[14px] font-medium text-[#2E3846] tabular-nums pb-1">
                    ¥ 0.00
                  </div>
                </div>
              </section>

              {/* Order Information Details Card */}
              <section className="bg-white rounded-[12px] px-4 pt-4 pb-4 shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                <h4 className="text-[15.5px] font-semibold text-[#1E222B] pb-3.5">订单信息</h4>
                <div className="space-y-3.5 text-[14px]">
                  {[
                    { label: '订单编号', value: '744434478794582017' },
                    { label: '下单时间', value: '2021.04.01 11:53' },
                    { label: '商品总价', value: '0.00' },
                    { label: '优惠金额', value: '0.00' },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between">
                      <span className="text-[#8C93A0]">{row.label}</span>
                      <span className="text-[#1E222B] tabular-nums">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#F3F5F8] flex items-baseline justify-end gap-1.5 text-[12.5px] text-[#8C93A0]">
                  <span>实付金额：共1件</span>
                  <span className="inline-flex items-baseline text-[#FF5511] font-medium tabular-nums">
                    <span className="text-[12px] mr-0.5">¥</span>
                    <span className="text-[17px]">0.00</span>
                  </span>
                </div>
              </section>
            </div>
          </>
        );
      }

      return (
        <>
          {renderHeader('我的订单', onClose)}
          <div className="flex-1 bg-[#F5F7FA] px-3.5 pt-3.5 overflow-y-auto no-scrollbar">
            <article
              onClick={() => setNestedOrderDetail(true)}
              className="bg-white rounded-[12px] px-4 shadow-[0_1px_6px_rgba(15,23,42,0.025)] cursor-pointer active:bg-slate-50/40 transition-colors"
            >
              {/* Order Header Row */}
              <div className="py-3.5 border-b border-[#F3F5F8] flex items-center justify-between text-[13px] text-[#8C93A0]">
                <span className="tabular-nums">订单编号：744434478794582017</span>
                <span>支付成功</span>
              </div>

              {/* Course Info & 3 Teacher Avatars (No Names Below, Exact 1:1 Match) */}
              <div className="pt-3.5 pb-4 border-b border-[#F3F5F8]">
                <h3 className="text-[17px] font-semibold text-[#1E222B] leading-snug tracking-[-0.01em]">
                  2021上资格面试通关宝典：音乐
                </h3>
                <p className="mt-1.5 text-[12.5px] text-[#8C93A0] tabular-nums">
                  2021.03.13-2021.04.15 · 9课时
                </p>

                <div className="mt-4 flex items-end justify-between">
                  <div className="flex items-center gap-3.5">
                    {orderTeachers.map((t) =>
                      t.isLogo ? (
                        <div
                          key={t.name}
                          className="w-[34px] h-[34px] flex items-center justify-center"
                        >
                          <FenbiLogo className="w-[26px] h-[26px]" />
                        </div>
                      ) : (
                        <img
                          key={t.name}
                          src={t.avatar}
                          alt={t.name}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="w-[34px] h-[34px] rounded-full object-cover object-top bg-[#EEF2F7]"
                        />
                      )
                    )}
                  </div>

                  <span className="text-[14px] text-[#4A5260] tabular-nums pb-0.5">¥ 0.00</span>
                </div>
              </div>

              {/* Order Total Footer */}
              <div className="py-3.5 flex items-baseline justify-end gap-2">
                <span className="text-[12.5px] text-[#9AA1AE]">实付金额：</span>
                <span className="text-[12.5px] text-[#9AA1AE]">共1件</span>
                <span className="inline-flex items-baseline text-[#FF5511] font-medium tabular-nums">
                  <span className="text-[12px] mr-0.5">¥</span>
                  <span className="text-[17px]">0.00</span>
                </span>
              </div>
            </article>
          </div>
        </>
      );
    }

    // 5. 我的钱包 (Screenshot 7) + Level-3 subpages
    if (activePage === '我的钱包') {
      if (nestedWalletSub) {
        return (
          <>
            {renderHeader(nestedWalletSub, () => setNestedWalletSub(null))}
            {renderEmptyCanvas(`暂无${nestedWalletSub}记录`)}
          </>
        );
      }

      return (
        <>
          {renderHeader('我的钱包', onClose)}
          <div className="flex-1 bg-[#F5F7FA] px-3.5 pt-3.5 space-y-3 overflow-y-auto no-scrollbar">
            {/* 奖学金 Card */}
            <section className="bg-white rounded-[12px] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              <div className="flex items-center justify-between">
                <span className="text-[15.5px] font-medium text-[#1E222B]">奖学金</span>
                <button
                  type="button"
                  onClick={() => setNestedWalletSub('奖金明细')}
                  className="inline-flex items-center gap-1 text-[13px] text-[#2E74FF] cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5 fill-[#2E74FF] text-white" />
                  <span>奖金明细</span>
                </button>
              </div>

              <div className="mt-4 text-[12px] text-[#9AA1AE]">当前余额</div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-[28px] font-semibold text-[#2E3846] tabular-nums leading-none">
                  0.00
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => triggerToast('当前可提现奖学金余额为 0.00 元')}
                    className="h-8 px-5 rounded-full bg-gradient-to-r from-[#FFAF2C] to-[#FF9419] text-white text-[13px] font-medium shadow-[0_3px_10px_rgba(255,152,25,0.28)] active:scale-95 transition-transform cursor-pointer"
                  >
                    提现
                  </button>
                  <button
                    type="button"
                    onClick={() => setNestedWalletSub('兑换中心')}
                    className="h-8 px-5 rounded-full bg-gradient-to-r from-[#FF7B24] to-[#FF5A14] text-white text-[13px] font-medium shadow-[0_3px_10px_rgba(255,98,20,0.28)] active:scale-95 transition-transform cursor-pointer"
                  >
                    兑换
                  </button>
                </div>
              </div>
            </section>

            {/* 粉币商城 Card */}
            <button
              type="button"
              onClick={() => setNestedWalletSub('粉币商城')}
              className="w-full bg-white rounded-[12px] px-4 py-4 flex items-center justify-between shadow-[0_2px_10px_rgba(15,23,42,0.025)] hover:bg-slate-50/70 transition-colors cursor-pointer"
            >
              <span className="text-[15.5px] font-medium text-[#1E222B]">粉币商城</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[26px] font-semibold text-[#2E3846] tabular-nums leading-none">
                  0
                </span>
                <span className="text-[13px] text-[#2E3846] mt-1">币</span>
                <ChevronRight className="w-4 h-4 text-[#B4BAC4] ml-1" strokeWidth={2} />
              </div>
            </button>

            {/* 兑换中心 Card */}
            <button
              type="button"
              onClick={() => setNestedWalletSub('兑换中心')}
              className="w-full bg-white rounded-[12px] px-4 py-4 flex items-center justify-between shadow-[0_2px_10px_rgba(15,23,42,0.025)] hover:bg-slate-50/70 transition-colors cursor-pointer"
            >
              <span className="text-[15.5px] font-medium text-[#1E222B]">兑换中心</span>
              <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
            </button>

            {/* 奖品 Card */}
            <button
              type="button"
              onClick={() => setNestedWalletSub('奖品')}
              className="w-full bg-white rounded-[12px] px-4 py-4 flex items-center justify-between shadow-[0_2px_10px_rgba(15,23,42,0.025)] hover:bg-slate-50/70 transition-colors cursor-pointer"
            >
              <span className="text-[15.5px] font-medium text-[#1E222B]">奖品</span>
              <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
            </button>
          </div>
        </>
      );
    }

    // 6. 优惠券 (Same sibling style as 收藏课程 with sliding tabs + empty state)
    if (activePage === '优惠券') {
      return (
        <>
          {renderHeader('优惠券', onClose)}
          <SlidingTabBar tabs={COUPON_TABS} activeTab={couponTab} onChange={setCouponTab} />
          {renderEmptyCanvas(`暂无${couponTab}优惠券`)}
        </>
      );
    }

    // 7. 我的音箱 (Same sibling empty state as 观看历史)
    if (activePage === '我的音箱') {
      return (
        <>
          {renderHeader('我的音箱', onClose)}
          {renderEmptyCanvas('暂未绑定粉笔音箱')}
        </>
      );
    }

    // 8. 我的消息 (Same sibling empty state as 观看历史)
    if (activePage === '我的消息') {
      return (
        <>
          {renderHeader('我的消息', onClose)}
          {renderEmptyCanvas('暂无新消息')}
        </>
      );
    }

    // 9. 在线客服 (Screenshot 8: 1:1 还原!)
    if (activePage === '在线客服') {
      return (
        <>
          {renderHeader('在线客服', onClose)}
          {/* Scrollable Chat Stream */}
          <div className="flex-1 overflow-y-auto bg-[#F5F7FA] px-3.5 pt-4 pb-3 space-y-4 no-scrollbar">
            {/* Smart Bot Welcome Quick Entry Card */}
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-white shadow-xs shrink-0 bg-white">
                <FenbiMascotAvatar className="w-full h-full" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[12px] text-[#8C93A0]">
                  <span>智能小粉笔</span>
                  <span className="tabular-nums text-[#A4ABB8]">14:19:01</span>
                </div>
                <div className="mt-1.5 bg-white rounded-[12px] overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                  <div className="px-4 py-3.5 border-b border-[#F2F4F7] text-[14.5px] font-semibold text-[#2E74FF]">
                    购课优惠及售后业务办理快速入口：
                  </div>
                  <div>
                    {CS_QUICK_ENTRIES.map((entry, idx) => (
                      <button
                        key={entry}
                        type="button"
                        onClick={() => sendCustomerServiceMsg(entry)}
                        className={`w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer ${
                          idx < CS_QUICK_ENTRIES.length - 1 ? 'border-b border-[#F5F7FA]' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 text-[14px] text-[#3A8BFF]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C0C6D1] shrink-0" />
                          <span>{entry}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#C4CAD4]" strokeWidth={1.9} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive User / Bot Conversation */}
            {csMessages.map((msg) =>
              msg.sender === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[78%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-[#2E74FF] text-white text-[13.5px] leading-relaxed shadow-xs">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-white shadow-xs shrink-0 bg-white">
                    <FenbiMascotAvatar className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[12px] text-[#8C93A0]">
                      <span>智能小粉笔</span>
                      <span className="tabular-nums text-[#A4ABB8]">{msg.time}</span>
                    </div>
                    <div className="mt-1.5 bg-white rounded-[12px] px-3.5 py-3 text-[13.5px] text-[#1E222B] leading-relaxed shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                      {msg.text}
                    </div>
                  </div>
                </div>
              )
            )}
            <div ref={csEndRef} />
          </div>

          {/* Bottom Quick Service Cards + Pills + Input Bar (Matches Screenshot 8 1:1) */}
          <div className="shrink-0 bg-[#F5F7FA] pt-2">
            {/* Horizontal 5 Service Shortcut Cards */}
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar px-3.5 pb-2.5">
              {CS_SERVICE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => sendCustomerServiceMsg(card.label)}
                  className="w-[82px] h-[94px] shrink-0 rounded-[12px] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)] flex flex-col items-center justify-center gap-2 px-1.5 cursor-pointer active:scale-95 transition-transform"
                >
                  <div
                    className={`w-10 h-10 rounded-[12px] ${card.bg} ${card.iconColor} flex items-center justify-center`}
                  >
                    {card.kind === 'vip' && <Search className="w-5 h-5" />}
                    {card.kind === 'logistics' && <Truck className="w-5 h-5" />}
                    {card.kind === 'phone' && <Smartphone className="w-5 h-5" />}
                    {card.kind === 'password' && <ShieldCheck className="w-5 h-5" />}
                    {card.kind === 'address' && <Home className="w-5 h-5" />}
                  </div>
                  <span className="text-[11px] font-medium text-[#2E3846] text-center leading-tight line-clamp-2">
                    {card.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Quick Suggestion Pills */}
            <div className="px-3.5 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {CS_SUGGESTION_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => sendCustomerServiceMsg(pill)}
                  className="px-3.5 py-1.5 rounded-full bg-white text-[12.5px] text-[#2E3846] shadow-[0_1px_4px_rgba(15,23,42,0.05)] whitespace-nowrap cursor-pointer hover:bg-slate-50 active:scale-95 transition-transform"
                >
                  {pill}
                </button>
              ))}
            </div>

            {/* Bottom Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendCustomerServiceMsg(csInput);
              }}
              className="bg-white px-3.5 pt-2.5 pb-6 flex items-center gap-2.5 border-t border-[#ECEFF4]"
            >
              <input
                type="text"
                value={csInput}
                onChange={(e) => setCsInput(e.target.value)}
                placeholder="很高兴为您服务，请描述您的问题"
                className="flex-1 h-9 px-3.5 rounded-[8px] bg-[#F5F6F8] text-[13.5px] text-[#1E222B] placeholder:text-[#A8B0BC] outline-none"
              />
              {csInput.trim() ? (
                <button
                  type="submit"
                  className="px-3.5 h-9 rounded-[8px] bg-[#2E74FF] text-white text-[13px] font-medium shrink-0 cursor-pointer"
                >
                  发送
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => triggerToast('支持发送截图、订单编号或课程名称')}
                  className="w-7 h-7 rounded-full border-[1.75px] border-[#4A5260] flex items-center justify-center text-[#4A5260] shrink-0 cursor-pointer"
                  aria-label="更多客服功能"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.2} />
                </button>
              )}
            </form>
          </div>
        </>
      );
    }

    // 10. 平台资质 (Same sibling white card list style as 缓存下载)
    if (activePage === '平台资质') {
      const licenses = [
        { title: '营业执照', desc: '北京粉笔蓝天科技有限公司' },
        { title: 'ICP 备案信息', desc: '京ICP备15039397号' },
        { title: '网络文化经营许可证', desc: '京网文〔2023〕合规公示' },
        { title: '出版物经营许可证', desc: '新出发京批字第直200168号' },
      ];
      return (
        <>
          {renderHeader('平台资质', onClose)}
          <div className="flex-1 bg-[#F7F8FA] px-3.5 pt-3.5 overflow-y-auto no-scrollbar">
            <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.025)]">
              {licenses.map((item, idx) => (
                <div key={item.title}>
                  <button
                    type="button"
                    onClick={() => triggerToast(`${item.title}：${item.desc}`)}
                    className="w-full h-[54px] px-4 flex items-center justify-between hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <span className="text-[15px] text-[#1E222B]">{item.title}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] text-[#9AA1AE]">{item.desc}</span>
                      <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                    </div>
                  </button>
                  {idx < licenses.length - 1 && <div className="mx-4 h-[1px] bg-[#F5F7FA]" />}
                </div>
              ))}
            </div>
          </div>
        </>
      );
    }

    // 11. 个人信息 (1:1 restored from uploaded reference screenshot)
    if (activePage === '账号信息') {
      if (nestedProfileSub === '头像审核规则') {
        return (
          <>
            {renderHeader('头像审核规则', () => setNestedProfileSub(null))}
            <div className="flex-1 bg-[#F5F7FA] px-3.5 pt-3.5 overflow-y-auto no-scrollbar">
              <div className="bg-white rounded-[12px] p-4 space-y-3 text-[13.5px] leading-relaxed text-[#4A5260] shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                <div className="text-[15px] font-semibold text-[#1E222B]">粉笔头像审核规范说明</div>
                <p>1. 每个账号一自然年仅可提交修改 1 次头像，提交后立即消耗本年度修改次数。</p>
                <p>2. 头像内容需清晰健康，不得包含广告二维码、联系方式及违反法律法规的图文内容。</p>
                <p>3. 审核结果一般于提交后 1-3 个工作日内通过系统消息通知。</p>
              </div>
            </div>
          </>
        );
      }

      if (nestedProfileSub === '修改昵称') {
        return (
          <>
            {renderHeader(
              '修改昵称',
              () => setNestedProfileSub(null),
              <button
                type="button"
                onClick={() => {
                  triggerToast('昵称已保存');
                  setNestedProfileSub(null);
                }}
                className="text-[14px] font-medium text-[#2E74FF] cursor-pointer"
              >
                保存
              </button>
            )}
            <div className="flex-1 bg-[#F5F7FA] px-3.5 pt-3.5">
              <div className="bg-white rounded-[12px] px-4 py-3 shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                <input
                  type="text"
                  value={nicknameDraft}
                  onChange={(e) => setNicknameDraft(e.target.value)}
                  maxLength={20}
                  placeholder="请输入新昵称"
                  className="w-full text-[15px] text-[#1E222B] outline-none bg-transparent"
                />
              </div>
              <p className="mt-2.5 px-1 text-[12px] text-[#9AA1AE]">
                支持中英文、数字，长度不超过 20 个字符
              </p>
            </div>
          </>
        );
      }

      if (nestedProfileSub === '我的账户') {
        return (
          <>
            {renderHeader('我的账户', () => setNestedProfileSub(null))}
            <div className="flex-1 bg-[#F5F7FA] flex flex-col">
              <div className="px-3.5 pt-3.5">
                <div className="bg-white rounded-[12px] px-4 py-5 shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                  <div className="text-[13px] text-[#8C93A0]">账户可用余额（元）</div>
                  <div className="mt-2 text-[30px] font-semibold text-[#FF5511] tabular-nums leading-none">
                    <span className="text-[18px] mr-1">¥</span>0.00
                  </div>
                </div>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center pb-20">
                <EmptyNotebookIllustration />
                <p className="mt-2 text-[13.5px] text-[#9AA1AE]">暂无账户交易明细</p>
              </div>
            </div>
          </>
        );
      }

      if (nestedProfileSub === '我的收货地址') {
        return (
          <>
            {renderHeader('我的收货地址', () => setNestedProfileSub(null))}
            {addresses.length === 0 ? (
              <div className="flex-1 bg-[#F5F7FA] flex flex-col items-center justify-center pb-20">
                <EmptyNotebookIllustration />
                <p className="mt-2 text-[13.5px] text-[#9AA1AE]">暂无收货地址</p>
              </div>
            ) : (
              <div className="flex-1 bg-[#F5F7FA] p-3.5 space-y-2.5 overflow-y-auto no-scrollbar">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white rounded-[12px] p-4 shadow-[0_1px_6px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-semibold text-[#1E222B]">{addr.name}</span>
                      <span className="text-[13.5px] text-[#606773] tabular-nums">{addr.phone}</span>
                    </div>
                    <p className="mt-1.5 text-[13px] text-[#606773] leading-relaxed">
                      {addr.region} {addr.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <div className="shrink-0 bg-white px-4 pt-3 pb-7 border-t border-[#F0F2F5]">
              <button
                type="button"
                onClick={() => setShowAddAddr(true)}
                className="w-full h-[44px] rounded-full bg-[#2E74FF] text-white text-[15px] font-medium cursor-pointer active:scale-[0.99] transition-transform"
              >
                新增收货地址
              </button>
            </div>
          </>
        );
      }

      if (nestedProfileSub === '物流信息') {
        return (
          <>
            {renderHeader('物流信息', () => setNestedProfileSub(null))}
            <div className="flex-1 bg-[#F5F7FA] flex flex-col items-center justify-center pb-24">
              <EmptyNotebookIllustration />
              <p className="mt-2 text-[13.5px] text-[#9AA1AE]">暂无物流信息</p>
            </div>
          </>
        );
      }

      const accountRows = [
        { label: '修改昵称', action: () => setNestedProfileSub('修改昵称') },
        { label: '修改密码', action: () => setShowChangePwd(true) },
        {
          label: '更换手机号',
          action: () => setShowChangePhone(true),
        },
        { label: '彻底注销账号', action: () => triggerToast('注销账号前请确认无未完成订单') },
      ];

      const addressRows = [
        { label: '我的收货地址', action: () => setNestedProfileSub('我的收货地址') },
        { label: '物流信息', action: () => setNestedProfileSub('物流信息') },
      ];

      return (
        <>
          {renderHeader('个人信息', onClose)}
          <div className="flex-1 bg-[#F5F7FA] overflow-y-auto no-scrollbar pb-10">
            {/* Avatar + Camera-Plus Pill Badge + Speech-Bubble Rule Callout */}
            <div className="pt-6 pb-5 flex flex-col items-center">
              <button
                type="button"
                onClick={() => triggerToast('本年度剩余 1 次头像修改机会')}
                className="relative cursor-pointer group active:scale-95 transition-transform"
                aria-label="修改头像"
              >
                <div className="w-[68px] h-[68px] rounded-full overflow-hidden bg-white shadow-[0_2px_10px_rgba(46,116,255,0.12)]">
                  <FenbiMascotAvatar className="w-full h-full" />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-[34px] h-[20px] rounded-full bg-[#535862]/90 flex items-center justify-center shadow-[0_2px_6px_rgba(15,23,42,0.18)]"
                >
                  <svg viewBox="0 0 20 16" fill="none" className="w-[15px] h-[12px]">
                    <path
                      d="M3.2 4.4H5.6L6.8 2.6H12.2L13.4 4.4H15.8C16.7 4.4 17.4 5.1 17.4 6V12.6C17.4 13.5 16.7 14.2 15.8 14.2H3.2C2.3 14.2 1.6 13.5 1.6 12.6V6C1.6 5.1 2.3 4.4 3.2 4.4Z"
                      stroke="#FFFFFF"
                      strokeWidth="1.45"
                      strokeLinejoin="round"
                    />
                    <circle cx="9.2" cy="9.2" r="2.4" stroke="#FFFFFF" strokeWidth="1.4" />
                    <path
                      d="M14.3 10.6V13.8M12.7 12.2H15.9"
                      stroke="#FFFFFF"
                      strokeWidth="1.45"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </button>

              {/* Soft Pale Blue Speech Bubble with Centered Top Pointer */}
              <div className="relative mt-[18px] mx-7">
                <span
                  aria-hidden="true"
                  className="absolute -top-[5px] left-1/2 -translate-x-1/2 w-[10px] h-[10px] rotate-45 rounded-[1.5px] bg-[#E8EEF7]"
                />
                <div className="relative bg-[#E8EEF7] rounded-[10px] px-3.5 py-2.5 text-[12px] leading-[1.6] text-[#6B7A94] tracking-[-0.01em]">
                  头像一自然年只能提交一次，无论是否修改成功，提交即消耗本年度修改次数，请谨慎提交。
                  <button
                    type="button"
                    onClick={() => setNestedProfileSub('头像审核规则')}
                    className="text-[#2E74FF] hover:underline cursor-pointer"
                  >
                    《头像审核规则》
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Grouped White Cards */}
            <div className="px-3.5 space-y-3">
              {/* Group 1: Account Security */}
              <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                {accountRows.map((row, idx) => (
                  <div key={row.label}>
                    <button
                      type="button"
                      onClick={row.action}
                      className="w-full h-[52px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                    >
                      <span className="text-[15px] text-[#1E222B]">{row.label}</span>
                      <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                    </button>
                    {idx < accountRows.length - 1 && <div className="ml-4 h-[1px] bg-[#F3F5F8]" />}
                  </div>
                ))}
              </div>

              {/* Group 2: 我的账户 */}
              <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                <button
                  type="button"
                  onClick={() => setNestedProfileSub('我的账户')}
                  className="w-full h-[52px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                >
                  <span className="text-[15px] text-[#1E222B]">我的账户</span>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-baseline text-[#FF5511] font-medium tabular-nums">
                      <span className="text-[11.5px] mr-0.5">¥</span>
                      <span className="text-[17px]">0.00</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                  </div>
                </button>
              </div>

              {/* Group 3: 收货地址 & 物流信息 */}
              <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
                {addressRows.map((row, idx) => (
                  <div key={row.label}>
                    <button
                      type="button"
                      onClick={row.action}
                      className="w-full h-[52px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                    >
                      <span className="text-[15px] text-[#1E222B]">{row.label}</span>
                      <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                    </button>
                    {idx < addressRows.length - 1 && <div className="ml-4 h-[1px] bg-[#F3F5F8]" />}
                  </div>
                ))}
              </div>

              {/* Group 4: 退出当前账号 */}
              <button
                type="button"
                onClick={() => {
                  if (user.isLoggedIn) {
                    onLogout();
                    onClose();
                  } else {
                    onClose();
                    onTriggerLogin();
                  }
                }}
                className="w-full h-[52px] rounded-[12px] bg-white text-[#2E74FF] text-[15.5px] font-medium shadow-[0_1px_6px_rgba(15,23,42,0.025)] flex items-center justify-center cursor-pointer hover:bg-[#F7FAFF] active:bg-[#EEF4FF] transition-colors"
              >
                退出当前账号
              </button>
            </div>
          </div>
        </>
      );
    }

    // 12. 设置 (1:1 restored menu from reference screenshot, no secondary subpages)
    const privacySettingRows = [
      '隐私条款-简版',
      '个人信息清单',
      '第三方共享清单',
      '个人信息保护设置',
      '个性化服务',
      '平台违规行为及处理规则提示',
      '撤回同意隐私协议',
      '弹窗信息管理',
      '首页浮层信息管理',
    ];

    const supportSettingRows = ['在线客服', '问题反馈'];

    return (
      <>
        {renderHeader('设置', onClose)}
        <div className="flex-1 bg-[#F5F7FA] px-3.5 pt-3.5 pb-10 space-y-3 overflow-y-auto no-scrollbar">
          {/* Group 1: Switches + Cache + Greeting Audio */}
          <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
            {/* 直播课提醒 */}
            <div className="h-[54px] px-4 flex items-center justify-between">
              <span className="text-[15px] text-[#1E222B]">直播课提醒</span>
              <button
                type="button"
                role="switch"
                aria-checked={liveReminder}
                aria-label="直播课提醒"
                onClick={() => setLiveReminder((v) => !v)}
                className={`relative w-[44px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer shrink-0 ${
                  liveReminder ? 'bg-[#3A7AFE]' : 'bg-[#E5E8EE]'
                }`}
              >
                <span
                  className={`absolute top-[2px] left-[2px] w-[22px] h-[22px] rounded-full bg-white shadow-[0_1px_4px_rgba(15,23,42,0.18)] transition-transform duration-200 ${
                    liveReminder ? 'translate-x-[18px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <div className="ml-4 h-[1px] bg-[#F3F5F8]" />

            {/* 非WiFi网络下自动播放 */}
            <div className="h-[54px] px-4 flex items-center justify-between">
              <span className="text-[15px] text-[#1E222B]">非WiFi网络下自动播放</span>
              <button
                type="button"
                role="switch"
                aria-checked={autoPlayCellular}
                aria-label="非WiFi网络下自动播放"
                onClick={() => setAutoPlayCellular((v) => !v)}
                className={`relative w-[44px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer shrink-0 ${
                  autoPlayCellular ? 'bg-[#3A7AFE]' : 'bg-[#E5E8EE]'
                }`}
              >
                <span
                  className={`absolute top-[2px] left-[2px] w-[22px] h-[22px] rounded-full bg-white shadow-[0_1px_4px_rgba(15,23,42,0.18)] transition-transform duration-200 ${
                    autoPlayCellular ? 'translate-x-[18px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <div className="ml-4 h-[1px] bg-[#F3F5F8]" />

            {/* 空间清理 */}
            <button
              type="button"
              onClick={() => triggerToast('当前空间已清理干净')}
              className="w-full h-[54px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
            >
              <span className="text-[15px] text-[#1E222B]">空间清理</span>
              <span className="text-[14px] text-[#9AA1AE] tabular-nums">0.00M</span>
            </button>
            <div className="ml-4 h-[1px] bg-[#F3F5F8]" />

            {/* 教师问候音 */}
            <button
              type="button"
              onClick={() => triggerToast('教师问候音')}
              className="w-full h-[54px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
            >
              <span className="text-[15px] text-[#1E222B]">教师问候音</span>
              <div className="flex items-center gap-1">
                <span className="text-[13.5px] text-[#9AA1AE]">点击选择</span>
                <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
              </div>
            </button>
          </div>

          {/* Group 2: Privacy & Platform Compliance (9 rows) */}
          <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
            {privacySettingRows.map((label, idx) => (
              <div key={label}>
                <button
                  type="button"
                  onClick={() => triggerToast(label)}
                  className="w-full h-[54px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                >
                  <span className="text-[15px] text-[#1E222B]">{label}</span>
                  <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                </button>
                {idx < privacySettingRows.length - 1 && (
                  <div className="ml-4 h-[1px] bg-[#F3F5F8]" />
                )}
              </div>
            ))}
          </div>

          {/* Group 3: Support (2 rows) */}
          <div className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_6px_rgba(15,23,42,0.025)]">
            {supportSettingRows.map((label, idx) => (
              <div key={label}>
                <button
                  type="button"
                  onClick={() => triggerToast(label)}
                  className="w-full h-[54px] px-4 flex items-center justify-between hover:bg-slate-50/80 active:bg-slate-100/60 transition-colors cursor-pointer"
                >
                  <span className="text-[15px] text-[#1E222B]">{label}</span>
                  <ChevronRight className="w-4 h-4 text-[#B4BAC4]" strokeWidth={2} />
                </button>
                {idx < supportSettingRows.length - 1 && (
                  <div className="ml-4 h-[1px] bg-[#F3F5F8]" />
                )}
              </div>
            ))}
          </div>
        </div>
      </>
    );
  };

  return createPortal(
    <div className="absolute inset-0 z-[75] bg-[#F7F8FA] flex flex-col animate-slide-in-right">
      {renderContent()}

      {playingVideo && (
        <VideoPlayerOverlay
          title={playingVideo.title}
          teacher={playingVideo.teacher}
          onClose={() => setPlayingVideo(null)}
        />
      )}

      {showChangePwd && (
        <ChangePasswordOverlay
          onClose={() => setShowChangePwd(false)}
          onSuccess={(msg) => triggerToast(msg)}
        />
      )}

      {showChangePhone && (
        <ChangePhoneOverlay
          phone={user.phone || '13470030630'}
          onClose={() => setShowChangePhone(false)}
          onSuccess={(msg) => triggerToast(msg)}
        />
      )}

      {showAddAddr && (
        <AddAddressFormOverlay
          onClose={() => setShowAddAddr(false)}
          onSave={(addr) => {
            setAddresses((prev) => [addr, ...prev]);
            triggerToast('收货地址保存成功');
          }}
        />
      )}

      {toastMsg && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-[95] flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/86 text-white text-[12.5px] font-medium shadow-lg backdrop-blur-md animate-fade-scale">
            {toastMsg}
          </div>
        </div>
      )}
    </div>,
    portalContainer
  );
};
