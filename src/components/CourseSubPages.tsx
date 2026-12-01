import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Headphones,
  Check,
  Play,
  Pause,
  Lock,
  Unlock,
  Volume2,
  Maximize2,
  FileText,
  Tv,
  Download,
  Bookmark,
  Send,
  Image as ImageIcon,
  Mic,
  X,
} from 'lucide-react';
import { CourseItem } from '../types/app';
import { getCourseTeacherAvatars } from '../data/fenbiData';
import { StatusBar } from './FenbiIcons';
import { UnifiedTabBar } from './UnifiedTabBar';
import detailCourseIntroPoster from '../assets/images/detail_course_intro_poster_1796113148619.jpg';

export interface CourseFilterState {
  courseType: string;
  deliveryMode: string;
  priceRange: string;
}

export const DEFAULT_COURSE_FILTER: CourseFilterState = {
  courseType: '全部',
  deliveryMode: '全部',
  priceRange: '不限',
};

const FILTER_COURSE_TYPES = [
  '全部', '系统课', '全家桶', '精品班',
  'AI智学班', '冲刺班', '基地班', '全程班',
  '精讲班', '名师专项课', '模考大赛', '图书',
  '一对一', '特训营', '会员', '12.8特惠',
];

const FILTER_DELIVERY_MODES = ['全部', '线上授课', '线下授课', '线上+线下授课'];
const FILTER_PRICE_RANGES = ['不限', '100以下', '100-1k', '1k-5k', '5k-1w', '1万以上'];

/**
 * 1:1 还原 25_课程筛选.png — 课程多维筛选下拉面板
 */
