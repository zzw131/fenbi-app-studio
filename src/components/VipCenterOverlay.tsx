import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  ShieldCheck,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { FenbiMascotAvatar, StatusBar } from './FenbiIcons';
import svipModalHeroArt from '../assets/images/svip_modal_hero_art_1796111308332.jpg';
import svipBronzeCardBg from '../assets/images/svip_bronze_card_bg_1796111312548.jpg';
import memberActivityBannerArt from '../assets/images/member_activity_banner_art_1796111316434.jpg';

// Record whether the first-entry SVIP welcome modal has already popped up in this session
let hasShownSvipLaunchModal = false;

interface MemberPlan {
  id: string;
  badge: string;
  title: string;
  price: number;
  original?: string;
  footer?: string;
  validity: string;
}

const EXAM_TABS = ['职测', '公基', '综应（不含D、E类）', '综应D'] as const;
type ExamTab = (typeof EXAM_TABS)[number];

const EXAM_CATEGORIES = ['事业单位', '公务员', '教师招聘', '医疗卫生'] as const;

const VIP_SUB_TABS = ['职测+综应双会员', '职测+综应D类', '职测+公基双会员'] as const;
const SVIP_SUB_TABS = ['职测+综应双svip会员', '职测+综应D类双svip', '职测SVIP'] as const;

const VIP_PLANS_BY_SUB: Record<number, MemberPlan[]> = {
  0: [
    {
      id: 'vip-27-early',
      badge: '有效期至 2027.03.28',
      title: '27上联考抢先备',
      price: 99,
      footer: '联考备考，早买更划算',
      validity: '有效期至 2027.03.28',
    },
    {
      id: 'vip-6m',
      badge: '',
      title: '6个月',
      price: 149,
      original: '¥199',
      validity: '开通后 180 天内有效',
    },
    {
      id: 'vip-3m',
      badge: '',
      title: '3个月',
      price: 88,
      original: '¥119',
      validity: '开通后 90 天内有效',
    },
    {
      id: 'vip-1m',
      badge: '',
      title: '1个月',
      price: 38,
      original: '¥49',
      validity: '开通后 30 天内有效',
    },
  ],
  1: [
    {
      id: 'vipd-27-early',
      badge: '有效期至 2027.03.28',
      title: '27上联考D类专享',
      price: 109,
      footer: '联考备考，早买更划算',
      validity: '有效期至 2027.03.28',
    },
    {
      id: 'vipd-6m',
      badge: '',
      title: '6个月',
      price: 159,
      original: '¥209',
      validity: '开通后 180 天内有效',
    },
    {
      id: 'vipd-3m',
      badge: '',
      title: '3个月',
      price: 96,
      original: '¥129',
      validity: '开通后 90 天内有效',
    },
  ],
  2: [
    {
      id: 'vipg-27-early',
      badge: '有效期至 2027.03.28',
      title: '职测+公基双享卡',
      price: 105,
      footer: '双科畅刷，早买更划算',
      validity: '有效期至 2027.03.28',
    },
    {
      id: 'vipg-6m',
      badge: '',
      title: '6个月',
      price: 155,
      original: '¥199',
      validity: '开通后 180 天内有效',
    },
    {
      id: 'vipg-3m',
      badge: '',
      title: '3个月',
      price: 92,
      original: '¥119',
      validity: '开通后 90 天内有效',
    },
  ],
};

const SVIP_PLANS_BY_SUB: Record<number, MemberPlan[]> = {
  0: [
    {
      id: 'svip-27-early',
      badge: '有效期至 2027.03.28',
      title: '27上联考抢先备',
      price: 128,
      footer: '联考备考，早买更划算',
      validity: '有效期至 2027.03.28',
    },
    {
      id: 'svip-6m',
      badge: '',
      title: '6个月',
      price: 199,
      original: '¥299',
      validity: '开通后 180 天内有效',
    },
    {
      id: 'svip-3m',
      badge: '',
      title: '3个月',
      price: 116,
      original: '¥264',
      validity: '开通后 90 天内有效',
    },
    {
      id: 'svip-1m',
      badge: '',
      title: '1个月',
      price: 58,
      original: '¥98',
      validity: '开通后 30 天内有效',
    },
  ],
  1: [
    {
      id: 'svipd-27-early',
      badge: '有效期至 2027.03.28',
      title: '27上联考D类SVIP',
      price: 138,
      footer: '含AI专属督学规划',
      validity: '有效期至 2027.03.28',
    },
    {
      id: 'svipd-6m',
      badge: '',
      title: '6个月',
      price: 209,
      original: '¥309',
      validity: '开通后 180 天内有效',
    },
    {
      id: 'svipd-3m',
      badge: '',
      title: '3个月',
      price: 126,
      original: '¥274',
      validity: '开通后 90 天内有效',
    },
  ],
  2: [
    {
      id: 'svipz-27-early',
      badge: '有效期至 2027.03.28',
      title: '职测单科SVIP',
      price: 98,
      footer: 'AI名师全程答疑',
      validity: '有效期至 2027.03.28',
    },
    {
      id: 'svipz-6m',
      badge: '',
      title: '6个月',
      price: 158,
      original: '¥228',
      validity: '开通后 180 天内有效',
    },
    {
      id: 'svipz-3m',
      badge: '',
      title: '3个月',
      price: 89,
      original: '¥158',
      validity: '开通后 90 天内有效',
    },
  ],
};

// Generated image-model icons (saved in /public/assets/member-icons/)
const MODAL_SVIP_ICONS = [
  { label: '知识答疑', src: '/assets/member-icons/svip_ai_3.jpg' },
  { label: '制定计划', src: '/assets/member-icons/svip_ai_2.jpg' },
  { label: '智能督学', src: '/assets/member-icons/svip_ai_1.jpg' },
  { label: '考情咨询', src: '/assets/member-icons/svip_ai_4.jpg' },
  { label: '温暖陪伴', src: '/assets/member-icons/svip_ai_5.jpg' },
];

