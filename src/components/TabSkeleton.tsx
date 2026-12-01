import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MainTabId } from '../types/app';

/**
 * Reusable shimmer placeholder block matching Fenbi mobile UI geometry.
 */
const Skel: React.FC<{ className?: string; blue?: boolean }> = ({
  className = '',
  blue = false,
}) => (
  <div
    aria-hidden="true"
    className={`${blue ? 'skeleton-shimmer-blue' : 'skeleton-shimmer'} ${className}`}
  />
);

/**
 * Reusable hook for snappy, cancellable tab-content skeleton loading transitions.
 */
export function useContentSwitchSkeleton(durationMs = 240) {
  const [isSwitching, setIsSwitching] = useState(false);
  const timerRef = useRef<number | null>(null);

  const triggerSwitch = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsSwitching(true);
    timerRef.current = window.setTimeout(() => {
      setIsSwitching(false);
      timerRef.current = null;
    }, durationMs);
  }, [durationMs]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return { isSwitching, triggerSwitch };
}

/**
 * 练习 Tab 内容骨架屏（Hero Banner + 金刚区 + 推广双卡 + 专项题库树）
 */
export const PracticeContentSkeleton: React.FC = () => (
  <div className="pb-[88px]" aria-busy="true" aria-label="正在加载练习内容">
    {/* Hero Banner Skeleton */}
    <div className="px-3.5 pt-3.5">
      <Skel blue className="w-full h-[154px] rounded-[16px]" />
    </div>

    {/* Kingkong 4-Icon Card Skeleton */}
    <div className="px-3.5 pt-3">
      <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(30,90,220,0.04)] pt-3.5 pb-3 px-3">
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <Skel className="w-[42px] h-[42px] rounded-[12px]" />
              <Skel className="mt-2 w-11 h-2.5 rounded-full" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-1.5">
          <Skel blue className="w-3 h-[5px] rounded-full" />
          <Skel className="w-[5px] h-[5px] rounded-full" />
        </div>
      </div>
    </div>

    {/* Promo 2-Column Horizontal Cards Skeleton */}
    <div className="px-3.5 pt-3 grid grid-cols-2 gap-2.5">
      <Skel className="h-[82px] rounded-[14px]" />
      <Skel className="h-[82px] rounded-[14px]" />
    </div>

    {/* Question Bank Accordion Cards Skeleton */}
    <div className="mt-3 px-3.5 space-y-2.5">
      {[0, 1, 2].map((cardIdx) => (
        <div
          key={cardIdx}
          className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(30,90,220,0.04)] px-3.5 py-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Skel blue className="w-[28px] h-[28px] rounded-full shrink-0" />
              <Skel className="w-28 h-[17px] rounded-md" />
            </div>
            <Skel className="w-16 h-3.5 rounded-full" />
          </div>
          {cardIdx === 0 && (
            <div className="mt-4 pt-3.5 border-t border-[#F2F4F8] space-y-4">
              {[0, 1].map((sub) => (
                <div key={sub} className="flex items-center justify-between">
                  <div className="space-y-2 flex-1 pr-4">
                    <Skel className="w-36 h-3.5 rounded-md" />
                    <Skel className="w-24 h-2.5 rounded-full" />
                  </div>
                  <Skel className="w-7 h-7 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
);

/**
 * 课程 Tab 列表骨架屏（精选合集卡 + 课程列表卡片）
 */
export const CourseListSkeleton: React.FC = () => (
  <div className="p-3.5 space-y-3 pb-24" aria-busy="true" aria-label="正在加载课程列表">
    {/* Featured Collection Card Skeleton */}
    <div className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between">
        <Skel blue className="w-32 h-4 rounded-md" />
        <Skel className="w-14 h-3 rounded-full" />
      </div>
      <div className="mt-3 rounded-xl bg-[#F8FAFD] p-3.5 space-y-2.5">
        <Skel className="w-[82%] h-4 rounded-md" />
        <Skel className="w-[56%] h-3 rounded-md" />
        <div className="pt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Skel className="w-7 h-7 rounded-full" />
            <Skel className="w-7 h-7 rounded-full" />
            <Skel className="w-16 h-3 rounded-full ml-1" />
          </div>
          <Skel className="w-16 h-5 rounded-md" />
        </div>
      </div>
    </div>

    {/* Standard Course Cards Skeleton */}
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
      >
        <Skel className="w-[88%] h-[17px] rounded-md" />
        <Skel className="mt-2 w-[62%] h-3 rounded-md" />
        <div className="mt-3 flex items-center gap-2">
          <Skel className="w-14 h-5 rounded-md" />
          <Skel className="w-16 h-5 rounded-md" />
          <Skel className="w-12 h-5 rounded-md" />
        </div>
        <div className="mt-4 pt-3 border-t border-slate-50 flex items-end justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1.5">
              <Skel className="w-8 h-8 rounded-full border-2 border-white" />
              <Skel className="w-8 h-8 rounded-full border-2 border-white" />
            </div>
            <Skel className="w-20 h-3 rounded-full" />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Skel className="w-16 h-5 rounded-md" />
            <Skel className="w-12 h-2.5 rounded-full" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

/**
 * 发现 Tab 动态流骨架屏
 */
export const DiscoverFeedSkeleton: React.FC = () => (
  <div className="px-3.5 pt-3 space-y-2.5 pb-24" aria-busy="true" aria-label="正在加载发现动态">
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="bg-white rounded-2xl p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Skel className="w-9 h-9 rounded-full shrink-0" />
            <div className="space-y-1.5">
              <Skel className="w-24 h-3.5 rounded-md" />
              <Skel className="w-16 h-2.5 rounded-full" />
            </div>
          </div>
          <Skel blue className="w-14 h-6 rounded-full" />
        </div>

        <div className="mt-3.5 space-y-2">
          <Skel className="w-[92%] h-4 rounded-md" />
          <Skel className="w-full h-3.5 rounded-md" />
          <Skel className="w-[74%] h-3.5 rounded-md" />
        </div>

        {i === 0 && (
          <div className="mt-3 flex gap-2">
            <Skel className="w-28 h-24 rounded-xl" />
            <Skel className="w-28 h-24 rounded-xl" />
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100/80 grid grid-cols-3 gap-6 px-4">
          <Skel className="h-3.5 rounded-full" />
          <Skel className="h-3.5 rounded-full" />
          <Skel className="h-3.5 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * 我 Tab 个人中心骨架屏
 */
const MeTabSkeleton: React.FC = () => (
  <div className="h-full overflow-hidden bg-[#F5F7FA] relative" aria-busy="true" aria-label="正在加载我的主页">
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[220px] bg-gradient-to-b from-[#EDF4FF] via-[#F2F7FF] to-[#F5F7FA]" />
    <div className="relative z-10 px-4 pt-2">
      {/* Top-right icons */}
      <div className="flex items-center justify-end gap-4 pb-2">
        <Skel className="w-6 h-6 rounded-full" />
        <Skel className="w-6 h-6 rounded-full" />
      </div>

      {/* User Avatar + Name */}
      <div className="flex items-center justify-between pb-5">
        <div className="flex items-center gap-3.5">
          <Skel blue className="w-[56px] h-[56px] rounded-full shrink-0" />
          <div className="space-y-2">
            <Skel className="w-32 h-5 rounded-md" />
            <Skel className="w-20 h-3 rounded-full" />
          </div>
        </div>
        <Skel className="w-4 h-4 rounded-full" />
      </div>

      {/* VIP & Planner Dual Cards */}
      <div className="grid grid-cols-2 gap-2.5 mb-3.5">
        <Skel className="h-[68px] rounded-[13px]" />
        <Skel blue className="h-[68px] rounded-[13px]" />
      </div>

      {/* Card 1: 我的课程 4-icon grid */}
      <div className="bg-white rounded-[14px] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)] mb-3">
        <div className="flex items-center justify-between pb-3 border-b border-[#F3F5F8]">
          <Skel className="w-20 h-4 rounded-md" />
          <Skel className="w-12 h-3 rounded-full" />
        </div>
        <div className="pt-4 grid grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Skel className="w-8 h-8 rounded-xl" />
              <Skel className="w-11 h-2.5 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Card 2: Orders / Wallet / Coupons */}
      <div className="bg-white rounded-[14px] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)] mb-3">
        <div className="grid grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Skel className="w-8 h-8 rounded-xl" />
              <Skel className="w-11 h-2.5 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Card 3: Service Rows */}
      <div className="bg-white rounded-[14px] px-4 py-2 shadow-[0_2px_10px_rgba(15,23,42,0.025)] divide-y divide-[#F3F5F8]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Skel className="w-5 h-5 rounded-md" />
              <Skel className="w-24 h-3.5 rounded-md" />
            </div>
            <Skel className="w-3.5 h-3.5 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * 全局底部 Tab 切换骨架屏覆盖层：
 * - 精准对齐各 Tab 页面结构，保持顶部状态栏 (z-50) 与底部液态玻璃导航栏 (z-20) 始终稳定可点击
 * - 切换完成时平滑淡出，零闪烁、零布局跳动
 */
export const GlobalTabSkeleton: React.FC<{
  tab: MainTabId;
  visible: boolean;
}> = ({ tab, visible }) => {
  const [rendered, setRendered] = useState(visible);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      return;
    }
    const t = window.setTimeout(() => setRendered(false), 180);
    return () => window.clearTimeout(t);
  }, [visible]);

  if (!rendered) return null;

  const bgClass =
    tab === 'practice'
      ? 'bg-[#F7F8FB]'
      : tab === 'me'
      ? 'bg-[#F5F7FA]'
      : 'bg-[#F4F6FA]';

  return (
    <div
      aria-hidden={!visible}
      className={`absolute inset-x-0 top-[54px] bottom-0 z-[15] overflow-hidden ${bgClass} transition-opacity duration-180 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {tab === 'practice' && (
        <div className="h-full overflow-hidden">
          {/* Header placeholder */}
          <div className="px-3.5 pt-1.5 pb-2.5 flex items-center justify-between bg-[#F7F8FB]">
            <Skel className="w-12 h-6 rounded-md" />
            <div className="flex items-center gap-4">
              <Skel className="w-5 h-5 rounded-full" />
              <Skel className="w-5 h-5 rounded-md" />
            </div>
          </div>
          {/* Category tab bar placeholder */}
          <div className="px-4 py-2.5 flex items-center justify-between border-b border-[#ECEDF2]">
            <div className="flex items-center gap-5">
              <Skel blue className="w-14 h-4 rounded-full" />
              <Skel className="w-10 h-3.5 rounded-full" />
              <Skel className="w-14 h-3.5 rounded-full" />
            </div>
            <Skel className="w-4 h-4 rounded-sm" />
          </div>
          <PracticeContentSkeleton />
        </div>
      )}

      {tab === 'course' && (
        <div className="h-full overflow-hidden">
          {/* Header placeholder */}
          <div className="bg-white px-4 pt-2.5 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Skel className="w-11 h-6 rounded-md" />
              <Skel className="w-14 h-6 rounded-full" />
            </div>
            <div className="flex items-center gap-2">
              <Skel className="w-8 h-8 rounded-full" />
              <Skel className="w-8 h-8 rounded-full" />
            </div>
          </div>
          {/* Tabs + Filter chips placeholder */}
          <div className="bg-white px-4 py-2.5 flex items-center gap-5 border-b border-slate-100">
            <Skel blue className="w-16 h-4 rounded-full" />
            <Skel className="w-14 h-3.5 rounded-full" />
            <Skel className="w-14 h-3.5 rounded-full" />
            <Skel className="w-14 h-3.5 rounded-full" />
          </div>
          <div className="px-4 py-2 bg-[#F8FAFC] flex items-center justify-between border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Skel blue className="w-12 h-6 rounded-full" />
              <Skel className="w-14 h-6 rounded-full" />
              <Skel className="w-18 h-6 rounded-full" />
            </div>
            <Skel className="w-10 h-4 rounded-full" />
          </div>
          <CourseListSkeleton />
        </div>
      )}

      {tab === 'discover' && (
        <div className="h-full overflow-hidden">
          {/* Header placeholder */}
          <div className="bg-white px-4 pt-2.5 pb-2 flex items-center justify-between">
            <Skel className="w-11 h-6 rounded-md" />
            <div className="flex items-center gap-2.5">
              <Skel className="w-8 h-8 rounded-full" />
              <Skel className="w-8 h-8 rounded-full" />
            </div>
          </div>
          {/* Tabs placeholder */}
          <div className="bg-white px-4 py-2.5 flex items-center gap-5 border-b border-slate-100">
            <Skel blue className="w-10 h-4 rounded-full" />
            <Skel className="w-10 h-3.5 rounded-full" />
            <Skel className="w-10 h-3.5 rounded-full" />
            <Skel className="w-14 h-3.5 rounded-full" />
            <Skel className="w-10 h-3.5 rounded-full" />
          </div>
          <DiscoverFeedSkeleton />
        </div>
      )}

      {tab === 'me' && <MeTabSkeleton />}
    </div>
  );
};
