import React from 'react';

export const FenbiLogo: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <img
    src="/assets/aistudio/logo_7d45683f.svg"
    alt="粉笔教育 Logo"
    referrerPolicy="no-referrer"
    draggable={false}
    className={`object-contain select-none ${className}`}
  />
);

export const FenbiMascotAvatar: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <img
    src="/assets/opt/mascot_avatar.webp"
    alt="粉笔头像"
    referrerPolicy="no-referrer"
    draggable={false}
    className={`rounded-full object-cover select-none ${className}`}
  />
);

export const StatusBar: React.FC<{ dark?: boolean; time?: string }> = ({
  dark = false,
  time = '9:41',
}) => (
  <div
    aria-label="iOS 状态栏"
    className={`relative h-[54px] w-full px-6 flex items-center justify-between select-none shrink-0 ${
      dark ? 'text-white' : 'text-black'
    }`}
  >
    {/* Left Ear: Apple iOS SF Pro Semibold Clock */}
    <div className="w-[96px] flex items-center justify-center pt-[2px]">
      <span className="text-[15px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
        {time}
      </span>
    </div>

    {/* Center: Apple Dynamic Island (iOS HIG 54pt Safe Area) */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[11px] w-[114px] h-[32px] rounded-full bg-black flex items-center justify-end pr-[10px] shadow-[0_0_0_0.5px_rgba(255,255,255,0.08)]"
    >
      <span className="w-[10px] h-[10px] rounded-full bg-[#0C1326] ring-1 ring-white/10 flex items-center justify-center">
        <span className="w-[4px] h-[4px] rounded-full bg-[#1C3B78]/80" />
      </span>
    </div>

    {/* Right Ear: Official Apple SF Symbols (Cellular + Wi-Fi + Battery) */}
    <div className="w-[96px] flex items-center justify-center gap-[5.5px] pt-[2px]">
      {/* iOS 4-Bar Cellular Signal */}
      <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor" aria-hidden="true">
        <rect x="0.5" y="7.5" width="2.8" height="4" rx="1" />
        <rect x="4.8" y="5.5" width="2.8" height="6" rx="1" />
        <rect x="9.1" y="3" width="2.8" height="8.5" rx="1" />
        <rect x="13.4" y="0.5" width="2.8" height="11" rx="1" />
      </svg>

      {/* iOS Wi-Fi Symbol */}
      <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M8 2.4C10.55 2.4 12.86 3.4 14.58 5.02C14.87 5.3 15.33 5.29 15.6 5C15.88 4.71 15.86 4.25 15.57 3.97C13.59 2.11 10.93 0.96 8 0.96C5.07 0.96 2.41 2.11 0.43 3.97C0.14 4.25 0.12 4.71 0.4 5C0.67 5.29 1.13 5.3 1.42 5.02C3.14 3.4 5.45 2.4 8 2.4ZM8 5.52C9.68 5.52 11.2 6.18 12.33 7.25C12.62 7.53 13.08 7.51 13.35 7.22C13.63 6.93 13.61 6.47 13.32 6.2C11.93 4.89 10.06 4.08 8 4.08C5.94 4.08 4.07 4.89 2.68 6.2C2.39 6.47 2.37 6.93 2.65 7.22C2.92 7.51 3.38 7.53 3.67 7.25C4.8 6.18 6.32 5.52 8 5.52ZM10.08 9.48C10.37 9.21 10.39 8.75 10.12 8.46C9.56 7.87 8.82 7.5 8 7.5C7.18 7.5 6.44 7.87 5.88 8.46C5.61 8.75 5.63 9.21 5.92 9.48L7.48 10.95C7.77 11.22 8.23 11.22 8.52 10.95L10.08 9.48Z"
        />
      </svg>

      {/* iOS Rounded Battery Indicator */}
      <svg width="26" height="12.5" viewBox="0 0 26 12.5" fill="none" aria-hidden="true">
        <rect
          x="0.75"
          y="0.75"
          width="21.5"
          height="11"
          rx="3.2"
          stroke="currentColor"
          strokeOpacity="0.38"
          strokeWidth="1.15"
        />
        <rect x="2.5" y="2.5" width="16.2" height="7.5" rx="1.6" fill="currentColor" />
        <path
          d="M23.6 4.25V8.25C24.45 7.9 25 7.12 25 6.25C25 5.38 24.45 4.6 23.6 4.25Z"
          fill="currentColor"
          fillOpacity="0.45"
        />
      </svg>
    </div>
  </div>
);

export const HomeIndicator: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 z-[9999] flex justify-center pb-[8px] select-none"
  >
    <span className="block w-[134px] h-[5px] rounded-full bg-black shadow-[0_0_0_0.5px_rgba(255,255,255,0.22)]" />
  </div>
);

export type BottomTabIconName = 'practice' | 'course' | 'discover' | 'me';

