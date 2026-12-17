import React from 'react';
import { Image, PenTool, Trophy, Award, User } from 'lucide-react';
import { useLanguage } from '../utils/i18n.jsx';

export default function MobileBottomNav({ activeTab, setActiveTab, translucent = false }) {
  const { t } = useLanguage();

  const tabs = [
    { id: 'feed', label: t('navFeed'), icon: Image },
    { id: 'draw', label: t('navDraw'), icon: PenTool },
    { id: 'contests', label: t('navContests'), icon: Trophy },
    { id: 'judge', label: t('navJudge'), icon: Award },
    { id: 'profile', label: t('navProfile'), icon: User }
  ];

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl backdrop-saturate-150 px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] transition-colors ${
        translucent
          ? 'bg-black/12 border-t border-white/[0.06] shadow-[0_-4px_20px_rgba(0,0,0,0.18)]'
          : 'bg-black/20 border-t border-white/[0.09] shadow-[0_-4px_24px_rgba(0,0,0,0.28)]'
      }`}
    >
      {/* Subtle glass top rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />

      <div className="max-w-md mx-auto grid grid-cols-5 items-center">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-0.5 px-1 rounded-2xl transition-all ${
                isActive
                  ? translucent
                    ? 'text-[#facc15]/90 font-bold'
                    : 'text-[#facc15] font-bold'
                  : translucent
                  ? 'text-zinc-300/65 hover:text-zinc-100'
                  : 'text-zinc-400/80 hover:text-zinc-200'
              }`}
            >
              <div
                className={`p-1 rounded-xl transition ${
                  isActive
                    ? translucent
                      ? 'bg-[#f5c518]/12 text-[#facc15]'
                      : 'bg-[#f5c518]/15 text-[#facc15]'
                    : ''
                }`}
              >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              </div>
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