const SVIP_AI_BENEFITS = [
  { label: '智能督学', desc: 'AI每日追踪学习进度，按时提醒打卡复习', src: '/assets/member-icons/svip_ai_1.jpg' },
  { label: '学习规划', desc: '结合目标岗位与基础测评，定制阶段备考计划', src: '/assets/member-icons/svip_ai_2.jpg' },
  { label: '题目答疑', desc: '7×24小时AI老师拆解错题思路与高频陷阱', src: '/assets/member-icons/svip_ai_3.jpg' },
  { label: '考情咨询', desc: '实时查询各地事业单位招录公告与进面分数线', src: '/assets/member-icons/svip_ai_4.jpg' },
  { label: '贴心陪伴', desc: '备考减压鼓励与专属成长周报温暖相伴', src: '/assets/member-icons/svip_ai_5.jpg' },
];

const VIP_BENEFITS = [
  { label: '视频解析', desc: '海量真题名师高清视频逐题精讲', src: '/assets/member-icons/vip_benefit_1.jpg' },
  { label: '试卷分析', desc: '智能诊断各模块得分率与薄弱知识点', src: '/assets/member-icons/vip_benefit_2.jpg' },
  { label: '时政打卡', desc: '每日精选高频时政热点与配套冲刺题', src: '/assets/member-icons/vip_benefit_3.jpg' },
  { label: '专属模考报告', desc: '万人口径模考排名趋势与提分建议', src: '/assets/member-icons/vip_benefit_4.jpg' },
  { label: '会员周报', desc: '每周生成专属学习数据与预测分变化', src: '/assets/member-icons/vip_benefit_5.jpg' },
  { label: '每日演练', desc: '每日定向刷题巩固高频易错题型', src: '/assets/member-icons/vip_benefit_6.jpg' },
];

const SVIP_INCLUDED_VIP_BENEFITS = [
  { label: '视频解析', desc: '全站真题与模拟题高清名师视频解析', src: '/assets/member-icons/vip_benefit_1.jpg' },
  { label: '经典课程', desc: '涵盖行测/职测/综应核心方法精讲课', src: '/assets/member-icons/vip_benefit_3.jpg' },
  { label: '购课优惠', desc: '报名系统班/冲刺班享SVIP专属立减券', src: '/assets/member-icons/vip_benefit_4.jpg' },
  { label: '试卷分析', desc: '逐题精准定位错因并推荐同类强化题', src: '/assets/member-icons/vip_benefit_2.jpg' },
  { label: '会员周报', desc: '每周深度复盘学习轨迹与进步曲线', src: '/assets/member-icons/vip_benefit_5.jpg' },
  { label: '每日演练', desc: 'AI智能匹配弱项模块的每日精选演练', src: '/assets/member-icons/vip_benefit_6.jpg' },
];

/**
 * Dedicated Member Checkout / Payment Page (图4：开通的支付页面)
 */