export const CourseFilterPanel: React.FC<{
  open: boolean;
  value: CourseFilterState;
  onClose: () => void;
  onApply: (next: CourseFilterState) => void;
}> = ({ open, value, onClose, onApply }) => {
  const [draft, setDraft] = useState<CourseFilterState>(value);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  return (
    <div
      aria-hidden={!open}
      onClick={onClose}
      className={`absolute inset-0 z-40 flex items-start transition-colors duration-250 ${
        open ? 'bg-black/48 pointer-events-auto' : 'bg-black/0 pointer-events-none'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full bg-white rounded-b-[20px] pt-4 pb-4 shadow-[0_14px_36px_rgba(15,23,42,0.16)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-h-[430px] overflow-y-auto no-scrollbar px-4 space-y-5">
          {/* 课程类型 (4x4 = 16项) */}
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1E222B] mb-2.5">课程类型</h3>
            <div className="grid grid-cols-4 gap-2">
              {FILTER_COURSE_TYPES.map((item) => {
                const active = draft.courseType === item;
                return (
                  <button
                    key={item}
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => setDraft((prev) => ({ ...prev, courseType: item }))}
                    className={`h-[34px] px-1 rounded-[7px] text-[12px] flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#EEF4FF] text-[#1A73FF] font-semibold'
                        : 'bg-[#F6F7FA] text-[#333B48] font-normal hover:bg-[#EFF3F8]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 授课方式 */}
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1E222B] mb-2.5">授课方式</h3>
            <div className="grid grid-cols-4 gap-2">
              {FILTER_DELIVERY_MODES.map((item) => {
                const active = draft.deliveryMode === item;
                return (
                  <button
                    key={item}
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => setDraft((prev) => ({ ...prev, deliveryMode: item }))}
                    className={`h-[34px] px-1 rounded-[7px] text-[11.5px] flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#EEF4FF] text-[#1A73FF] font-semibold'
                        : 'bg-[#F6F7FA] text-[#333B48] font-normal hover:bg-[#EFF3F8]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 课程价格 */}
          <div className="pb-1">
            <h3 className="text-[14.5px] font-bold text-[#1E222B] mb-2.5">课程价格</h3>
            <div className="grid grid-cols-4 gap-2">
              {FILTER_PRICE_RANGES.map((item) => {
                const active = draft.priceRange === item;
                return (
                  <button
                    key={item}
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => setDraft((prev) => ({ ...prev, priceRange: item }))}
                    className={`h-[34px] px-1 rounded-[7px] text-[12px] flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#EEF4FF] text-[#1A73FF] font-semibold'
                        : 'bg-[#F6F7FA] text-[#333B48] font-normal hover:bg-[#EFF3F8]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Reset + Confirm Bar */}
        <div className="mt-3 pt-3 px-4 border-t border-[#F1F3F7] flex items-center gap-3">
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => setDraft(DEFAULT_COURSE_FILTER)}
            className="w-[104px] h-[40px] rounded-full border border-[#DDE2EC] bg-white text-[14px] font-medium text-[#6C7483] cursor-pointer active:scale-[0.98] transition-transform"
          >
            重置
          </button>
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="flex-1 h-[40px] rounded-full bg-[#0A6CFF] text-white text-[14.5px] font-semibold cursor-pointer active:scale-[0.98] transition-transform"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
};

export interface CheckoutOrderItem {
  title: string;
  priceLabel: string;
  subtitle?: string;
}

/**
 * 1:1 还原 24_确认订单支付页.png — 订单确认与支付页
 */
export const OrderCheckoutOverlay: React.FC<{
  order: CheckoutOrderItem;
  onClose: () => void;
  onPaid: () => void;
}> = ({ order, onClose, onPaid }) => {
  const [payMethod, setPayMethod] = useState<'alipay' | 'wechat'>('alipay');
  const [agreed, setAgreed] = useState(true);
  const [address, setAddress] = useState('');
  const [showAddrModal, setShowAddrModal] = useState(false);
  const [addrName, setAddrName] = useState('张同学');
  const [addrPhone, setAddrPhone] = useState('13470030630');
  const [addrDetail, setAddrDetail] = useState('北京市朝阳区阜通东大街1号望京SOHO');
  const [inviteCode, setInviteCode] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [couponApplied, setCouponApplied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1800);
  };

  const numericPrice = (() => {
    const m = order.priceLabel.match(/\d+(\.\d+)?/);
    return m ? Number(m[0]) : 99;
  })();

  const finalPrice = couponApplied ? Math.max(0, numericPrice - 10) : numericPrice;

  const handleConfirmPay = () => {
    if (!agreed) {
      showNotice('请先阅读并确认《购课协议》');
      return;
    }
    showNotice(`${payMethod === 'alipay' ? '支付宝' : '微信支付'}支付成功！`);
    window.setTimeout(() => {
      onPaid();
    }, 650);
  };

  return (
    <div className="absolute inset-0 z-[85] bg-[#F7F8FA] flex flex-col animate-slide-up">
      <StatusBar time="3:53" />

      {/* Top Header */}
      <div className="h-[46px] px-3 bg-white flex items-center justify-between border-b border-[#F2F3F5] shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
        <h2 className="text-[16.5px] font-semibold text-[#1E222B]">订单确认</h2>
        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Address Row */}
        <button
          type="button"
          onClick={() => setShowAddrModal(true)}
          className="w-full bg-white px-4 py-4 flex items-center justify-between text-left cursor-pointer active:bg-slate-50"
        >
          <span className="text-[14.5px] text-[#7D8594]">地址信息</span>
          <div className="flex items-center gap-1 min-w-0 max-w-[65%]">
            <span
              className={`text-[14px] truncate ${
                address ? 'text-[#1E222B]' : 'text-[#F2762E] font-medium'
              }`}
            >
              {address || '点击填写'}
            </span>
            <ChevronRight className="w-4 h-4 text-[#C2C7D0] shrink-0" />
          </div>
        </button>

        {/* Course & Coupon & Invite Code Block */}
        <div className="mt-2.5 bg-white px-4">
          <div className="py-4 flex items-start justify-between gap-3 border-b border-[#F3F4F6]">
            <div className="text-[15px] font-semibold text-[#1E222B] leading-snug">
              {order.title}
            </div>
            <div className="text-[15px] font-bold text-[#1E222B] tabular-nums shrink-0">
              ¥{numericPrice}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCouponApplied((prev) => !prev);
              showNotice(!couponApplied ? '已使用满减优惠券 -¥10' : '已取消使用优惠券');
            }}
            className="w-full py-4 flex items-center justify-between border-b border-[#F3F4F6] cursor-pointer"
          >
            <span className="text-[14.5px] font-semibold text-[#1E222B]">优惠券</span>
            <div className="flex items-center gap-1">
              <span className={`text-[13.5px] ${couponApplied ? 'text-[#FF6B22] font-medium' : 'text-[#8E95A2]'}`}>
                {couponApplied ? '-¥10（新人券）' : '选择优惠券'}
              </span>
              <ChevronRight className="w-4 h-4 text-[#C2C7D0]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowInviteModal(true)}
            className="w-full py-4 flex items-center justify-between cursor-pointer"
          >
            <span className="text-[14.5px] text-[#454D5B]">邀请码</span>
            <div className="flex items-center gap-1">
              <span className="text-[13px] text-[#8E95A2]">{inviteCode || ''}</span>
              <ChevronRight className="w-4 h-4 text-[#C2C7D0]" />
            </div>
          </button>
        </div>

        {/* Payment Method Section */}
        <div className="mt-2.5 bg-white px-4 pb-3">
          <div className="py-3.5 text-[15px] font-bold text-[#1E222B] border-b border-[#F3F4F6]">
            选择支付方式
          </div>

          {/* Alipay */}
          <button
            type="button"
            onClick={() => setPayMethod('alipay')}
            className="w-full py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-[6px] bg-[#1677FF] text-white text-[13px] font-bold flex items-center justify-center">
                支
              </span>
              <span className="text-[14.5px] text-[#1E222B]">支付宝</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded-[4px] border border-[#FFAA7A] bg-[#FFF8F4] text-[10.5px] text-[#F26B27]">
                随机立减，先到先得
              </span>
              <span
                className={`w-[20px] h-[20px] rounded-full flex items-center justify-center transition-colors ${
                  payMethod === 'alipay'
                    ? 'bg-[#FF6B22] text-white'
                    : 'border border-[#D5DAE3] bg-white'
                }`}
              >
                {payMethod === 'alipay' && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
              </span>
            </div>
          </button>

          {/* WeChat Pay */}
          <button
            type="button"
            onClick={() => setPayMethod('wechat')}
            className="w-full py-3.5 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-[6px] bg-[#07C160] text-white text-[12px] font-bold flex items-center justify-center">
                微
              </span>
              <span className="text-[14.5px] text-[#1E222B]">微信支付</span>
            </div>
            <span
              className={`w-[20px] h-[20px] rounded-full flex items-center justify-center transition-colors ${
                payMethod === 'wechat'
                  ? 'bg-[#FF6B22] text-white'
                  : 'border border-[#D5DAE3] bg-white'
              }`}
            >
              {payMethod === 'wechat' && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Agreement + Total Pay Bar */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={() => setAgreed((prev) => !prev)}
          className="w-full bg-[#FFF7F0] px-4 py-2.5 flex items-center justify-between cursor-pointer"
        >
          <span className="text-[12.5px] text-[#454D5B]">
            我已阅读并确认 <span className="text-[#FF6B22]">《购课协议》</span>
          </span>
          <span
            className={`w-[19px] h-[19px] rounded-full flex items-center justify-center ${
              agreed ? 'bg-[#FF6B22] text-white' : 'border border-[#D5DAE3] bg-white'
            }`}
          >
            {agreed && <Check className="w-3 h-3 stroke-[2.8]" />}
          </span>
        </button>

        <div className="bg-white px-4 pt-2.5 pb-6 flex items-center justify-between border-t border-[#F1F3F5]">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold text-[#1E222B]">合计</span>
            <span className="text-[20px] font-bold text-[#FF6B22] tabular-nums">
              <span className="text-[13px] mr-0.5">¥</span>
              {finalPrice}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmPay}
            className="w-[144px] h-[42px] rounded-full bg-gradient-to-r from-[#FF8133] to-[#FF6319] text-white text-[15px] font-semibold shadow-[0_4px_12px_rgba(255,107,34,0.3)] cursor-pointer active:scale-[0.98] transition-transform"
          >
            确认支付
          </button>
        </div>
      </div>

      {/* Quick Address Sheet */}
      {showAddrModal && (
        <div
          onClick={() => setShowAddrModal(false)}
          className="absolute inset-0 z-30 bg-black/45 flex items-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 pb-7 space-y-3 animate-slide-up"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-[15.5px] font-bold text-[#1E222B]">填写收货地址</h3>
              <button
                type="button"
                onClick={() => setShowAddrModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={addrName}
              onChange={(e) => setAddrName(e.target.value)}
              placeholder="收货人姓名"
              className="w-full h-10 px-3 rounded-xl bg-[#F5F7FA] text-[13.5px] outline-none"
            />
            <input
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
              placeholder="手机号码"
              className="w-full h-10 px-3 rounded-xl bg-[#F5F7FA] text-[13.5px] outline-none"
            />
            <input
              value={addrDetail}
              onChange={(e) => setAddrDetail(e.target.value)}
              placeholder="详细地址"
              className="w-full h-10 px-3 rounded-xl bg-[#F5F7FA] text-[13.5px] outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setAddress(`${addrName} ${addrDetail}`);
                setShowAddrModal(false);
              }}
              className="w-full h-10 rounded-full bg-[#2E74FF] text-white text-[14px] font-semibold cursor-pointer"
            >
              保存并使用
            </button>
          </div>
        </div>
      )}

      {/* Quick Invite Code Sheet */}
      {showInviteModal && (
        <div
          onClick={() => setShowInviteModal(false)}
          className="absolute inset-0 z-30 bg-black/45 flex items-center justify-center px-7"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-[15px] font-bold text-[#1E222B]">填写邀请码</h3>
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="输入老师或好友邀请码"
              className="w-full h-10 px-3 rounded-xl bg-[#F5F7FA] text-[13.5px] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowInviteModal(false)}
              className="w-full h-9 rounded-full bg-[#2E74FF] text-white text-[13.5px] font-medium cursor-pointer"
            >
              确定
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px] font-medium shadow-lg">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 1:1 还原 48_视频播放页.png — 公开课/课程视频回放播放页
 */
export const VideoPlayerOverlay: React.FC<{
  title: string;
  teacher?: string;
  onClose: () => void;
}> = ({ title, teacher = '于智睿老师', onClose }) => {
  const [playing, setPlaying] = useState(true);
  const [locked, setLocked] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [slidePage, setSlidePage] = useState(1);
  const [progress, setProgress] = useState(123); // 02:03
  const totalSeconds = 3888; // 01:04:48
  const [chatTab, setChatTab] = useState<'chat' | 'speak'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [messages, setMessages] = useState([
    { id: 'm1', user: '用户0bDQCE', text: '明年五月份呢' },
    { id: 'm2', user: '上岸冲冲冲', text: '老师讲的时政口诀太好记了！' },
    { id: 'm3', user: '京考必胜', text: '神舟二十四号发射考点记下来了' },
  ]);
  const [toast, setToast] = useState<string | null>(null);

  const speeds = ['1.0X', '1.25X', '1.5X', '2.0X'];

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((prev) => (prev < totalSeconds ? prev + 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  const formatSec = (s: number) => {
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return hh > 0 ? `${pad(hh)}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`;
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, user: '幸福大湖鱼0331', text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  return (
    <div className="absolute inset-0 z-[90] bg-[#11151E] flex flex-col animate-fade-scale">
      <StatusBar time="16:11" dark />

      {/* Top Video Player Viewport (16:9 / Classroom Slide 1:1 matching 48_视频播放页.png) */}
      <div className="relative w-full aspect-[16/10] bg-gradient-to-br from-[#0D7DFF] via-[#1B8DFF] to-[#68B6FF] overflow-hidden shrink-0 select-none">
        {/* Top Overlay Controls */}
        <div className="absolute inset-x-0 top-0 z-20 px-3 py-2.5 bg-gradient-to-b from-black/55 to-transparent flex items-center justify-between gap-2 text-white">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 min-w-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 shrink-0" />
            <span className="text-[13px] font-medium truncate">{title}</span>
          </button>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => showNotice('已打开本节课程讲义')}
              aria-label="讲义"
              className="cursor-pointer opacity-90 hover:opacity-100"
            >
              <FileText className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => showNotice('正在搜索附近投屏设备...')}
              aria-label="投屏"
              className="cursor-pointer opacity-90 hover:opacity-100"
            >
              <Tv className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => showNotice('已加入课程离线缓存')}
              aria-label="下载"
              className="cursor-pointer opacity-90 hover:opacity-100"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Classroom Slide Artwork */}
        <div className="absolute inset-0 flex items-center px-5 pt-5 pb-9">
          <div className="w-[62%] z-10 text-white">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide opacity-95">
              <span className="font-extrabold text-[13px]">Fb</span>
              <span>粉笔</span>
              <span className="opacity-50">|</span>
              <span>午间充电站</span>
            </div>
            <div className="mt-2.5 text-[17px] font-serif font-bold tracking-wide leading-snug drop-shadow-sm">
              【11月20日-11月26日】
            </div>
            <div className="mt-1 text-[16px] font-serif font-bold tracking-wider">
              时政热点精讲
            </div>
            <div className="mt-2.5 inline-flex items-center rounded overflow-hidden text-[10px] font-medium shadow-sm">
              <span className="bg-white text-[#1A73FF] px-2 py-0.5">主讲老师</span>
              <span className="bg-[#2563EB] text-white px-2 py-0.5">{teacher}</span>
            </div>
          </div>

          {/* Right Classroom Mascot Illustration Panel */}
          <div className="absolute right-0 inset-y-0 w-[44%] bg-gradient-to-l from-[#E8F3FF]/90 via-[#C8E4FF]/55 to-transparent flex items-center justify-center">
            <div className="w-[104px] h-[104px] rounded-2xl bg-white/85 backdrop-blur-sm shadow-lg border border-white/80 flex flex-col items-center justify-center p-2 mt-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FFFFFF] to-[#E5F0FF] border-2 border-[#FF4D4F] flex items-center justify-center relative">
                <span className="text-[11px] font-black text-[#1E222B]">Fb</span>
                <span className="absolute -top-1.5 inset-x-1 h-2 rounded-full bg-[#FF4D4F]" />
              </div>
              <span className="mt-1.5 text-[10px] font-semibold text-[#1A56DB]">
                第 {slidePage} / 27 页讲义
              </span>
              <span className="text-[9px] text-slate-500">高清回放播放中</span>
            </div>
          </div>
        </div>

        {/* Left Lock Button */}
        <button
          type="button"
          onClick={() => setLocked((v) => !v)}
          aria-label="锁屏"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center cursor-pointer"
        >
          {locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
        </button>

        {/* Last Watch Position Pill */}
        <div className="absolute left-5 bottom-11 z-20 px-2.5 py-1 rounded-md bg-black/75 text-white text-[10.5px]">
          上次观看位置
        </div>

        {/* Subtitle Overlay */}
        <div className="absolute inset-x-0 bottom-8 z-20 text-center pointer-events-none">
          <span className="px-2 py-0.5 rounded bg-black/45 text-white text-[11px] font-medium">
            神舟二十四号正式发射了，我们来看对应高频时政考点
          </span>
        </div>

        {/* Bottom Scrubber & Playback Bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-3 pb-2 pt-4 bg-gradient-to-t from-black/75 to-transparent text-white">
          <div className="flex items-center gap-2 text-[10.5px] tabular-nums">
            <span>{formatSec(progress)}</span>
            <input
              type="range"
              min={0}
              max={totalSeconds}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="flex-1 h-1 accent-[#2E74FF] cursor-pointer"
            />
            <span>{formatSec(totalSeconds)}</span>
          </div>

          <div className="mt-1.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPlaying((v) => !v)}
                className="cursor-pointer"
                aria-label={playing ? '暂停' : '播放'}
              >
                {playing ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
              </button>
              <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
                <button
                  type="button"
                  onClick={() => setSlidePage((p) => Math.max(1, p - 1))}
                  className="px-1 cursor-pointer opacity-80 hover:opacity-100"
                >
                  &lt;
                </button>
                <span>{slidePage} / 27</span>
                <button
                  type="button"
                  onClick={() => setSlidePage((p) => Math.min(27, p + 1))}
                  className="px-1 cursor-pointer opacity-80 hover:opacity-100"
                >
                  &gt;
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <button
                type="button"
                onClick={() => setSpeedIdx((i) => (i + 1) % speeds.length)}
                className="px-1.5 py-0.5 rounded border border-white/60 font-medium cursor-pointer tabular-nums"
              >
                {speeds[speedIdx]}
              </button>
              <button
                type="button"
                onClick={() => showNotice('上下滑动左侧调亮度，右侧调音量')}
                className="cursor-pointer opacity-90"
                aria-label="音量"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => showNotice('已切换横屏全屏模式')}
                className="cursor-pointer opacity-90"
                aria-label="全屏"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Classroom Teacher & Interactive Chat Area */}
      <div className="flex-1 bg-white flex flex-col min-h-0">
        {/* Teacher Mic Strip */}
        <div className="px-4 py-2.5 bg-[#F6F8FB] border-b border-[#ECEFF4] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-[#16A34A]" />
            <span className="text-[13.5px] font-semibold text-[#1E222B]">{teacher}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => showNotice('已切换讲义预览模式')}
              className="w-7 h-7 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center cursor-pointer"
              aria-label="讲义图片"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setBookmarked((b) => !b);
                showNotice(!bookmarked ? '已收藏本节课程' : '已取消收藏');
              }}
              className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${
                bookmarked ? 'bg-[#FFF3E6] text-[#FF7A1A]' : 'bg-slate-200/80 text-slate-600'
              }`}
              aria-label="收藏"
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Chat / Speak Tabs */}
        <div className="grid grid-cols-2 border-b border-[#F1F3F5] text-[13.5px]">
          <button
            type="button"
            onClick={() => setChatTab('chat')}
            className={`py-2.5 font-medium relative cursor-pointer ${
              chatTab === 'chat' ? 'text-[#1E222B]' : 'text-[#8E95A2]'
            }`}
          >
            聊天
            {chatTab === 'chat' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-full bg-[#FF6B22]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setChatTab('speak')}
            className={`py-2.5 font-medium relative cursor-pointer ${
              chatTab === 'speak' ? 'text-[#1E222B]' : 'text-[#8E95A2]'
            }`}
          >
            发言
            {chatTab === 'speak' && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-full bg-[#FF6B22]" />
            )}
          </button>
        </div>

        {/* 167人在线 Banner */}
        <div className="py-1.5 bg-[#FFF7F2] text-center text-[12px] font-medium text-[#FF6B22] tabular-nums">
          167人在线
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 no-scrollbar">
          {messages.map((m) => (
            <div key={m.id} className="text-[13px] leading-relaxed">
              <span className="text-[#8E95A2]">{m.user}：</span>
              <span className="text-[#1E222B]">{m.text}</span>
            </div>
          ))}
        </div>

        {/* Bottom Chat Input */}
        <form
          onSubmit={handleSendChat}
          className="px-3.5 pt-2 pb-5 border-t border-[#F1F3F5] flex items-center gap-2 bg-white"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="发一条弹幕或向老师提问..."
            className="flex-1 h-9 px-3.5 rounded-full bg-[#F5F7FA] text-[13px] text-[#1E222B] placeholder:text-[#A0A7B4] outline-none"
          />
          <button
            type="submit"
            className="w-9 h-9 rounded-full bg-[#FF6B22] text-white flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="发送"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 top-[210px] z-40 flex justify-center px-6">
          <div className="px-4 py-1.5 rounded-full bg-black/80 text-white text-[12px] font-medium">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 1:1 还原 23_课程详情页.png — 全屏课程详情页
 */
export const CourseDetailOverlay: React.FC<{
  course: CourseItem;
  region: string;
  isEnrolled: boolean;
  onClose: () => void;
  onEnrollSuccess: (courseId: string) => void;
}> = ({ course, region, isEnrolled, onClose, onEnrollSuccess }) => {
  const [activeTab, setActiveTab] = useState<'intro' | 'syllabus' | 'teachers'>('intro');
  const [showCheckout, setShowCheckout] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const teacherAvatars = getCourseTeacherAvatars(course.id, course.teachers);
  const numericPrice = course.priceLabel.replace(/^¥\s*/, '');

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  };

  return (
    <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-slide-up">
      <StatusBar time="3:51" />

      {/* Top Nav Bar */}
      <div className="h-[44px] px-3 bg-white flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={() => showNotice('课程链接已复制，可分享给好友')}
          aria-label="更多"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Course Title & Metadata Block */}
        <div className="px-4 pt-1 pb-3.5 bg-white">
          <h1 className="text-[18.5px] font-bold text-[#1E222B] leading-snug">
            {course.title}
          </h1>
          <p className="mt-1.5 text-[13px] text-[#7D8594] leading-relaxed">
            {course.subtitle}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {course.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-[4px] bg-[#F3F5F8] text-[#667085] text-[11px]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Date & Hours Bar */}
        <div className="px-4 py-3 bg-white border-t border-b-[8px] border-t-[#F4F5F7] border-b-[#F5F7FA] text-[12.5px] text-[#7D8594] flex items-center justify-between">
          <span>
            {course.dateRange} · {course.syllabus.length * 3}课时（{region}考区适用）
          </span>
          {isEnrolled && (
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
              已购课程
            </span>
          )}
        </div>

        {/* Sticky 3 Tabs: 课程介绍 / 课程表 / 老师介绍 */}
        <UnifiedTabBar
          tabs={[
            { id: 'intro', label: '课程介绍' },
            { id: 'syllabus', label: '课程表' },
            { id: 'teachers', label: '老师介绍' },
          ]}
          activeId={activeTab}
          onChange={setActiveTab}
          className="sticky top-0 z-20 bg-white border-b border-[#F1F3F6] flex justify-around"
        />

        {/* Tab 1: 课程介绍（全幅图片模型海报无缝衔接课程大纲卡片） */}
        {activeTab === 'intro' && (
          <div className="bg-[#EEF9FF]">
            <div className="relative w-full">
              <img
                src={detailCourseIntroPoster}
                alt={course.title}
                className="w-full h-auto block select-none"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-[#EEF9FF] to-transparent"
              />
            </div>

            {/* Course Value Cards seamlessly grounded on #EEF9FF */}
            <div className="px-4 pt-1 pb-5 space-y-3 bg-[#EEF9FF]">
              <div className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(30,90,220,0.06)]">
                <h3 className="text-[15px] font-bold text-[#1E222B] mb-2.5">课程核心亮点</h3>
                <div className="space-y-2">
                  {course.syllabus.map((line, i) => (
                    <div
                      key={line}
                      className="flex items-start gap-2.5 text-[13px] text-[#454D5B]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#EEF4FF] text-[#2E74FF] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 课程表 */}
        {activeTab === 'syllabus' && (
          <div className="p-4 space-y-2.5 bg-[#F7F8FA] min-h-[340px]">
            {course.syllabus.map((line, idx) => (
              <div
                key={line}
                onClick={() => setPreviewLesson(line)}
                className="bg-white rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-[0_1px_6px_rgba(15,23,42,0.03)] cursor-pointer active:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#1E222B] leading-snug">
                    第 {idx + 1} 讲 · {line}
                  </div>
                  <div className="mt-1 text-[11.5px] text-[#8E95A2]">
                    {course.dateRange.split('-')[0]} 19:00-21:00 · 主讲：{course.teachers[idx % course.teachers.length]}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF4FF] text-[#2E74FF] text-[11.5px] font-medium">
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isEnrolled ? '观看' : '试听'}</span>
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: 老师介绍 */}
        {activeTab === 'teachers' && (
          <div className="p-4 space-y-3 bg-[#F7F8FA] min-h-[340px]">
            {course.teachers.map((teacherName, idx) => (
              <div
                key={teacherName}
                className="bg-white rounded-2xl p-4 flex items-start gap-3.5 shadow-[0_1px_8px_rgba(15,23,42,0.03)]"
              >
                <img
                  src={teacherAvatars[idx] || teacherAvatars[0]}
                  alt={teacherName}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover object-top border border-slate-100 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[15.5px] font-bold text-[#1E222B]">{teacherName}</span>
                    <span className="px-2 py-0.5 rounded bg-[#EEF4FF] text-[#2E74FF] text-[10.5px] font-medium">
                      粉笔教研名师
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-[#667085] leading-relaxed">
                    深耕{course.category}一线教研与授课多年，擅长拆解高频命题规律与高分作答框架，累计授课时长超 3000 小时，深受学员好评。
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Customer Service Headset Circle */}
      <button
        type="button"
        onClick={() => showNotice('正在为您接通课程顾问老师...')}
        aria-label="课程咨询"
        className="absolute right-4 bottom-[86px] z-20 w-10 h-10 rounded-full bg-white shadow-[0_4px_14px_rgba(15,23,42,0.16)] border border-slate-100 flex items-center justify-center text-[#1E222B] cursor-pointer"
      >
        <Headphones className="w-5 h-5" />
      </button>

      {/* Fixed Bottom Purchase Bar (1:1 matching 23_课程详情页.png) */}
      <div className="shrink-0 bg-white border-t border-[#F1F3F5] px-4 pt-2.5 pb-5 flex items-center justify-between gap-3">
        <div className="text-[#FF6B22] font-bold tabular-nums leading-none">
          <span className="text-[13px] mr-0.5">¥</span>
          <span className="text-[22px]">{numericPrice}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <div className="text-[11.5px] text-[#8E95A2] tabular-nums">{course.buyersText}</div>
            <div className="mt-0.5 text-[11px] text-[#8E95A2]">
              距停售<span className="text-[#1E222B] font-medium">6天</span>
            </div>
          </div>

          {isEnrolled ? (
            <button
              type="button"
              onClick={() => setPreviewLesson(course.title)}
              className="w-[126px] h-[42px] rounded-full bg-[#2E74FF] text-white text-[15px] font-semibold shadow-[0_4px_12px_rgba(46,116,255,0.28)] cursor-pointer active:scale-[0.98] transition-transform"
            >
              立即听课
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className="w-[126px] h-[42px] rounded-full bg-gradient-to-r from-[#FF8133] to-[#FF6319] text-white text-[15px] font-semibold shadow-[0_4px_12px_rgba(255,107,34,0.3)] cursor-pointer active:scale-[0.98] transition-transform"
            >
              购买
            </button>
          )}
        </div>
      </div>

      {/* Checkout Order Page */}
      {showCheckout && (
        <OrderCheckoutOverlay
          order={{
            title: course.title,
            priceLabel: course.priceLabel,
            subtitle: course.subtitle,
          }}
          onClose={() => setShowCheckout(false)}
          onPaid={() => {
            onEnrollSuccess(course.id);
            setShowCheckout(false);
            showNotice('购课成功！已自动加入「我的课程」');
          }}
        />
      )}

      {/* Video Trial/Lesson Player */}
      {previewLesson && (
        <VideoPlayerOverlay
          title={previewLesson}
          teacher={`${course.teachers[0] || '名师'}老师`}
          onClose={() => setPreviewLesson(null)}
        />
      )}

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px] font-medium shadow-lg">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};
