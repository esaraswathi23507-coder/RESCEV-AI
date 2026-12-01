import React from 'react';

interface RescuevLogoProps {
  size?: 'sm' | 'md';
}

export const RescuevLogo: React.FC<RescuevLogoProps> = ({ size = 'md' }) => {
  const iconDim = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const titleClass = size === 'sm' ? 'text-base' : 'text-lg sm:text-xl';

  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <div
        className={`${iconDim} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] via-[#3B82F6] to-[#00B4FF] p-[1.5px] shadow-md shadow-blue-950/50`}
      >
        <div className="w-full h-full rounded-[10.5px] bg-[#080F24] flex items-center justify-center">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="rescuev-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="55%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>
            <path
              d="M16 3.5L26 7.5V15.2C26 21.4 21.7 26.8 16 28.5C10.3 26.8 6 21.4 6 15.2V7.5L16 3.5Z"
              stroke="url(#rescuev-grad)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M9.5 16.5C11.4 14.8 13.1 14.8 15 16.5C16.9 18.2 18.6 18.2 20.5 16.5C21.3 15.8 22 15.4 22.8 15.2"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M16 9.5V14.5M13.5 12H18.5"
              stroke="#F8FAFC"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="flex items-baseline gap-1 whitespace-nowrap">
        <span className={`font-display font-bold tracking-tight text-white ${titleClass}`}>
          RESCUEV
        </span>
        <span className="font-display font-bold text-sm sm:text-base bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] bg-clip-text text-transparent">
          AI
        </span>
      </div>
    </div>
  );
};
