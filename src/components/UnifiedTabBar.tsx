import React, { useLayoutEffect, useRef } from 'react';

export interface UnifiedTabOption<T extends string = string> {
  id: T;
  label: string;
}

interface UnifiedTabBarProps<T extends string = string> {
  tabs: ReadonlyArray<T | UnifiedTabOption<T>>;
  activeId: T;
  onChange: (id: T) => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * 全应用统一 Tab 栏组件（完全对齐「发现」页视觉规范：
 * 左对齐 gap-6、14.5px 字号、选中 font-medium text-slate-900、未选中 font-normal text-slate-500、
 * 底部 18px × 3px 蓝色平滑滑动小横条 #2E74FF）
 */
export function UnifiedTabBar<T extends string = string>({
  tabs,
  activeId,
  onChange,
  rightSlot,
  className = 'bg-white/95 backdrop-blur-md border-b border-slate-100',
}: UnifiedTabBarProps<T>) {
  const normalized: UnifiedTabOption<T>[] = tabs.map((item) =>
    typeof item === 'string' ? { id: item as T, label: item } : item
  );

  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const hasPositionedRef = useRef(false);

  const labelsKey = normalized.map((t) => `${t.id}:${t.label}`).join('|');

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const btn = btnRefs.current[activeId];
      const indicator = indicatorRef.current;
      if (!btn || !indicator) return;
      const centerX = btn.offsetLeft + btn.offsetWidth / 2;
      const indicatorWidth = 18;
      if (!hasPositionedRef.current) {
        indicator.style.transition = 'none';
        indicator.style.transform = `translate3d(${centerX - indicatorWidth / 2}px, 0, 0)`;
        void indicator.offsetWidth;
        indicator.style.transition = '';
        hasPositionedRef.current = true;
      } else {
        indicator.style.transform = `translate3d(${centerX - indicatorWidth / 2}px, 0, 0)`;
      }
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeId, labelsKey]);

  return (
    <div className={`flex items-center justify-between px-4 ${className}`}>
      <div className="relative flex-1 min-w-0 overflow-x-auto no-scrollbar">
        <div className="relative inline-flex items-center gap-6">
          {normalized.map((tab) => {
            const isActive = tab.id === activeId;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[tab.id] = el;
                }}
                type="button"
                onClick={() => onChange(tab.id)}
                className={`relative py-2.5 text-[14.5px] whitespace-nowrap cursor-pointer transition-colors duration-200 ${
                  isActive
                    ? 'font-medium text-slate-900'
                    : 'font-normal text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-[18px] h-[3px] rounded-full bg-[#2E74FF] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          />
        </div>
      </div>

      {rightSlot && <div className="shrink-0 pl-2 flex items-center">{rightSlot}</div>}
    </div>
  );
}