const MemberCheckoutOverlay: React.FC<{
  tier: 'vip' | 'svip';
  examCategory: string;
  examTab: string;
  bundleName: string;
  plan: MemberPlan;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ tier, examCategory, examTab, bundleName, plan, onClose, onSuccess }) => {
  const [payMethod, setPayMethod] = useState<'wechat' | 'alipay' | 'apple'>('wechat');
  const [useCoupon, setUseCoupon] = useState(true);
  const [agreed, setAgreed] = useState(true);
  const [paying, setPaying] = useState(false);

  const isSvip = tier === 'svip';
  const couponDiscount = useCoupon ? (isSvip ? 10 : 5) : 0;
  const finalPrice = Math.max(1, plan.price - couponDiscount);

  const handlePay = () => {
    if (!agreed || paying) return;
    setPaying(true);
    window.setTimeout(() => {
      setPaying(false);
      onSuccess();
    }, 700);
  };

  return (
    <div className="absolute inset-0 z-[95] bg-[#F5F6FA] flex flex-col animate-slide-up overflow-hidden">
      <div className="bg-white shrink-0 border-b border-[#EEF0F4]">
        <StatusBar time="15:44" />
        <div className="h-[46px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center text-[#1F242D] cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2} />
          </button>
          <span className="text-[16.5px] font-extrabold text-[#1A1E26]">确认开通订单</span>
          <span className="w-9" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pt-3.5 pb-6 space-y-3">
        {/* Account & Member Card Preview */}
        <div
          className={`relative rounded-[18px] p-4 overflow-hidden shadow-[0_8px_24px_rgba(24,20,16,0.12)] ${
            isSvip
              ? 'text-white'
              : 'bg-gradient-to-br from-[#23252C] via-[#32343D] to-[#463632] text-white'
          }`}
        >
          {isSvip && (
            <img
              src={svipBronzeCardBg}
              alt=""
              className="absolute inset-0 w-full h-full object-cover scale-[1.16] pointer-events-none"
            />
          )}
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-black italic tracking-wide ${
                    isSvip
                      ? 'bg-gradient-to-r from-[#FFE7BE] to-[#EBC080] text-[#3F230B]'
                      : 'bg-gradient-to-r from-[#FF6E4B] to-[#EC452B] text-white'
                  }`}
                >
                  {isSvip ? '粉笔 SVIP' : '粉笔 VIP'}
                </span>
                <span className="text-[12px] text-white/75 font-medium">
                  {examCategory} · {examTab}
                </span>
              </div>
              <span className="text-[11px] text-[#F9DFB8] font-semibold">即时生效</span>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[16px] font-extrabold text-white truncate">
                  {bundleName} · {plan.title}
                </div>
                <div className="mt-1 text-[12px] text-white/70">{plan.validity}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[24px] font-black tabular-nums leading-none text-[#FFE6BC]">
                  <span className="text-[13px] font-bold mr-0.5">¥</span>
                  {plan.price}
                </div>
                {plan.original && (
                  <div className="text-[11px] text-white/50 line-through tabular-nums mt-0.5">
                    {plan.original}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11.5px] text-white/80">
              <span>开通账号：幸福大湖鱼 0331</span>
              <span>{isSvip ? '含5大AI功能 + 13项VIP权益' : '含全部VIP核心刷题权益'}</span>
            </div>
          </div>
        </div>

        {/* Discount & Deduction Details */}
        <div className="bg-white rounded-[16px] px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex items-center justify-between text-[13.5px]">
            <span className="text-[#5C6472] font-medium">商品原价</span>
            <span className="font-bold text-[#1D2129] tabular-nums">¥{plan.price}.00</span>
          </div>

          <button
            type="button"
            onClick={() => setUseCoupon((v) => !v)}
            className="w-full flex items-center justify-between text-[13.5px] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-[#5C6472] font-medium">会员专享券</span>
              <span className="px-1.5 py-0.5 rounded bg-[#FFF1EC] text-[#EB4D32] text-[10.5px] font-bold">
                限时立减 ¥{isSvip ? 10 : 5}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`font-extrabold tabular-nums ${
                  useCoupon ? 'text-[#EB4D32]' : 'text-[#9AA1AE]'
                }`}
              >
                {useCoupon ? `-¥${couponDiscount}.00` : '不使用'}
              </span>
              <span
                className={`w-[18px] h-[18px] rounded-full flex items-center justify-center transition-colors ${
                  useCoupon ? 'bg-[#EB4D32] text-white' : 'border border-[#CDD3DF]'
                }`}
              >
                {useCoupon && <Check className="w-3 h-3" strokeWidth={3} />}
              </span>
            </div>
          </button>

          {isSvip && (
            <div className="flex items-center justify-between text-[12.5px] pt-2 border-t border-[#F2F4F8]">
              <span className="text-[#7C5A34] font-medium">VIP 权益自动顺延</span>
              <span className="text-[#8E95A2]">SVIP到期后继续生效</span>
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-[16px] px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="text-[14px] font-extrabold text-[#1A1E26] mb-3">选择支付方式</div>
          <div className="space-y-3">
            {[
              {
                id: 'wechat' as const,
                name: '微信支付',
                tag: '推荐',
                bg: 'bg-[#07C160]',
                glyph: '微',
                desc: '亿万用户选择，极速安全到账',
              },
              {
                id: 'alipay' as const,
                name: '支付宝支付',
                tag: '',
                bg: 'bg-[#1677FF]',
                glyph: '支',
                desc: '支持花呗及余额宝快捷付款',
              },
              {
                id: 'apple' as const,
                name: 'Apple Pay',
                tag: '',
                bg: 'bg-[#1D2129]',
                glyph: 'Pay',
                desc: '面容 ID 一键确认支付',
              },
            ].map((item) => {
              const active = payMethod === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPayMethod(item.id)}
                  className="w-full flex items-center justify-between py-1 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-[10px] ${item.bg} text-white font-black text-[13px] flex items-center justify-center shrink-0`}
                    >
                      {item.glyph}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-bold text-[#1D2129]">{item.name}</span>
                        {item.tag && (
                          <span className="px-1.5 py-[1px] rounded bg-[#E9F9F0] text-[#07A552] text-[10px] font-bold">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#8E95A2] mt-0.5">{item.desc}</div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                      active
                        ? isSvip
                          ? 'bg-[#A67134] text-white'
                          : 'bg-[#EC4B31] text-white'
                        : 'border-[1.5px] border-[#CFD5E0]'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Security Assurance */}
        <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-[#8E95A2] pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#18A567]" />
          <span>粉笔官方支付加密保障 · 虚拟会员服务开通后即时生效</span>
        </div>
      </div>

      {/* Bottom Sticky Pay Bar */}
      <div className="bg-white border-t border-[#ECEFF4] px-4 pt-2.5 pb-6 shrink-0">
        <button
          type="button"
          onClick={() => setAgreed((v) => !v)}
          className="mb-2.5 flex items-center gap-1.5 text-[11px] text-[#7D8594] cursor-pointer"
        >
          <span
            className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
              agreed ? 'bg-[#1F242D] text-white' : 'border border-[#C2C8D4]'
            }`}
          >
            {agreed && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
          </span>
          <span>已阅读并同意《粉笔会员服务协议》与《虚拟商品购买须知》</span>
        </button>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-[12px] text-[#5C6472] font-semibold">实付</span>
              <span
                className={`text-[24px] font-black tabular-nums leading-none ${
                  isSvip ? 'text-[#7F4A17]' : 'text-[#EB492E]'
                }`}
              >
                <span className="text-[13px] font-bold mr-0.5">¥</span>
                {finalPrice}.00
              </span>
            </div>
            {couponDiscount > 0 && (
              <div className="text-[11px] text-[#EB4D32] font-semibold mt-0.5">
                已立减 ¥{couponDiscount}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!agreed || paying}
            onClick={handlePay}
            className={`h-[46px] px-8 rounded-full text-[15.5px] font-extrabold tracking-wide flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50 ${
              isSvip
                ? 'btn-sweep-shine bg-gradient-to-r from-[#FCE0B3] via-[#F7CE90] to-[#F0BD72] text-[#3B210B] shadow-[0_6px_16px_rgba(235,179,95,0.35)]'
                : 'bg-gradient-to-r from-[#F66647] to-[#E64228] text-white shadow-[0_6px_16px_rgba(230,66,40,0.3)]'
            }`}
          >
            {paying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>支付中...</span>
              </>
            ) : (
              <span>立即支付 ¥{finalPrice}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * 1:1 还原会员中心全屏页（含首次进入SVIP弹窗、VIP/SVIP双色系、图片模型生成的全部图标与专题Banner、支付开通页）
 */
export const VipCenterOverlay: React.FC<{
  onClose: () => void;
  onJumpWeeklyReport?: () => void;
}> = ({ onClose, onJumpWeeklyReport }) => {
  const [showSvipModal, setShowSvipModal] = useState<boolean>(() => {
    if (!hasShownSvipLaunchModal) {
      hasShownSvipLaunchModal = true;
      return true;
    }
    return false;
  });
  const [tier, setTier] = useState<'vip' | 'svip'>('vip');
  const [examTab, setExamTab] = useState<ExamTab>('职测');
  const [examCategory, setExamCategory] = useState<(typeof EXAM_CATEGORIES)[number]>('事业单位');
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [bundleTab, setBundleTab] = useState(0);
  const [selectedPlanIdx, setSelectedPlanIdx] = useState(0);
  const [benefitsExpanded, setBenefitsExpanded] = useState(true);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);
  const [activatedTier, setActivatedTier] = useState<'vip' | 'svip' | null>(null);
  const [claimedTrial, setClaimedTrial] = useState(false);
  const [docSheet, setDocSheet] = useState<'agreement' | 'faq' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const isSvip = tier === 'svip';
  const subTabs = isSvip ? SVIP_SUB_TABS : VIP_SUB_TABS;
  const planMap = isSvip ? SVIP_PLANS_BY_SUB : VIP_PLANS_BY_SUB;
  const plans = planMap[bundleTab] || planMap[0];
  const activePlan = plans[selectedPlanIdx] || plans[0];

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1900);
  };

  const switchTier = (next: 'vip' | 'svip') => {
    setTier(next);
    setBundleTab(0);
    setSelectedPlanIdx(0);
  };

  return (
    <div className="absolute inset-0 z-[82] bg-[#F5F6FA] flex flex-col animate-slide-up overflow-hidden">
      {/* ==================== TOP DUAL-THEME HEADER ==================== */}
      <div
        className={`relative shrink-0 text-white overflow-hidden transition-colors duration-300 ${
          isSvip
            ? 'bg-gradient-to-b from-[#2E2118] via-[#4A382A] to-[#634E3C]'
            : 'bg-gradient-to-b from-[#1E1F23] via-[#2B2D32] to-[#3E4047]'
        }`}
      >
        {/* Textured brushed metallic sheen for SVIP + subtle halftone glow for both themes */}
        {isSvip && (
          <img
            src={svipBronzeCardBg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-soft-light scale-110 pointer-events-none"
          />
        )}
        <div
          className="absolute -top-6 -left-6 w-[180px] h-[140px] pointer-events-none opacity-25"
          style={{
            backgroundImage: isSvip
              ? 'radial-gradient(rgba(255, 224, 178, 0.75) 1.5px, transparent 1.5px)'
              : 'radial-gradient(rgba(255, 255, 255, 0.45) 1.5px, transparent 1.5px)',
            backgroundSize: '9px 9px',
            maskImage: 'radial-gradient(circle at 25% 25%, black 15%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(circle at 25% 25%, black 15%, transparent 72%)',
          }}
        />
        <div
          className={`absolute top-6 right-0 w-[180px] h-[120px] rounded-full blur-3xl pointer-events-none ${
            isSvip ? 'bg-[#E8B87D]/20' : 'bg-white/8'
          }`}
        />

        <div className="relative z-10">
          <StatusBar time={isSvip ? '15:44' : '15:43'} dark />

          {/* Top Exam Tabs Row + Right Category Dropdown */}
          <div className="h-[44px] px-2.5 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="返回"
              className="w-8 h-8 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2} />
            </button>

            <div className="flex-1 flex items-center gap-4 text-[14.5px] overflow-x-auto no-scrollbar pr-1">
              {EXAM_TABS.map((tab) => {
                const active = examTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setExamTab(tab)}
                    className={`relative py-1 whitespace-nowrap cursor-pointer transition-colors ${
                      active ? 'font-extrabold text-white' : 'font-medium text-white/60'
                    }`}
                  >
                    {tab}
                    {active && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3.5 h-[3px] rounded-full bg-white" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowCatPicker(true)}
              className="inline-flex items-center gap-0.5 pl-2 pr-1 py-1 text-[13px] font-bold text-white shrink-0 cursor-pointer border-l border-white/15"
            >
              <span>{examCategory}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-90" />
            </button>
          </div>

          {/* User Profile Row + Free 3-Day SVIP Pill */}
          <div className="px-4 pt-2 pb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-[44px] h-[44px] rounded-full overflow-hidden border-[1.5px] border-white/55 bg-white shrink-0 shadow-sm">
                <FenbiMascotAvatar className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[16px] font-extrabold text-white tracking-tight truncate">
                    幸福大湖鱼 0331
                  </span>
                  {activatedTier && (
                    <span
                      className={`px-1.5 py-[1px] rounded text-[10px] font-black italic ${
                        activatedTier === 'svip'
                          ? 'bg-[#FFE4B5] text-[#4A270B]'
                          : 'bg-[#FF6042] text-white'
                      }`}
                    >
                      {activatedTier === 'svip' ? 'SVIP' : 'VIP'}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[12px] font-semibold text-white/68 tabular-nums">
                  {activatedTier
                    ? `已开通 · ${activePlan.validity}`
                    : isSvip
                      ? '1,013,326 人已开通'
                      : '6,498,420 人已开通'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setClaimedTrial(true);
                showNotice('已成功领取 3 天粉笔 SVIP 免费体验权益！');
              }}
              className={`px-3.5 py-[7px] rounded-full text-[12px] font-extrabold tracking-tight shrink-0 cursor-pointer active:scale-95 transition-all ${
                isSvip
                  ? 'bg-gradient-to-r from-[#FCE6BE] to-[#F3C582] text-[#43260D] shadow-[0_4px_12px_rgba(243,197,130,0.3)]'
                  : 'bg-gradient-to-r from-[#FF6547] to-[#EC442C] text-white shadow-[0_4px_12px_rgba(236,68,44,0.35)]'
              }`}
            >
              {claimedTrial ? '已领3天SVIP' : '免费领取3天SVIP'}
            </button>
          </div>

          {/* Dark Frosted SVIP Promo Strip */}
          <div className="px-4 pb-4">
            <button
              type="button"
              onClick={() => {
                if (isSvip) {
                  setShowSvipModal(true);
                } else {
                  switchTier('svip');
                }
              }}
              className="w-full px-3 py-2 rounded-[11px] bg-black/26 border border-white/10 flex items-center justify-between text-[12.5px] cursor-pointer active:opacity-85 transition-opacity"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-1.5 py-[2px] rounded-[5px] bg-gradient-to-r from-[#F9E1C2] to-[#E6BE91] text-[#45270F] font-black text-[11px] leading-none shrink-0">
                  SVIP
                </span>
                <span className="px-1.5 py-[1px] rounded border border-white/15 bg-white/8 text-[11.5px] font-bold text-[#F3DFC8] shrink-0">
                  全新上线
                </span>
                <span className="font-bold text-white/92 truncate">AI老师全程助力备考</span>
              </div>
              <ChevronRight className="w-4 h-4 text-white/65 shrink-0" />
            </button>
          </div>

          {/* Curved Notched Dual Tab Bar: VIP 会员 vs SVIP 会员 */}
          <div
            className={`relative grid grid-cols-2 rounded-t-[20px] overflow-hidden ${
              isSvip ? 'bg-[#4E3E30]' : 'bg-[#36373D]'
            }`}
          >
            {/* Left Tab: VIP 会员 */}
            <button
              type="button"
              onClick={() => switchTier('vip')}
              className={`relative py-3 text-[18px] font-black italic tracking-wide transition-all cursor-pointer ${
                !isSvip
                  ? 'bg-gradient-to-b from-[#FAF0EA] via-[#FDF7F4] to-white text-[#7C2415] rounded-tr-[22px] shadow-[4px_0_12px_rgba(0,0,0,0.08)] z-10'
                  : 'text-[#C6B39F]/70'
              }`}
            >
              {!isSvip && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 w-9 h-9 rotate-45 rounded-sm bg-gradient-to-br from-[#F4D9C8]/55 to-transparent"
                />
              )}
              <span className="relative z-10 font-black [-webkit-text-stroke:0.65px_currentColor]">
                VIP 会员
              </span>
            </button>

            {/* Right Tab: SVIP 会员 */}
            <button
              type="button"
              onClick={() => switchTier('svip')}
              className={`relative py-3 text-[18px] font-black italic tracking-wide transition-all cursor-pointer ${
                isSvip
                  ? 'bg-gradient-to-b from-[#FCF4E6] via-[#FFFBF3] to-white text-[#84511B] rounded-tl-[22px] shadow-[-4px_0_12px_rgba(0,0,0,0.08)] z-10'
                  : 'text-white/50'
              }`}
            >
              {isSvip && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 w-9 h-9 rotate-45 rounded-sm bg-gradient-to-br from-[#F3D8AC]/55 to-transparent"
                />
              )}
              <span className="relative z-10 font-black [-webkit-text-stroke:0.65px_currentColor]">
                SVIP 会员
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== SCROLLABLE BODY ==================== */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-10">
        {/* PRICING CARD WHITE SHEET */}
        <div className="bg-white px-4 pt-3.5 pb-5 rounded-b-[18px] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          {/* Sub-package Tabs */}
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-2.5 text-[13.5px]">
            {subTabs.map((label, idx) => {
              const active = bundleTab === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setBundleTab(idx);
                    setSelectedPlanIdx(0);
                  }}
                  className={`relative pb-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    active ? 'font-extrabold text-[#1C1F26]' : 'font-semibold text-[#6F7685]'
                  }`}
                >
                  {label}
                  {active && (
                    <span
                      className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-[3px] rounded-full ${
                        isSvip ? 'bg-[#5A4230]' : 'bg-[#4A3228]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Horizontal Scroll Pricing Cards (3 visible + 4th peek matching screenshot) */}
          <div className="mt-2.5 -mx-4 px-4 flex gap-2.5 overflow-x-auto no-scrollbar pt-2.5 pb-1">
            {plans.map((plan, idx) => {
              const active = selectedPlanIdx === idx;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanIdx(idx)}
                  className={`relative shrink-0 w-[116px] h-[134px] rounded-[14px] border-[1.5px] text-center flex flex-col transition-all cursor-pointer ${
                    active
                      ? isSvip
                        ? 'border-[#C99B63] bg-gradient-to-b from-[#FDF5E7] to-[#FFFDF8] shadow-[0_6px_16px_rgba(195,147,85,0.16)]'
                        : 'border-[#EE5F40] bg-gradient-to-b from-[#FFF3ED] to-[#FFF9F6] shadow-[0_6px_16px_rgba(238,95,64,0.14)]'
                      : 'border-[#EAECEF] bg-white'
                  }`}
                >
                  {/* Top floating expiry pill centered on card */}
                  {plan.badge && (
                    <span
                      className={`absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-[3px] rounded-full text-[9.5px] font-bold whitespace-nowrap shadow-sm ${
                        isSvip
                          ? 'bg-gradient-to-r from-[#5D3E24] to-[#744F2E] text-[#FFE8C9]'
                          : 'bg-gradient-to-r from-[#EE5839] to-[#E3462C] text-white'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  )}

                  {/* First row (title) & second row (price) vertically centered inside card */}
                  <div
                    className={`flex-1 flex flex-col items-center justify-center px-1.5 ${
                      plan.badge ? 'pt-2.5' : ''
                    }`}
                  >
                    <div
                      className={`text-[13.5px] font-bold leading-snug ${
                        active
                          ? isSvip
                            ? 'text-[#4B2C11]'
                            : 'text-[#552216]'
                          : 'text-[#1F242D]'
                      }`}
                    >
                      {plan.title}
                    </div>
                    <div
                      className={`mt-2 font-black tabular-nums leading-none tracking-tight ${
                        active
                          ? isSvip
                            ? 'text-[#6A3D13]'
                            : 'text-[#6D2214]'
                          : 'text-[#1A1E26]'
                      }`}
                    >
                      <span className="text-[14px] font-extrabold mr-[1px]">¥</span>
                      <span className="text-[29px]">{plan.price}</span>
                    </div>
                    {plan.original && (
                      <div className="mt-1.5 text-[12px] font-semibold text-[#A0A7B4] line-through tabular-nums">
                        {plan.original}
                      </div>
                    )}
                  </div>

                  {plan.footer && (
                    <div
                      className={`shrink-0 py-1.5 px-1 rounded-b-[12px] text-white text-[10px] font-bold truncate ${
                        isSvip
                          ? 'bg-gradient-to-r from-[#EC6845] to-[#E25234]'
                          : 'bg-gradient-to-r from-[#EE5B3B] to-[#E14529]'
                      }`}
                    >
                      {plan.footer}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* SVIP Notice Text (Matches screenshot 5) */}
          {isSvip && (
            <p className="mt-3 text-[11.5px] leading-[1.55] text-[#98A0AE] font-medium">
              购买后优先使用SVIP权益，未使用的VIP天数将在SVIP权益到期后继续生效。
            </p>
          )}

          {/* Primary CTA Button */}
          <button
            type="button"
            onClick={() => setShowCheckout(true)}
            className={`mt-4 w-full h-[48px] rounded-full text-[16.5px] font-extrabold tracking-wide cursor-pointer active:scale-[0.985] transition-transform ${
              isSvip
                ? 'btn-sweep-shine bg-gradient-to-r from-[#FCE0B3] via-[#F7CE90] to-[#F0BD72] text-[#3B210B] shadow-[0_8px_18px_rgba(235,179,95,0.34)]'
                : 'bg-gradient-to-r from-[#F46446] to-[#E7442A] text-white shadow-[0_8px_18px_rgba(231,68,42,0.28)]'
            }`}
          >
            确认协议并开通
          </button>

          {/* Agreement Links */}
          <p className="mt-3 text-center text-[11.5px] text-[#949CA9] font-medium">
            开通前请确认{' '}
            <button
              type="button"
              onClick={() => setDocSheet('agreement')}
              className="text-[#4B4440] font-semibold cursor-pointer"
            >
              《粉笔会员服务协议》
            </button>{' '}
            及{' '}
            <button
              type="button"
              onClick={() => setDocSheet('faq')}
              className="text-[#4B4440] font-semibold cursor-pointer"
            >
              《常见问题》
            </button>
          </p>
        </div>

        {/* ==================== BENEFITS CARD (100% IMAGE-MODEL ICONS) ==================== */}
        <div className="mt-3 bg-white mx-0 px-4 py-4 rounded-[18px] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <h3 className="text-[16.5px] font-black text-[#1A1D24] tracking-tight">
              {isSvip ? '粉笔 SVIP 权益' : '粉笔 VIP 权益'}
            </h3>
            <button
              type="button"
              onClick={() => setBenefitsExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#7A818E] cursor-pointer"
            >
              <span>{benefitsExpanded ? '收起' : '展开'}</span>
              <span className="w-[18px] h-[18px] rounded-full border border-[#C6CCD6] flex items-center justify-center">
                {benefitsExpanded ? (
                  <ChevronUp className="w-3 h-3 text-[#6E7582]" strokeWidth={2.2} />
                ) : (
                  <ChevronDown className="w-3 h-3 text-[#6E7582]" strokeWidth={2.2} />
                )}
              </span>
            </button>
          </div>

          {benefitsExpanded && (
            <>
              {isSvip ? (
                <div className="mt-3.5 space-y-5">
                  {/* SVIP Exclusive 5 AI Features */}
                  <div>
                    <div className="text-[12.5px] font-bold text-[#7C8391] mb-3">
                      5大AI功能 (SVIP独享)
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {SVIP_AI_BENEFITS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => showNotice(`${item.label}：${item.desc}`)}
                          className="flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
                        >
                          <div className="w-[44px] h-[44px] rounded-full overflow-hidden shadow-[0_3px_10px_rgba(74,48,25,0.18)]">
                            <img
                              src={item.src}
                              alt={item.label}
                              className="w-full h-full object-cover scale-[1.04]"
                            />
                          </div>
                          <span className="mt-2 text-[11.5px] font-semibold text-[#2E333E] whitespace-nowrap">
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Included 13 VIP Benefits */}
                  <div>
                    <div className="text-[12.5px] font-bold text-[#7C8391] mb-3">
                      囊括13项VIP权益
                    </div>
                    <div className="-mx-4 px-4 flex items-start gap-4 overflow-x-auto no-scrollbar pb-1">
                      {SVIP_INCLUDED_VIP_BENEFITS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            if (item.label === '会员周报' && onJumpWeeklyReport) {
                              onJumpWeeklyReport();
                            } else {
                              showNotice(`${item.label}：${item.desc}`);
                            }
                          }}
                          className="flex flex-col items-center text-center shrink-0 w-[56px] cursor-pointer active:scale-95 transition-transform"
                        >
                          <div className="w-[44px] h-[44px] rounded-full overflow-hidden shadow-[0_3px_10px_rgba(32,34,28,0.16)]">
                            <img
                              src={item.src}
                              alt={item.label}
                              className="w-full h-full object-cover scale-[1.04]"
                            />
                          </div>
                          <span className="mt-2 text-[11.5px] font-semibold text-[#2E333E] whitespace-nowrap">
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* VIP 6 Image-Generated Circular Icons */
                <div className="mt-4 -mx-4 px-4 flex items-start gap-4 overflow-x-auto no-scrollbar pb-1">
                  {VIP_BENEFITS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (item.label === '会员周报' && onJumpWeeklyReport) {
                          onJumpWeeklyReport();
                        } else {
                          showNotice(`${item.label}：${item.desc}`);
                        }
                      }}
                      className="flex flex-col items-center text-center shrink-0 w-[60px] cursor-pointer active:scale-95 transition-transform"
                    >
                      <div className="w-[46px] h-[46px] rounded-full overflow-hidden shadow-[0_3px_10px_rgba(32,34,28,0.16)]">
                        <img
                          src={item.src}
                          alt={item.label}
                          className="w-full h-full object-cover scale-[1.04]"
                        />
                      </div>
                      <span className="mt-2 text-[11.5px] font-semibold text-[#2E333E] whitespace-nowrap">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* ==================== 会员活动专题 (HIGH-CRAFT ILLUSTRATED BANNER) ==================== */}
        <div className="mt-3 bg-white px-4 py-4 rounded-[18px] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <h3 className="text-[16.5px] font-black text-[#1A1D24] tracking-tight">会员活动专题</h3>

          <div className="mt-3 relative">
            <button
              type="button"
              onClick={() => {
                if (bannerIdx === 0) {
                  showNotice('2027 国省考备考潜力报告已为你开启，免费体验选岗与预测分');
                } else {
                  switchTier('svip');
                  showNotice('已切换至 SVIP 会员专享通道');
                }
              }}
              className="relative w-full h-[126px] rounded-[16px] overflow-hidden text-left shadow-[0_8px_20px_rgba(45,130,225,0.14)] cursor-pointer active:scale-[0.99] transition-transform block"
            >
              {bannerIdx === 0 ? (
                <>
                  <img
                    src={memberActivityBannerArt}
                    alt="2027 国省考备考潜力报告"
                    className="absolute inset-0 w-full h-full object-cover object-right"
                  />
                  {/* Smooth luminous feather on left for crisp headline legibility without hard vertical band */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#D9FCF2]/85 via-[#DCF6FE]/45 to-transparent" />

                  <div className="relative z-10 h-full px-4 py-3 flex flex-col justify-between max-w-[66%]">
                    <div>
                      <span className="inline-block px-2 py-[1.5px] rounded-full bg-gradient-to-r from-[#B8F27C] to-[#7BE39F] text-[#114569] text-[10.5px] font-black tracking-wide shadow-xs">
                        2027 备考季
                      </span>
                      <div className="mt-1 text-[18px] font-black text-[#104A8E] leading-[1.18] tracking-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]">
                        国省考备考潜力报告
                      </div>
                      <div className="mt-0.5 text-[11px] font-bold text-[#225C96]">
                        选岗功能全免费 来看你的预测分
                      </div>
                    </div>

                    <div>
                      <span className="inline-flex items-center gap-1 px-4 py-[4px] rounded-full bg-gradient-to-r from-[#2D86FF] to-[#135CEE] text-white text-[11.5px] font-extrabold shadow-[0_4px_10px_rgba(19,92,238,0.32)]">
                        点击查看
                        <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <img
                    src={svipBronzeCardBg}
                    alt="SVIP 专属权益升级"
                    className="absolute inset-0 w-full h-full object-cover scale-[1.15]"
                  />
                  <div className="relative z-10 h-full px-4 py-3.5 flex flex-col justify-between">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-[2px] rounded-full bg-[#FFE2B4] text-[#45240A] text-[10.5px] font-black">
                        VIP老用户专享
                      </span>
                      <div className="mt-1.5 text-[18px] font-black text-white tracking-tight">
                        VIP可折算差价升级SVIP
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-medium text-[#EFE2D2]/85">
                        立享AI老师智能督学与专属学习规划
                      </div>
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#FFE3B4] to-[#F4C27A] text-[#3F210A] text-[11.5px] font-extrabold">
                        立即了解
                        <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                    </div>
                  </div>
                </>
              )}
            </button>

            {/* Carousel Pagination Dots */}
            <div className="mt-2.5 flex items-center justify-center gap-1.5">
              {[0, 1].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`切换活动 ${idx + 1}`}
                  onClick={() => setBannerIdx(idx)}
                  className={`h-[5px] rounded-full transition-all cursor-pointer ${
                    bannerIdx === idx ? 'w-4 bg-[#2574FF]' : 'w-[5px] bg-[#D6DCE6]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Current Affairs Check-in Preview Card (Matching bottom edge of screenshot 3) */}
        <div className="mt-3 bg-white px-4 py-3.5 rounded-[18px] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <button
            type="button"
            onClick={() => showNotice('时政打卡 26年12期 正在进行中，开通会员可免费解锁全期解析')}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[14.5px] font-black text-[#1A1E26] tracking-tight truncate">
                时政打卡 | 26年12期 26.11.30-26.12.31
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#868E9B]">
                每日5分钟掌握热点考点 · VIP/SVIP免费参与
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#A4ACB9] shrink-0" />
          </button>
        </div>
      </div>

      {/* ==================== FLOATING AI ROBOT FAB (IMAGE-GENERATED) ==================== */}
      <button
        type="button"
        aria-label="了解粉笔SVIP AI老师"
        onClick={() => setShowSvipModal(true)}
        className="absolute right-3.5 bottom-16 z-30 w-[54px] h-[54px] rounded-full overflow-hidden shadow-[0_8px_22px_rgba(24,84,230,0.38)] ring-[2.5px] ring-white cursor-pointer active:scale-90 transition-transform"
      >
        <img
          src="/assets/member-icons/svip_ai_fab.jpg"
          alt="SVIP AI助手"
          className="w-full h-full object-cover scale-[1.06]"
        />
      </button>

      {/* ==================== FIRST-VISIT SVIP LAUNCH POPUP MODAL (1:1 图1) ==================== */}
      {showSvipModal && (
        <div className="absolute inset-0 z-[90] bg-black/68 backdrop-blur-[1.5px] flex items-center justify-center px-6 animate-fade-in">
          <div className="relative w-full max-w-[314px]">
            {/* Floating Close X Button at Top-Right */}
            <button
              type="button"
              aria-label="关闭弹窗"
              onClick={() => setShowSvipModal(false)}
              className="absolute -top-12 right-0 w-9 h-9 rounded-full bg-white/22 border border-white/25 text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              <X className="w-[19px] h-[19px]" strokeWidth={2.4} />
            </button>

            <div className="rounded-[24px] bg-white overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              {/* Warm Champagne Hero Header with 3D AI Robot Holding Golden Diamond */}
              <div className="relative h-[138px] overflow-hidden bg-[#FBE5C3]">
                <img
                  src={svipModalHeroArt}
                  alt="SVIP 全新上线"
                  className="absolute inset-0 w-full h-full object-cover object-[right_35%] scale-[1.03]"
                />
                {/* Soft left champagne haze for crisp editorial typography */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#FCE6C3]/82 via-[#FBE2BC]/28 to-transparent" />
                <div className="relative z-10 px-5 pt-5">
                  <div className="text-[31px] font-black tracking-tight text-[#4A2E1A] leading-none">
                    SVIP
                  </div>
                  <div className="mt-1.5 text-[21px] font-black tracking-tight text-[#4A2E1A] leading-tight">
                    全新上线啦
                  </div>
                </div>
              </div>

              {/* Inner White Sheet */}
              <div className="-mt-4 relative z-10 bg-white rounded-t-[20px] px-4 pt-4 pb-5">
                {/* 5 Generated SVIP AI Icons */}
                <div className="grid grid-cols-5 gap-1">
                  {MODAL_SVIP_ICONS.map((item) => (
                    <div key={item.label} className="flex flex-col items-center text-center">
                      <div className="w-[40px] h-[40px] rounded-full overflow-hidden ring-2 ring-[#FFF4E8] shadow-[0_3px_8px_rgba(88,52,22,0.16)]">
                        <img
                          src={item.src}
                          alt={item.label}
                          className="w-full h-full object-cover scale-[1.04]"
                        />
                      </div>
                      <span className="mt-1.5 text-[10.5px] font-semibold text-[#3C332D] whitespace-nowrap">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Brushed Espresso-Bronze Metallic Card */}
                <div className="mt-4 relative h-[86px] rounded-[14px] overflow-hidden shadow-[0_8px_20px_rgba(45,28,15,0.22)]">
                  <img
                    src={svipBronzeCardBg}
                    alt="粉笔SVIP尊享卡"
                    className="absolute inset-0 w-full h-full object-cover scale-[1.18]"
                  />
                  <div className="relative z-10 h-full px-4 flex flex-col justify-center">
                    <div className="text-[20px] font-black text-white tracking-wide drop-shadow-xs">
                      粉笔SVIP
                    </div>
                    <div className="mt-1 text-[11.5px] font-medium text-[#EFE3D6]/90">
                      涵盖所有VIP权益和SVIP专属AI权益
                    </div>
                  </div>
                </div>

                {/* Upgrade Notice */}
                <div className="mt-4 text-center text-[13px] font-bold text-[#8E5B24]">
                  VIP用户可折算差价升级
                </div>

                {/* Champagne-Gold Sweep-Shine CTA Button (扫光效果) */}
                <button
                  type="button"
                  onClick={() => {
                    setShowSvipModal(false);
                    switchTier('svip');
                  }}
                  className="btn-sweep-shine mt-3.5 w-full h-[46px] rounded-full bg-gradient-to-r from-[#FFE3B3] via-[#FFD08C] to-[#FFC16D] text-[#3B210B] text-[16px] font-black tracking-wide shadow-[0_8px_20px_rgba(245,180,92,0.38)] cursor-pointer active:scale-[0.98] transition-transform"
                >
                  去了解
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== EXAM CATEGORY PICKER SHEET ==================== */}
      {showCatPicker && (
        <div
          className="absolute inset-0 z-[92] bg-black/50 flex items-end"
          onClick={() => setShowCatPicker(false)}
        >
          <div
            className="w-full bg-white rounded-t-[20px] px-4 pt-4 pb-7 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3.5">
              <span className="text-[15.5px] font-extrabold text-[#1A1E26]">切换考试类型</span>
              <button
                type="button"
                onClick={() => setShowCatPicker(false)}
                className="p-1 text-[#8E95A2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {EXAM_CATEGORIES.map((cat) => {
                const active = examCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setExamCategory(cat);
                      setShowCatPicker(false);
                      showNotice(`已切换考试类型：${cat}`);
                    }}
                    className={`py-3 rounded-xl text-[14px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? isSvip
                          ? 'border-[#C99B63] bg-[#FDF5E7] text-[#6A3D13]'
                          : 'border-[#EE5F40] bg-[#FFF3ED] text-[#8B2B17]'
                        : 'border-[#ECEFF4] bg-[#F8F9FB] text-[#3B4250]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== AGREEMENT / FAQ BOTTOM SHEET ==================== */}
      {docSheet && (
        <div
          className="absolute inset-0 z-[92] bg-black/50 flex items-end"
          onClick={() => setDocSheet(null)}
        >
          <div
            className="w-full bg-white rounded-t-[20px] px-5 pt-4 pb-7 max-h-[70%] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF0F4]">
              <span className="text-[15.5px] font-extrabold text-[#1A1E26]">
                {docSheet === 'agreement' ? '粉笔会员服务协议' : '会员开通常见问题'}
              </span>
              <button
                type="button"
                onClick={() => setDocSheet(null)}
                className="p-1 text-[#8E95A2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-3.5 space-y-3 text-[13px] leading-relaxed text-[#4C5462]">
              {docSheet === 'agreement' ? (
                <>
                  <p>1. 粉笔 VIP / SVIP 会员为数字化学习权益服务，支付成功后权益立即绑定至当前账号并生效。</p>
                  <p>2. SVIP 会员包含对应科目全部 VIP 刷题权益以及 5 大专属 AI 智能备考功能（智能督学、学习规划、题目答疑、考情咨询、贴心陪伴）。</p>
                  <p>3. 已开通 VIP 的用户升级或新购 SVIP 时，将优先消耗 SVIP 权益，原有剩余 VIP 天数将在 SVIP 到期后自动继续生效。</p>
                </>
              ) : (
                <>
                  <p className="font-bold text-[#1F242D]">Q：VIP 和 SVIP 有什么区别？</p>
                  <p>SVIP 在涵盖全部 13 项 VIP 权益基础上，新增 5 大 AI 专属助学功能，全程辅助规划与答疑。</p>
                  <p className="font-bold text-[#1F242D]">Q：开通后可以在不同设备使用吗？</p>
                  <p>支持。同一粉笔账号登录手机、平板或网页端均可实时同步会员权益与刷题记录。</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MEMBER PAYMENT CHECKOUT PAGE (图4) ==================== */}
      {showCheckout && (
        <MemberCheckoutOverlay
          tier={tier}
          examCategory={examCategory}
          examTab={examTab}
          bundleName={subTabs[bundleTab] || subTabs[0]}
          plan={activePlan}
          onClose={() => setShowCheckout(false)}
          onSuccess={() => {
            setShowCheckout(false);
            setActivatedTier(tier);
            showNotice(`恭喜！粉笔 ${tier === 'svip' ? 'SVIP' : 'VIP'} 会员已开通生效`);
          }}
        />
      )}

      {/* ==================== TOAST ==================== */}
      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-[100] flex justify-center px-6">
          <div className="px-4 py-2.5 rounded-full bg-slate-900/90 text-white text-[12.5px] font-semibold flex items-center gap-1.5 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
};