export const BottomTabIcon: React.FC<{ name: BottomTabIconName; active: boolean }> = ({
  name,
  active,
}) => {
  const outlineClass = `absolute inset-0 w-full h-full transition-all duration-200 ease-out ${
    active ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
  }`;
  const filledClass = `absolute inset-0 w-full h-full transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
    active ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
  }`;

  return (
    <span className="relative w-[22px] h-[22px] inline-block shrink-0" aria-hidden="true">
      {name === 'practice' && (
        <>
          {/* 线性 */}
          <svg viewBox="0 0 24 24" fill="none" className={outlineClass}>
            <path
              d="M3.75 10.6L11.2 4.35C11.66 3.96 12.34 3.96 12.8 4.35L20.25 10.6"
              stroke="#232833"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5.5 9.5V18.5C5.5 19.6 6.4 20.5 7.5 20.5H16.5C17.6 20.5 18.5 19.6 18.5 18.5V9.5"
              stroke="#232833"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.75 20.5V15.25C9.75 14.56 10.31 14 11 14H13C13.69 14 14.25 14.56 14.25 15.25V20.5"
              stroke="#232833"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {/* 面型 */}
          <svg viewBox="0 0 24 24" fill="none" className={filledClass}>
            <path
              d="M11.12 3.74C11.63 3.31 12.37 3.31 12.88 3.74L20.55 10.17C20.84 10.41 21 10.76 21 11.14V11.35C21 11.98 20.49 12.5 19.85 12.5H19V18.6C19 19.93 17.93 21 16.6 21H7.4C6.07 21 5 19.93 5 18.6V12.5H4.15C3.51 12.5 3 11.98 3 11.35V11.14C3 10.76 3.16 10.41 3.45 10.17L11.12 3.74Z"
              fill="#2856EB"
            />
            <rect x="9.8" y="14.2" width="4.4" height="6.8" rx="1.4" fill="#FFFFFF" />
          </svg>
        </>
      )}

      {name === 'course' && (
        <>
          {/* 线性 */}
          <svg viewBox="0 0 24 24" fill="none" className={outlineClass}>
            <rect
              x="3.5"
              y="4"
              width="17"
              height="16"
              rx="4.2"
              stroke="#232833"
              strokeWidth="1.75"
            />
            <path
              d="M10.2 9.1L15.1 12L10.2 14.9V9.1Z"
              stroke="#232833"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          {/* 面型 */}
          <svg viewBox="0 0 24 24" fill="none" className={filledClass}>
            <rect x="3" y="3.5" width="18" height="17" rx="4.8" fill="#2856EB" />
            <path
              d="M10.15 8.85C9.68 8.58 9.1 8.92 9.1 9.46V14.54C9.1 15.08 9.68 15.42 10.15 15.15L14.62 12.61C15.09 12.34 15.09 11.66 14.62 11.39L10.15 8.85Z"
              fill="#FFFFFF"
            />
          </svg>
        </>
      )}

      {name === 'discover' && (
        <>
          {/* 线性 */}
          <svg viewBox="0 0 24 24" fill="none" className={outlineClass}>
            <circle cx="12" cy="12" r="8.6" stroke="#232833" strokeWidth="1.75" />
            <path
              d="M15.3 8.7L13.55 13.55L8.7 15.3L10.45 10.45L15.3 8.7Z"
              stroke="#232833"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </svg>
          {/* 面型 */}
          <svg viewBox="0 0 24 24" fill="none" className={filledClass}>
            <circle cx="12" cy="12" r="9.2" fill="#2856EB" />
            <path
              d="M15.75 8.25L13.8 13.8L8.25 15.75L10.2 10.2L15.75 8.25Z"
              fill="#FFFFFF"
            />
            <circle cx="12" cy="12" r="1.25" fill="#2856EB" />
          </svg>
        </>
      )}

      {name === 'me' && (
        <>
          {/* 线性 */}
          <svg viewBox="0 0 24 24" fill="none" className={outlineClass}>
            <circle cx="12" cy="12" r="8.6" stroke="#232833" strokeWidth="1.75" />
            <circle cx="9.2" cy="10.2" r="1.15" fill="#232833" />
            <circle cx="14.8" cy="10.2" r="1.15" fill="#232833" />
            <path
              d="M8.8 14.3C9.6 15.55 10.75 16.2 12 16.2C13.25 16.2 14.4 15.55 15.2 14.3"
              stroke="#232833"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          {/* 面型 */}
          <svg viewBox="0 0 24 24" fill="none" className={filledClass}>
            <circle cx="12" cy="12" r="9.2" fill="#2856EB" />
            <circle cx="9.1" cy="10.1" r="1.25" fill="#FFFFFF" />
            <circle cx="14.9" cy="10.1" r="1.25" fill="#FFFFFF" />
            <path
              d="M8.6 14.2C9.45 15.6 10.68 16.3 12 16.3C13.32 16.3 14.55 15.6 15.4 14.2"
              stroke="#FFFFFF"
              strokeWidth="1.95"
              strokeLinecap="round"
            />
          </svg>
        </>
      )}
    </span>
  );
};
