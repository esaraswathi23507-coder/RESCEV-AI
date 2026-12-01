import React from 'react';
import {
  Home,
  LifeBuoy,
  HandHeart,
  Radio,
  BellRing,
  ShieldCheck,
  UtensilsCrossed,
  Satellite,
} from 'lucide-react';
import { NavTab } from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  openIncidentCount: number;
  alertCount: number;
}

const NAV_ITEMS: {
  id: NavTab;
  labelEn: string;
  labelTa: string;
  shortEn: string;
  shortTa: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', labelEn: 'Home', labelTa: 'முகப்பு', shortEn: 'Home', shortTa: 'முகப்பு', icon: Home },
  { id: 'need-help', labelEn: 'Need Help', labelTa: 'உதவி வேண்டும்', shortEn: 'Help', shortTa: 'உதவி', icon: LifeBuoy },
  { id: 'give-help', labelEn: 'Give Help', labelTa: 'உதவி செய்', shortEn: 'Give', shortTa: 'உதவு', icon: HandHeart },
  { id: 'control-room', labelEn: 'Control Room', labelTa: 'கட்டுப்பாட்டு அறை', shortEn: 'Control', shortTa: 'கட்டுப்பாடு', icon: Radio },
  { id: 'alerts', labelEn: 'Alerts', labelTa: 'எச்சரிக்கை', shortEn: 'Alerts', shortTa: 'எச்சரிக்கை', icon: BellRing },
  { id: 'security', labelEn: 'Security', labelTa: 'பாதுகாப்பு', shortEn: 'Security', shortTa: 'பாதுகாப்பு', icon: ShieldCheck },
  { id: 'food-shelter', labelEn: 'Food & Shelter', labelTa: 'உணவு & முகாம்', shortEn: 'Shelter', shortTa: 'முகாம்', icon: UtensilsCrossed },
  { id: 'satellite', labelEn: 'Satellite', labelTa: 'செயற்கைக்கோள்', shortEn: 'Sat', shortTa: 'செயற்கை', icon: Satellite },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  openIncidentCount,
  alertCount,
}) => {
  const { t } = useLanguage();

  return (
    <nav
      aria-label="Primary app navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:right-auto md:w-auto md:min-w-[820px] lg:min-w-[920px] bg-[#080F24]/94 backdrop-blur-xl border-t md:border border-indigo-300/15 md:rounded-2xl shadow-2xl shadow-black/60"
    >
      <div className="grid grid-cols-8 items-center h-16 px-1 sm:px-2.5 gap-0.5 sm:gap-1">
        {NAV_ITEMS.map(({ id, labelEn, labelTa, shortEn, shortTa, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center rounded-xl px-0.5 sm:px-1 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0.5 inset-y-1 rounded-xl bg-gradient-to-r from-[#5B3DF5]/35 via-[#3B66F5]/35 to-[#00A3FF]/30 border border-sky-400/35"
                />
              )}
              <div className="relative z-10 flex items-center justify-center">
                <Icon
                  className={`w-[17px] h-[17px] sm:w-5 sm:h-5 transition-transform duration-150 ${
                    isActive ? 'text-sky-300 scale-105' : ''
                  }`}
                />
                {id === 'control-room' && openIncidentCount > 0 && (
                  <span className="ml-0.5 text-[9px] sm:text-[10px] font-mono font-semibold text-amber-300 tabular-nums">
                    {openIncidentCount}
                  </span>
                )}
                {id === 'alerts' && alertCount > 0 && (
                  <span className="ml-0.5 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </div>
              <span
                className={`relative z-10 text-[9px] sm:text-[10.5px] font-medium tracking-tight mt-0.5 whitespace-nowrap truncate max-w-full ${
                  isActive ? 'text-white font-semibold' : ''
                }`}
              >
                <span className="sm:hidden">{t(shortEn, shortTa)}</span>
                <span className="hidden sm:inline">{t(labelEn, labelTa)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
