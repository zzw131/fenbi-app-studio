import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Share,
  Clock,
  Star,
  PieChart,
  Check,
  Award,
  BookOpen,
  Settings,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { FenbiMascotAvatar, StatusBar } from './FenbiIcons';
import { COURSES, getCourseTeacherAvatars } from '../data/fenbiData';
import { CourseItem } from '../types/app';
import { CourseDetailOverlay, OrderCheckoutOverlay } from './CourseSubPages';
import { VipCenterOverlay } from './VipCenterOverlay';
import detailMockExamImg from '../assets/images/detail_mock_exam_clean.jpg';
import detailAiBrushImg from '../assets/images/detail_ai_brush_clean.jpg';
import detailPremiumClassImg from '../assets/images/detail_premium_class_poster_1796111950171.jpg';
import detailTeamCampImg from '../assets/images/detail_team_camp_full_1796113147344.jpg';
import detailScholarshipRaceImg from '../assets/images/detail_scholarship_race_clean.jpg';

export { VipCenterOverlay };

/** 粉笔通用 3D 冰蓝记事本空状态插图（1:1 匹配 10/12/13/14/15/17 截图） */
const FenbiEmptyNotebook: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex flex-col items-center justify-center py-20 select-none">
    <div className="w-[104px] h-[104px] rounded-full bg-gradient-to-b from-[#F4F7FC] to-[#EEF3FB] flex items-center justify-center relative">
      <svg viewBox="0 0 88 88" fill="none" className="w-[68px] h-[68px]">
        <defs>
          <linearGradient id="nbBack" x1="22" y1="18" x2="66" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CEDBF0" />
            <stop offset="100%" stopColor="#8EA7CE" />
          </linearGradient>
          <linearGradient id="nbFront" x1="22" y1="20" x2="62" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCE6F5" />
          </linearGradient>
        </defs>
        <rect x="20" y="20" width="46" height="52" rx="7" transform="rotate(6 43 46)" fill="url(#nbBack)" />
        <rect x="22" y="18" width="44" height="48" rx="6" transform="rotate(6 44 42)" fill="url(#nbFront)" />
        <rect x="30" y="34" width="22" height="4.5" rx="2.25" transform="rotate(6 30 34)" fill="#C5D4EB" />
        <rect x="29" y="44" width="14" height="4.5" rx="2.25" transform="rotate(6 29 44)" fill="#D3DFF2" />
        {[29, 38, 47, 56].map((x) => (
          <path
            key={x}
            d={`M${x} 16 C${x} 11, ${x + 5} 11, ${x + 5} 17`}
            stroke="#8CA3C7"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <span className="absolute right-2 top-1/2 text-[#DDE5F2] text-xs">✦</span>
    </div>
    <p className="mt-3 text-[13.5px] text-[#9AA1AE]">{text}</p>
  </div>
);

/**
 * 模考大赛详情页（图片模型视觉设计 + 交互按钮叠加）
 */
export const MockExamOverlay: React.FC<{
  onClose: () => void;
  onStartQuiz: (subjectId: string) => void;
}> = ({ onClose, onStartQuiz }) => {
  const [registered, setRegistered] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  };

  return (
    <div className="absolute inset-0 z-[80] bg-[#FDFDFE] flex flex-col animate-slide-up overflow-hidden">
      {/* Seamless Matching Blue Top Bar (never overlaps poster headline) */}
      <div className="bg-gradient-to-b from-[#0E5CE8] to-[#187FF4] text-white shrink-0">
        <StatusBar time="3:32" dark />
        <div className="h-[42px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2.1} />
          </button>
          <button
            type="button"
            onClick={() => showNotice('完成模考交卷后即可查看个人模考报告')}
            className="px-2.5 py-1 text-[13.5px] font-semibold text-white/95 cursor-pointer"
          >
            模考报告
          </button>
        </div>
      </div>

      {/* Full-bleed Image-Model Visual Design with Precisely Aligned Interactive Buttons */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#FDFDFE]">
        <div className="relative w-full">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-[#187FF4] to-transparent z-10"
          />
          <img
            src={detailMockExamImg}
            alt="粉笔模考大赛"
            className="w-full h-auto block select-none"
          />

          {/* Interactive Registration CTA centered inside verified 51.5%–65.5% white gap */}
          <div className="absolute left-6 right-6 top-[51.8%] h-[13.8%] flex flex-col justify-center items-center">
            <button
              type="button"
              onClick={() => {
                if (!registered) {
                  setRegistered(true);
                  showNotice('模考报名成功！已自动为您添加 0 元解析课');
                } else {
                  onClose();
                  onStartQuiz('politics');
                }
              }}
              className="w-full h-[46px] rounded-full bg-gradient-to-r from-[#FF9638] to-[#FF661A] text-white text-[16px] font-bold shadow-[0_8px_18px_rgba(255,102,26,0.3)] cursor-pointer active:scale-[0.985] transition-transform"
            >
              {registered ? '已报名 · 立即热身刷题' : '立即报名'}
            </button>

            <div className="mt-2.5 w-full flex items-center justify-between px-1 text-[12px] text-[#8E95A2]">
              <span className="tabular-nums">
                已有 <strong className="text-[#FF7324]">{registered ? '11200' : '11199'}</strong> 人报名
              </span>
              <button
                type="button"
                onClick={() => showNotice('开考后 30 分钟内可进入考场，交卷立出全站排名')}
                className="inline-flex items-center gap-0.5 text-[#7A8291] font-medium cursor-pointer"
              >
                <span>查看考试说明</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Analysis Course Buttons centered inside verified 88.9%–100% white gap */}
          <div className="absolute left-6 right-6 top-[89.8%] h-[9.5%] flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => showNotice('已领取模考赛后复盘课至「我的课程」')}
              className="flex-1 h-[40px] rounded-full border border-[#FF8C32] bg-white text-[#FF6B1A] text-[13.5px] font-bold cursor-pointer active:scale-95 transition-transform"
            >
              领取查看
            </button>
            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className="flex-1 h-[40px] rounded-full bg-gradient-to-r from-[#FF9800] to-[#FF6B1A] text-white text-[13.5px] font-bold shadow-[0_6px_14px_rgba(255,120,0,0.28)] cursor-pointer active:scale-95 transition-transform"
            >
              0元立即购买
            </button>
          </div>
        </div>
      </div>

      {showCheckout && (
        <OrderCheckoutOverlay
          order={{ title: '2026全国第十二季模考解析课', priceLabel: '¥0' }}
          onClose={() => setShowCheckout(false)}
          onPaid={() => {
            setShowCheckout(false);
            showNotice('0元模考解析课已领取成功！');
          }}
        />
      )}

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-14 z-40 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px]">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 1:1 还原 03_历年试卷.png — 推荐试卷 / 全部试卷页
 */
export const PastPapersOverlay: React.FC<{
  onClose: () => void;
  onStartQuiz: (subjectId: string) => void;
}> = ({ onClose, onStartQuiz }) => {
  const [tab, setTab] = useState<'recommended' | 'all'>('recommended');
  const [showGuide, setShowGuide] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  };

  const papers =
    tab === 'recommended'
      ? [
          {
            id: 'p1',
            title: '2025年4月19日北京市事业单位统考《公共基本能力测验》笔试试题（网友回忆版）',
            difficulty: '4.8',
          },
          {
            id: 'p2',
            title: '2023年5月13日北京市事业单位统考《公共基本能力测验》笔试试题（网友回忆版）',
            difficulty: '4.6',
          },
        ]
      : [
          {
            id: 'p3',
            title: '2026年国家公务员录用考试《行测》副省级真题卷',
            difficulty: '4.9',
          },
          {
            id: 'p4',
            title: '2025年北京市公务员录用考试《行政职业能力测验》真题卷',
            difficulty: '4.7',
          },
          {
            id: 'p5',
            title: '2025年4月19日北京市事业单位统考《公共基本能力测验》笔试试题',
            difficulty: '4.8',
          },
        ];

  return (
    <div className="absolute inset-0 z-[80] bg-[#F5F7FA] flex flex-col animate-slide-up">
      <StatusBar time="3:33" />

      {/* Top Header */}
      <div className="h-[46px] px-3 bg-white flex items-center justify-between border-b border-[#F1F3F5] shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>

        <div className="flex items-center gap-6">
          {[
            { id: 'recommended' as const, label: '推荐试卷' },
            { id: 'all' as const, label: '全部试卷' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative py-2 text-[15px] cursor-pointer ${
                tab === item.id ? 'font-bold text-[#1E222B]' : 'font-normal text-[#7D8594]'
              }`}
            >
              {item.label}
              {tab === item.id && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[18px] h-[3px] rounded-full bg-[#2E74FF]" />
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => showNotice('已将本页试卷加入 PDF 下载队列')}
          className="text-[14px] text-[#596170] px-2 cursor-pointer"
        >
          下载
        </button>
      </div>

      {/* Papers List */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 no-scrollbar relative">
        {papers.map((paper, idx) => (
          <div
            key={paper.id}
            onClick={() => {
              onClose();
              onStartQuiz('politics');
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              showNotice(`正在下载《${paper.title.slice(0, 14)}...》PDF`);
            }}
            className={`bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] cursor-pointer active:scale-[0.99] transition-transform ${
              idx === 0 && showGuide ? 'relative z-20 ring-2 ring-white' : ''
            }`}
          >
            <h3 className="text-[15.5px] font-bold text-[#1E222B] leading-snug">
              {paper.title}
            </h3>
            <div className="mt-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F3F5F8] text-[11.5px] text-[#7D8594] tabular-nums">
                <Star className="w-3 h-3 fill-[#C8CFD9] text-[#C8CFD9]" />
                <span>难度: {paper.difficulty}</span>
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNotice('PDF 试卷已保存至「资料缓存」');
                }}
                className="text-[12px] text-[#2E74FF] font-medium cursor-pointer"
              >
                下载PDF
              </button>
            </div>
          </div>
        ))}

        <p className="pt-4 text-center text-[12.5px] text-[#9AA1AE]">没有更多数据了</p>

        {/* First-time Long-press PDF Guide matching 03_历年试卷.png */}
        {showGuide && (
          <div
            onClick={() => setShowGuide(false)}
            className="absolute inset-0 z-10 bg-black/45 flex flex-col items-center pt-[144px] cursor-pointer"
          >
            <div className="w-0 h-5 border-l-2 border-dashed border-white/80" />
            <div className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4A8BFF] to-[#6B9CFF] text-white text-[13.5px] font-medium shadow-lg">
              「长按卡片」可下载PDF哦~（点击关闭提示）
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-14 z-40 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px]">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 模考奖学金争霸赛详情页（图片模型海报 + 票种与购买按钮）
 */
export const ScholarshipRaceOverlay: React.FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const [ticket, setTicket] = useState<'single' | 'weekly'>('single');
  const [showCheckout, setShowCheckout] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  };

  return (
    <div className="absolute inset-0 z-[80] bg-[#05196D] flex flex-col animate-slide-up overflow-hidden">
      {/* Seamless Deep-Cobalt Top Bar (never overlaps poster title/spotlights) */}
      <div className="bg-gradient-to-b from-[#031A58] to-[#052671] text-white shrink-0">
        <StatusBar time="3:34" dark />
        <div className="h-[42px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2.1} />
          </button>
          <span className="text-[15.5px] font-bold text-white/95">模考奖学金争霸赛</span>
          <button
            type="button"
            onClick={() => showNotice('按场次排名前 30% 即可瓜分本场奖学金池')}
            className="px-2.5 py-1 rounded-full bg-white/12 text-[12px] font-semibold text-white cursor-pointer"
          >
            规则
          </button>
        </div>
      </div>

      {/* Pure Full-Bleed Image-Model Visual Poster on Exact-Matched #05196D Canvas */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#05196D]">
        <div className="relative w-full">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 inset-x-0 h-5 bg-gradient-to-b from-[#052671] to-transparent z-10"
          />
          <img
            src={detailScholarshipRaceImg}
            alt="模考奖学金争霸赛"
            className="w-full h-auto block select-none"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-[#05196D] to-transparent z-10"
          />
        </div>
      </div>

      {/* Unified Rounded Bottom Purchase Drawer (Ticket Selector + CTA Integrated Cleanly) */}
      <div className="shrink-0 bg-white rounded-t-[20px] -mt-3 relative z-10 shadow-[0_-8px_24px_rgba(3,18,74,0.32)] px-4 pt-3.5 pb-5 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setTicket('single')}
            className={`relative rounded-xl px-3 py-2.5 text-left border transition-colors cursor-pointer ${
              ticket === 'single'
                ? 'border-[#FF7D2E] bg-[#FFF8F2]'
                : 'border-transparent bg-[#F5F7FA]'
            }`}
          >
            {ticket === 'single' && (
              <span className="absolute top-0 right-0 w-4 h-4 rounded-bl-lg rounded-tr-xl bg-[#FF7D2E] text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-[#1E222B]">公考·单场票</span>
              <span className="text-[16px] font-black text-[#FF6B22] tabular-nums">¥3</span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#8E95A2]">仅限本场参赛</div>
          </button>

          <button
            type="button"
            onClick={() => setTicket('weekly')}
            className={`relative rounded-xl px-3 py-2.5 text-left border transition-colors cursor-pointer ${
              ticket === 'weekly'
                ? 'border-[#FF7D2E] bg-[#FFF8F2]'
                : 'border-transparent bg-[#F5F7FA]'
            }`}
          >
            {ticket === 'weekly' && (
              <span className="absolute top-0 right-0 w-4 h-4 rounded-bl-lg rounded-tr-xl bg-[#FF7D2E] text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-[#1E222B]">公考·周票</span>
              <span className="text-[16px] font-black text-[#FF6B22] tabular-nums">¥9.9</span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#8E95A2]">自然周畅考</div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCheckout(true)}
          className="w-full h-[46px] rounded-full bg-gradient-to-r from-[#FF8C36] to-[#FF661A] text-white text-[15.5px] font-bold shadow-[0_6px_16px_rgba(255,102,26,0.28)] cursor-pointer active:scale-[0.985] transition-transform"
        >
          {ticket === 'single' ? '立即购买·公考·单场票 ¥3' : '立即购买·公考·周票 ¥9.9'}
        </button>
      </div>

      {showCheckout && (
        <OrderCheckoutOverlay
          order={{
            title: ticket === 'single' ? '模考奖学金争霸赛·单场票' : '模考奖学金争霸赛·周票',
            priceLabel: ticket === 'single' ? '¥3' : '¥9.9',
          }}
          onClose={() => setShowCheckout(false)}
          onPaid={() => {
            setShowCheckout(false);
            showNotice('购票成功！考生号 20261219 已分配');
          }}
        />
      )}

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-36 z-40 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px]">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 超值精品班详情页（图4：完全采用图片模型生成的视觉海报 + 卡片点击热区 + 无缝顶部衔接）
 */
export const PremiumClassOverlay: React.FC<{
  title?: string;
  onClose: () => void;
}> = ({ title = '超值精品班', onClose }) => {
  const [region, setRegion] = useState('北京');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);

  return (
    <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-slide-up overflow-hidden">
      {/* Seamless Deep-Crimson Top Bar melting into #7C0F02 poster top edge */}
      <div className="bg-gradient-to-b from-[#690D02] to-[#7A1203] text-white shrink-0">
        <StatusBar time="3:35" dark />
        <div className="h-[42px] px-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="返回"
              className="w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2.1} />
            </button>
            <button
              type="button"
              onClick={() => setRegion((r) => (r === '北京' ? '全国' : '北京'))}
              className="px-3 py-1 rounded-full bg-white text-[#1E222B] text-[13px] font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <span>{region}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <Clock className="w-5 h-5 text-white/90 mr-1" />
        </div>
      </div>

      {/* Full-Bleed Generated Poster Image on Pure White Canvas + Exact 2x3 Card Hotspots */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <div className="relative w-full">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-[#7A1203] to-transparent z-10"
          />
          <img
            src={detailPremiumClassImg}
            alt={title}
            className="w-full h-auto block select-none"
          />
          {/* Transparent 2x3 interactive hitboxes mapped precisely onto the 6 service cards */}
          <div className="absolute left-4 right-4 top-[54%] bottom-[2.5%] grid grid-cols-2 grid-rows-3 gap-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`查看精品服务 ${idx + 1}`}
                onClick={() => setSelectedCourse(COURSES[idx % COURSES.length] || COURSES[0])}
                className="w-full h-full rounded-2xl cursor-pointer active:bg-black/5 transition-colors"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar so viewport is balanced with zero awkward bottom whitespace */}
      <div className="shrink-0 bg-white border-t border-[#F1F3F5] px-4 pt-2.5 pb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSelectedCourse(COURSES[0])}
          className="flex-1 h-[44px] rounded-full bg-gradient-to-r from-[#E65C1C] to-[#C8350E] text-white text-[15px] font-bold shadow-[0_6px_16px_rgba(200,53,14,0.28)] cursor-pointer active:scale-[0.985] transition-transform"
        >
          立即选课报名（{region}考区）
        </button>
      </div>

      {selectedCourse && (
        <CourseDetailOverlay
          course={selectedCourse}
          region={region}
          isEnrolled={false}
          onClose={() => setSelectedCourse(null)}
          onEnrollSuccess={() => setSelectedCourse(null)}
        />
      )}
    </div>
  );
};

/**
 * AI刷题班 / 今晚再刷20题详情页（图1：全幅无缝海报 + 顶部班型切换条 + 底部购买栏）
 */
export const AiBrushClassOverlay: React.FC<{
  title?: string;
  onClose: () => void;
}> = ({ title = '今晚再刷20题', onClose }) => {
  const [selectedType, setSelectedType] = useState('AI刷题班：2027山东事业单位');
  const [showPicker, setShowPicker] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  const classTypes = [
    'AI刷题班：2027山东事业单位',
    'AI刷题班：2027广东事业单位',
    'AI刷题班：2027江苏事业单位',
    'AI刷题班：2027河南事业单位',
    'AI刷题班：2027上半年浙江事业单位',
    'AI刷题班：2027上半年福建事业单位',
    'AI刷题班：2027上半年四川事业单位',
  ];

  return (
    <div className="absolute inset-0 z-[80] bg-[#93D8FA] flex flex-col animate-slide-up overflow-hidden">
      <div className="bg-white shrink-0 border-b border-[#EEF1F6]">
        <StatusBar time="3:47" />
        <div className="h-[44px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
          </button>
          <div className="flex items-center gap-6 text-[15px]">
            <span className="text-[#8E95A2]">简介</span>
            <span className="font-bold text-[#1E222B]">详情</span>
          </div>
          <div className="w-9" />
        </div>

        {/* Integrated Compact Class-Type Bar (no awkward floating card breaking poster seam) */}
        <button
          type="button"
          onClick={() => setShowPicker(true)}
          className="w-full px-4 py-2.5 bg-[#F8FBFF] border-t border-[#EFF3F8] flex items-center justify-between text-left cursor-pointer active:bg-[#EEF6FF] transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-1.5 py-[1px] rounded bg-[#E6F1FF] text-[#2E74FF] text-[10.5px] font-bold shrink-0">
              已选班型
            </span>
            <span className="text-[13px] font-bold text-[#1E222B] truncate">{selectedType}</span>
          </div>
          <span className="text-[12px] text-[#2E74FF] font-semibold shrink-0 ml-2">
            切换 &gt;
          </span>
        </button>
      </div>

      {/* Pure Seamless Full-Bleed Image-Model Detail Poster on Exact #93D8FA Canvas */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#93D8FA]">
        <div className="relative w-full">
          <img
            src={detailAiBrushImg}
            alt={title}
            className="w-full h-auto block select-none"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-[#93D8FA] to-transparent"
          />
        </div>
      </div>

      {/* Bottom Sticky Purchase Bar */}
      <div className="shrink-0 bg-white border-t border-[#F1F3F5] px-4 pt-2.5 pb-5 flex items-center justify-between">
        <div>
          <div className="text-[22px] font-black text-[#FF6B22] tabular-nums leading-none">
            <span className="text-[13px] font-bold">¥</span>299
          </div>
          <div className="text-[10.5px] text-[#FF6B22] font-medium mt-0.5">特惠购课中</div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11.5px] text-[#8E95A2]">1051人购买</span>
          <button
            type="button"
            onClick={() => setShowCheckout(true)}
            className="w-[124px] h-[42px] rounded-full bg-gradient-to-r from-[#FF8133] to-[#FF6319] text-white text-[15px] font-bold shadow-[0_6px_14px_rgba(255,99,25,0.28)] cursor-pointer active:scale-95 transition-transform"
          >
            购买
          </button>
        </div>
      </div>

      {/* Class Type Picker Modal */}
      {showPicker && (
        <div
          onClick={() => setShowPicker(false)}
          className="absolute inset-0 z-20 bg-black/50 flex items-center justify-center px-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="bg-gradient-to-b from-[#DCEBFF] to-white px-5 pt-5 pb-3 flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#1E222B]">请选择班型</h3>
              <button
                type="button"
                onClick={() => setShowPicker(false)}
                className="w-7 h-7 rounded-full bg-black/10 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 pb-5 max-h-[360px] overflow-y-auto space-y-2 no-scrollbar">
              {classTypes.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSelectedType(item);
                    setShowPicker(false);
                  }}
                  className={`w-full px-4 py-3 rounded-xl text-left text-[14px] transition-colors cursor-pointer ${
                    selectedType === item
                      ? 'bg-[#EEF4FF] text-[#2E74FF] font-semibold'
                      : 'bg-[#F5F7FA] text-[#1E222B]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showCheckout && (
        <OrderCheckoutOverlay
          order={{ title: selectedType, priceLabel: '¥299' }}
          onClose={() => setShowCheckout(false)}
          onPaid={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
};

/**
 * 21天组队打卡刷题营 / 备考通关营详情页（全高9:16无缝海报 + 无缝紫色顶栏 + 底部购买栏）
 */
export const TeamCampOverlay: React.FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const [mode, setMode] = useState<'职测' | '公基'>('职测');
  const [showCheckout, setShowCheckout] = useState(false);

  return (
    <div className="absolute inset-0 z-[80] bg-[#EBDFFF] flex flex-col animate-slide-up overflow-hidden">
      {/* Seamless Matching Violet Header melting cleanly into #9D4BFB poster top edge */}
      <div className="bg-gradient-to-b from-[#8A35F5] to-[#9D4BFB] text-white shrink-0">
        <StatusBar time="3:48" dark />
        <div className="h-[42px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={2.1} />
          </button>

          <div className="flex items-center gap-2">
            {(['职测', '公基'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-5 py-1 rounded-full text-[13px] font-bold cursor-pointer transition-colors ${
                  mode === m ? 'bg-white text-[#1E222B] shadow-xs' : 'bg-black/20 text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <span className="w-9 h-9 flex items-center justify-center">
            <MoreHorizontal className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Full-Height 9:16 Generated Poster on Exact-Matched #EBDFFF Canvas */}
      <div className="flex-1 overflow-y-auto no-scrollbar bg-[#EBDFFF]">
        <div className="relative w-full">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-[#9D4BFB] to-transparent z-10"
          />
          <img
            src={detailTeamCampImg}
            alt="21天组队打卡刷题营"
            className="w-full h-auto block select-none"
          />
          {/* Cleanly replace single minor poster heading label with crisp '打卡模式' */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[43.4%] px-4 py-0.5 rounded bg-white text-[15px] font-black text-[#1A1D24] tracking-wide">
            打卡模式
          </div>
        </div>
      </div>

      <div className="shrink-0 bg-white border-t border-[#F1F3F5] px-4 pt-2.5 pb-5 flex items-center justify-between">
        <div className="text-[22px] font-black text-[#FF6B22] tabular-nums">
          <span className="text-[13px] font-bold">¥</span>29
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-[#8E95A2]">已选：{mode} · 204人购买</span>
          <button
            type="button"
            onClick={() => setShowCheckout(true)}
            className="w-[126px] h-[42px] rounded-full bg-gradient-to-r from-[#FF8133] to-[#FF6319] text-white text-[15px] font-bold shadow-[0_6px_14px_rgba(255,99,25,0.28)] cursor-pointer active:scale-95 transition-transform"
          >
            购买
          </button>
        </div>
      </div>

      {showCheckout && (
        <OrderCheckoutOverlay
          order={{ title: `21天组队打卡刷题营_${mode}`, priceLabel: '¥29' }}
          onClose={() => setShowCheckout(false)}
          onPaid={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
};

/**
 * 1:1 还原 21_课程合集页_Banner入口.png — 课程合集-粉笔 H5
 */
export const CourseCollectionH5Overlay: React.FC<{
  title?: string;
  onClose: () => void;
}> = ({ title = '课程合集-粉笔', onClose }) => {
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);

  return (
    <div className="absolute inset-0 z-[80] bg-[#F5F7FA] flex flex-col animate-slide-up overflow-hidden">
      <StatusBar time="3:49" />
      <div className="h-[46px] px-3 bg-white flex items-center justify-between border-b border-[#F1F3F5] shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
        <h2 className="text-[16px] font-semibold text-[#1E222B] truncate">{title}</h2>
        <div className="w-9" />
      </div>

      {/* Subheader: 课程集 */}
      <div className="bg-white py-2.5 text-center text-[15px] font-medium text-[#454D5B] border-b border-[#F1F3F5] shrink-0">
        课程集
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 no-scrollbar pb-10">
        {COURSES.slice(0, 5).map((course) => {
          const avatars = getCourseTeacherAvatars(course.id, course.teachers);
          return (
            <div
              key={course.id}
              onClick={() => setSelectedCourse(course)}
              className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] cursor-pointer active:scale-[0.99] transition-transform"
            >
              <h3 className="text-[15.5px] font-bold text-[#1E222B] leading-snug">
                {course.title}
              </h3>
              <p className="mt-1.5 text-[12px] text-[#7D8594] leading-relaxed">
                {course.dateRange} · {course.subtitle}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded bg-[#2E74FF] text-white text-[10.5px] font-semibold">
                  系统班
                </span>
                {course.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-[#F3F5F8] text-[#667085] text-[10.5px]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div className="flex items-center gap-2">
                  {avatars.slice(0, 3).map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover object-top border border-slate-100"
                    />
                  ))}
                </div>
                <div className="text-right">
                  <div className="text-[18px] font-bold text-[#FF6B22] tabular-nums">
                    {course.priceLabel}
                  </div>
                  <div className="text-[11px] text-[#9AA1AE]">{course.buyersText}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedCourse && (
        <CourseDetailOverlay
          course={selectedCourse}
          region="北京"
          isEnrolled={false}
          onClose={() => setSelectedCourse(null)}
          onEnrollSuccess={() => setSelectedCourse(null)}
        />
      )}
    </div>
  );
};

/**
 * 1:1 还原 09_用户报告.png — 用户报告 H5 页
 */
export const UserReportOverlay: React.FC<{
  onClose: () => void;
  onOpenWeeklyReport: () => void;
}> = ({ onClose, onOpenWeeklyReport }) => {
  const [toast, setToast] = useState<string | null>(null);

  return (
    <div className="absolute inset-0 z-[80] bg-gradient-to-b from-[#EBF3FF] via-[#F4F8FF] to-[#F7F8FB] flex flex-col animate-slide-up">
      <StatusBar time="3:41" />
      <div className="h-[46px] px-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-8 h-8 flex items-center justify-center text-[#1E222B] cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
          </button>
          <span className="text-[17px] font-bold text-[#1E222B]">用户报告</span>
          <span className="text-[#CBD5E1]">|</span>
          <span className="text-[13px] text-[#667085]">目标考试：北京</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setToast('用户报告已生成分享海报');
            window.setTimeout(() => setToast(null), 1500);
          }}
          aria-label="分享"
          className="w-8 h-8 flex items-center justify-center text-[#454D5B] cursor-pointer"
        >
          <Share className="w-[18px] h-[18px]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-10 no-scrollbar">
        {/* Predicted Score Hero */}
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-block px-3 py-0.5 rounded-md bg-[#4A8BFF] text-white text-[12px] font-semibold">
              预测分
            </span>
            <div className="mt-2 flex items-baseline gap-1 tabular-nums">
              <span className="text-[40px] font-bold text-[#1E222B] leading-none">-1.0</span>
              <span className="text-[13px] text-[#8E95A2]">/满分75</span>
            </div>
          </div>

          {/* 3D Blue Pie Chart Visual */}
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#9EC5FF]/45 via-[#4A8BFF]/25 to-transparent flex items-center justify-center">
            <PieChart className="w-14 h-14 text-[#3A7AFE]" strokeWidth={1.6} />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <div className="text-[12px] text-[#8E95A2]">全站最高分</div>
            <div className="mt-0.5 text-[16px] font-semibold text-[#1E222B] tabular-nums">73.5</div>
          </div>
          <div>
            <div className="text-[12px] text-[#8E95A2]">预测分排名</div>
            <div className="mt-0.5 text-[16px] font-semibold text-[#1E222B] tabular-nums">
              -/172297
            </div>
          </div>
        </div>

        {/* Gold Weekly Report Banner */}
        <div className="mt-5 rounded-2xl bg-gradient-to-r from-[#FFF3D6] via-[#FFEDC2] to-[#FFE2A8] px-4 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[#FFB32C] text-white flex items-center justify-center">
              <PieChart className="w-4 h-4" />
            </span>
            <span className="text-[15px] font-bold text-[#6E3B0A]">会员周报</span>
          </div>
          <button
            type="button"
            onClick={onOpenWeeklyReport}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FF7D2E] to-[#FF5A1A] text-white text-[12.5px] font-semibold cursor-pointer"
          >
            去看看
          </button>
        </div>

        {/* 2x2 Stat Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { label: '答题量', value: '-', badgeBg: '#EEF4FF', badgeColor: '#2E74FF' },
            { label: '正确率', value: '-', badgeBg: '#ECFDF5', badgeColor: '#10B981' },
            { label: '全站最高答题量', value: '94123', badgeBg: '#FFF1F2', badgeColor: '#F43F5E' },
            { label: '答题量排名', value: '-/172297', badgeBg: '#FFFBEB', badgeColor: '#F59E0B' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(30,90,220,0.04)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-[#7D8594]">{stat.label}</span>
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: stat.badgeBg, color: stat.badgeColor }}
                >
                  <Award className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 text-[20px] font-semibold text-[#1E222B] tabular-nums">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom 3-Column Summary Card */}
        <div className="mt-3 bg-white rounded-2xl p-4 grid grid-cols-3 text-center shadow-[0_2px_10px_rgba(30,90,220,0.04)]">
          <div>
            <div className="text-[12.5px] text-[#7D8594]">练习天数</div>
            <div className="mt-2 text-[17px] font-bold text-[#2E74FF] tabular-nums">
              0 <span className="text-[12px] font-normal text-[#8E95A2]">天</span>
            </div>
          </div>
          <div>
            <div className="text-[12.5px] text-[#7D8594]">答题时长</div>
            <div className="mt-2 text-[17px] font-bold text-[#10B981] tabular-nums">
              0 <span className="text-[12px] font-normal text-[#8E95A2]">秒</span>
            </div>
          </div>
          <div>
            <div className="text-[12.5px] text-[#7D8594]">创建练习</div>
            <div className="mt-2 text-[17px] font-bold text-[#F59E0B] tabular-nums">
              0 <span className="text-[12px] font-normal text-[#8E95A2]">次</span>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[12px] text-[#9AA1AE] tabular-nums">
          生成时间：2020.01.01 00:00
        </p>
      </div>

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-14 z-30 flex justify-center px-6">
          <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px]">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 1:1 还原 10_练习历史.png — 练习 / 试卷 历史记录页
 */
export const PracticeHistoryOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<'practice' | 'paper'>('practice');
  const [timeFilter, setTimeFilter] = useState('全部时间');
  const [statusFilter, setStatusFilter] = useState('全部状态');

  return (
    <div className="absolute inset-0 z-[80] bg-[#F7F8FA] flex flex-col animate-slide-up">
      <StatusBar time="3:41" />
      <div className="h-[46px] px-3 bg-white flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>

        <div className="flex items-center gap-7">
          {[
            { id: 'practice' as const, label: '练习' },
            { id: 'paper' as const, label: '试卷' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative py-2 text-[15.5px] cursor-pointer ${
                tab === item.id ? 'font-bold text-[#1E222B]' : 'text-[#8E95A2]'
              }`}
            >
              {item.label}
              {tab === item.id && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[18px] h-[3px] rounded-full bg-[#2E74FF]" />
              )}
            </button>
          ))}
        </div>

        <div className="w-9" />
      </div>

      {/* Filter Strip */}
      <div className="bg-white border-b border-[#F1F3F5] grid grid-cols-2 py-2.5 text-[13.5px] text-[#333B48] shrink-0">
        <button
          type="button"
          onClick={() =>
            setTimeFilter((t) => (t === '全部时间' ? '近7天' : t === '近7天' ? '近30天' : '全部时间'))
          }
          className="flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>{timeFilter}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#7D8594]" />
        </button>
        <button
          type="button"
          onClick={() =>
            setStatusFilter((s) => (s === '全部状态' ? '已完成' : s === '已完成' ? '未完成' : '全部状态'))
          }
          className="flex items-center justify-center gap-1 cursor-pointer"
        >
          <span>{statusFilter}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#7D8594]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <FenbiEmptyNotebook text="没有内容" />
      </div>
    </div>
  );
};

/**
 * 1:1 还原 12_我的错题.png — 错题本页
 */
export const WrongQuestionsOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [timeSort, setTimeSort] = useState('录入时间');
  const [orderSort, setOrderSort] = useState('新添加在前');
  const [showTip, setShowTip] = useState(true);

  return (
    <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-slide-up">
      <div className="bg-gradient-to-b from-[#EDF4FF] to-[#F7FAFF] shrink-0 pb-4">
        <StatusBar time="3:43" />
        <div className="h-[44px] px-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="返回"
            className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
          >
            <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
          </button>
          <h2 className="text-[16.5px] font-bold text-[#1E222B]">错题本</h2>
          <div className="w-9" />
        </div>

        {/* Summary Card */}
        <div className="mx-3.5 mt-1 rounded-2xl bg-white/95 p-4 shadow-[0_4px_16px_rgba(46,116,255,0.08)]">
          <div className="grid grid-cols-3 text-center">
            <div>
              <div className="text-[12px] text-[#7D8594]">总错题</div>
              <div className="mt-1.5 text-[24px] font-bold text-[#1E222B] tabular-nums">
                0 <span className="text-[12px] font-normal">道</span>
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[#7D8594]">顽固错题</div>
              <div className="mt-1.5 text-[24px] font-bold text-[#1E222B] tabular-nums">
                0 <span className="text-[12px] font-normal">道</span>
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[#7D8594]">距上次整理已过</div>
              <div className="mt-1.5 text-[24px] font-bold text-[#1E222B] tabular-nums">
                0 <span className="text-[12px] font-normal">天</span>
              </div>
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-[#F1F4F9] flex items-center gap-2.5 text-[12.5px] text-[#667085]">
            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#E6EEF9] shrink-0">
              <FenbiMascotAvatar className="w-full h-full" />
            </div>
            <span>还没有产生错题呢，快开始练习吧~</span>
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#F4F5F7] shrink-0 relative">
        <button
          type="button"
          onClick={() => {
            setShowTip(false);
            setTimeSort((v) => (v === '录入时间' ? '近7天错题' : '录入时间'));
          }}
          className="px-4 py-1.5 rounded-full bg-[#F5F7FA] text-[12.5px] text-[#596170] inline-flex items-center gap-1 cursor-pointer"
        >
          <span>{timeSort}</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOrderSort((v) => (v === '新添加在前' ? '按错误次数' : '新添加在前'))}
            className="px-4 py-1.5 rounded-full bg-[#F5F7FA] text-[12.5px] text-[#596170] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{orderSort}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <Settings className="w-4.5 h-4.5 text-[#7D8594]" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto relative">
        {showTip && (
          <div
            onClick={() => setShowTip(false)}
            className="mx-4 mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#4A8BFF] to-[#6A9EFF] text-white text-[12px] flex items-center justify-between cursor-pointer"
          >
            <span>可以点击上方「录入时间」筛选特定时间段的错题</span>
            <X className="w-3.5 h-3.5 shrink-0" />
          </div>
        )}
        <FenbiEmptyNotebook text="还没有错题" />
      </div>
    </div>
  );
};

/**
 * 1:1 还原 13_我的收藏.png & 14_我的笔记.png — 收藏题目 / 笔记题目页
 */
export const QuestionFilterListOverlay: React.FC<{
  title: '收藏题目' | '笔记题目';
  emptyText: string;
  onClose: () => void;
}> = ({ title, emptyText, onClose }) => {
  const [timeSort, setTimeSort] = useState('录入时间');
  const [orderSort, setOrderSort] = useState('新添加在前');

  return (
    <div className="absolute inset-0 z-[80] bg-white flex flex-col animate-slide-up">
      <StatusBar time="3:45" />
      <div className="h-[46px] px-3 bg-white flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
        <h2 className="text-[16.5px] font-bold text-[#1E222B]">{title}</h2>
        <div className="w-9" />
      </div>

      <div className="px-4 py-3 flex items-center justify-between border-b border-[#F4F5F7] shrink-0">
        <button
          type="button"
          onClick={() => setTimeSort((v) => (v === '录入时间' ? '近30天' : '录入时间'))}
          className="px-4 py-1.5 rounded-full bg-[#F5F7FA] text-[12.5px] text-[#596170] inline-flex items-center gap-1 cursor-pointer"
        >
          <span>{timeSort}</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setOrderSort((v) => (v === '新添加在前' ? '旧添加在前' : '新添加在前'))}
          className="px-4 py-1.5 rounded-full bg-[#F5F7FA] text-[12.5px] text-[#596170] inline-flex items-center gap-1 cursor-pointer"
        >
          <span>{orderSort}</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <FenbiEmptyNotebook text={emptyText} />
      </div>
    </div>
  );
};

/**
 * 1:1 还原 15_资料缓存.png — 资料缓存（试卷/题目/考点）
 */
export const MaterialCacheOverlay: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<'试卷' | '题目' | '考点'>('试卷');

  return (
    <div className="absolute inset-0 z-[80] bg-[#F7F8FA] flex flex-col animate-slide-up">
      <StatusBar time="3:45" />
      <div className="h-[46px] px-3 bg-white flex items-center justify-between border-b border-[#F1F3F5] shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>

        <div className="flex items-center gap-6">
          {(['试卷', '题目', '考点'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`relative py-2 text-[15px] cursor-pointer ${
                tab === t ? 'font-bold text-[#1E222B]' : 'text-[#7D8594]'
              }`}
            >
              {t}
              {tab === t && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[18px] h-[3px] rounded-full bg-[#2E74FF]" />
              )}
            </button>
          ))}
        </div>

        <span className="text-[14px] text-[#596170] px-2">编辑</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <FenbiEmptyNotebook text="没有内容" />
      </div>

      <div className="bg-white border-t border-[#F1F3F5] py-2.5 pb-5 text-center text-[12px] text-[#8E95A2] tabular-nums shrink-0">
        已用0B/剩余2.7G
      </div>
    </div>
  );
};

/**
 * 1:1 还原 16_会员周报.png — 会员周报页
 */
export const VipWeeklyReportOverlay: React.FC<{
  onClose: () => void;
  onOpenVip: () => void;
}> = ({ onClose, onOpenVip }) => {
  const bars = [
    { label: '言语理解', curr: 65, prev: 45, hCurr: 92, hPrev: 64 },
    { label: '资料分析', curr: 23, prev: 45, hCurr: 36, hPrev: 64 },
    { label: '常识判断', curr: 21, prev: 100, hCurr: 34, hPrev: 132 },
    { label: '数量关系', curr: 2, prev: 80, hCurr: 8, hPrev: 96 },
    { label: '判断推理', curr: 0, prev: 60, hCurr: 0, hPrev: 74 },
  ];

  return (
    <div className="absolute inset-0 z-[80] bg-gradient-to-b from-[#FFF6DD] via-[#FFF9EA] to-[#FDF5E3] flex flex-col animate-slide-up overflow-hidden">
      <StatusBar time="3:46" />

      <div className="h-[44px] px-3 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="返回"
          className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
        >
          <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
        </button>
        <h2 className="text-[16.5px] font-bold text-[#1E222B]">会员周报</h2>
        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-6">
        {/* Top Ranking Row */}
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#5D4928] to-[#2B2418] text-[#FFE4AD] text-[12px] font-bold">
              本周总排名 &gt;
            </span>
            <div className="mt-1.5 text-[34px] font-bold text-[#1E222B] leading-none tabular-nums">
              10
            </div>
            <div className="mt-1.5 text-[12px] text-[#8E95A2] tabular-nums">
              全国 | 共 <span className="text-[#F2821E] font-medium">56,783,014人</span>
            </div>
          </div>

          {/* Orange Radial Gauge Ring matching 16_会员周报.png */}
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <path
                d="M 22 82 A 40 40 0 1 1 78 82"
                fill="none"
                stroke="#FF7B2B"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="50" cy="52" r="10" fill="#FF7B2B" />
              <circle cx="50" cy="52" r="4" fill="#FFF9EA" />
            </svg>
          </div>
        </div>

        {/* Example Chart Card */}
        <div className="mt-4 bg-white rounded-2xl p-4 shadow-[0_4px_16px_rgba(180,120,20,0.06)] relative overflow-hidden">
          <span className="absolute top-3 right-3 px-2 py-0.5 border border-[#E5B87A] rounded text-[11px] font-bold text-[#D99B4E] rotate-6">
            ·示例参考·
          </span>

          <div className="text-[16px] font-bold text-[#1E222B]">总共做了 111 道题</div>
          <p className="mt-1 text-[12.5px] text-[#7D8594]">
            你离平均做题量还差 <strong className="text-[#FF7315]">200</strong> 道，下周需要加大练习数量哦~
          </p>

          <div className="mt-3 flex items-center justify-end gap-4 text-[11.5px] text-[#8E95A2]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#FFDA79]" />
              本周
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ECEFF4]" />
              上周
            </span>
          </div>

          {/* 5-Subject Grouped Bar Chart */}
          <div className="mt-4 h-[160px] flex items-end justify-between gap-2 px-1 border-b border-dashed border-[#ECEFF4] pb-2">
            {bars.map((b) => (
              <div key={b.label} className="flex-1 flex flex-col items-center">
                <div className="flex items-end gap-1 h-[135px]">
                  <div className="flex flex-col items-center justify-end">
                    {b.curr > 0 && (
                      <span className="mb-1 px-1.5 py-[1px] rounded bg-[#FF9538] text-white text-[9.5px] font-bold tabular-nums">
                        {b.curr}
                      </span>
                    )}
                    <div
                      className="w-4 rounded-t-md bg-gradient-to-t from-[#FFE08A] to-[#FFF2C2]"
                      style={{ height: `${b.hCurr}px` }}
                    />
                  </div>
                  <div
                    className="w-3.5 rounded-t-md bg-[#F2F4F8]"
                    style={{ height: `${b.hPrev}px` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-5 text-center text-[10.5px] text-[#8E95A2]">
            {bars.map((b) => (
              <span key={b.label}>{b.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Membership Upsell Sheet matching 16_会员周报.png */}
      <div className="bg-white rounded-t-3xl px-4 pt-4 pb-6 shadow-[0_-6px_22px_rgba(15,23,42,0.06)] shrink-0">
        <div className="text-[16px] font-bold text-[#1E222B]">上岸路上会员陪伴你</div>
        <div className="mt-0.5 text-[12px] text-[#8E95A2]">
          加入会员查看完整周报，解锁更多惊喜权益
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-[#F7F8FA] flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#2B2D33] text-[#FFE0A3] flex items-center justify-center shrink-0">
              <PieChart className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[13px] font-bold text-[#1E222B]">会员周报</div>
              <div className="text-[10.5px] text-[#8E95A2]">定位学科强弱项</div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F8FA] flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#2B2D33] text-[#FFE0A3] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[13px] font-bold text-[#1E222B]">时政打卡</div>
              <div className="text-[10.5px] text-[#8E95A2]">职测时政打卡</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenVip}
          className="mt-4 w-full h-[44px] rounded-full bg-gradient-to-r from-[#423A2E] to-[#231F19] text-[#FBE0A3] text-[15.5px] font-bold cursor-pointer active:scale-[0.985] transition-transform"
        >
          加入会员
        </button>
      </div>
    </div>
  );
};

/**
 * 1:1 还原 17_图书扫码历史.png — 答题历史 / 图书扫码历史
 */
export const BookScanHistoryOverlay: React.FC<{
  title?: string;
  onClose: () => void;
}> = ({ title = '答题历史', onClose }) => (
  <div className="absolute inset-0 z-[80] bg-[#F7F8FA] flex flex-col animate-slide-up">
    <StatusBar time="3:46" />
    <div className="h-[46px] px-3 bg-white flex items-center justify-between border-b border-[#F1F3F5] shrink-0">
      <button
        type="button"
        onClick={onClose}
        aria-label="返回"
        className="w-9 h-9 flex items-center justify-center text-[#1E222B] cursor-pointer"
      >
        <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
      </button>
      <h2 className="text-[16.5px] font-bold text-[#1E222B]">{title}</h2>
      <div className="w-9" />
    </div>
    <div className="flex-1 overflow-y-auto">
      <FenbiEmptyNotebook text="暂无答题历史" />
    </div>
  </div>
);

/**
 * 智能分发器：将练习页所有缺失入口映射到对应的 1:1 还原二级页
 */
export const PracticeFeatureRouter: React.FC<{
  featureTitle: string;
  onClose: () => void;
  onStartQuiz: (subjectId: string) => void;
  onSwitchFeature: (nextTitle: string) => void;
}> = ({ featureTitle, onClose, onStartQuiz, onSwitchFeature }) => {
  switch (featureTitle) {
    case '会员中心':
    case '行测会员':
      return (
        <VipCenterOverlay
          onClose={onClose}
          onJumpWeeklyReport={() => onSwitchFeature('会员周报')}
        />
      );
    case '模考大赛':
      return <MockExamOverlay onClose={onClose} onStartQuiz={onStartQuiz} />;
    case '历年试卷':
      return <PastPapersOverlay onClose={onClose} onStartQuiz={onStartQuiz} />;
    case '模考争霸赛':
    case '模考奖金争霸':
      return <ScholarshipRaceOverlay onClose={onClose} />;
    case '超值精品班':
    case '精品班':
    case '全程护航班':
    case '我的1对1':
      return <PremiumClassOverlay title={featureTitle} onClose={onClose} />;
    case 'AI 申论智能批改':
    case '申论批改':
    case 'AI刷题班':
    case '今晚再刷20题':
      return <AiBrushClassOverlay title={featureTitle} onClose={onClose} />;
    case '组队打卡营':
    case '备考通关营':
      return <TeamCampOverlay onClose={onClose} />;
    case '笔试系统班':
    case '学习中心':
    case '全年热点':
      return <CourseCollectionH5Overlay title={`${featureTitle}-粉笔`} onClose={onClose} />;
    case '用户报告':
      return (
        <UserReportOverlay
          onClose={onClose}
          onOpenWeeklyReport={() => onSwitchFeature('会员周报')}
        />
      );
    case '练习历史':
      return <PracticeHistoryOverlay onClose={onClose} />;
    case '错题本':
    case '我的错题':
      return <WrongQuestionsOverlay onClose={onClose} />;
    case '收藏夹':
    case '我的收藏':
      return (
        <QuestionFilterListOverlay
          title="收藏题目"
          emptyText="还没有收藏题目"
          onClose={onClose}
        />
      );
    case '我的笔记':
      return (
        <QuestionFilterListOverlay
          title="笔记题目"
          emptyText="还没有为任何题目添加笔记"
          onClose={onClose}
        />
      );
    case '资料缓存':
      return <MaterialCacheOverlay onClose={onClose} />;
    case '会员周报':
      return (
        <VipWeeklyReportOverlay
          onClose={onClose}
          onOpenVip={() => onSwitchFeature('会员中心')}
        />
      );
    case '图书扫码历史':
    default:
      return <BookScanHistoryOverlay title={featureTitle || '答题历史'} onClose={onClose} />;
  }
};
