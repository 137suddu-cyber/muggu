import React from 'react';
import {
  Trophy,
  Sparkles,
  Palette,
  Gavel,
  BookOpen,
  PlusCircle,
  Flame
} from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenSubmit,
  onOpenCreateContest
}) {
  const navItems = [
    { id: 'contests', label: 'Contests', telugu: 'పోటీలు', icon: Trophy },
    { id: 'gallery', label: 'Gallery & Votes', telugu: 'ప్రదర్శన', icon: Sparkles },
    { id: 'studio', label: 'Muggu Studio', telugu: 'స్టూడియో', icon: Palette, highlight: true },
    { id: 'jury', label: 'Jury Room', telugu: 'న్యాయనిర్ణేతలు', icon: Gavel },
    { id: 'heritage', label: 'Heritage Guide', telugu: 'సంస్కృతి', icon: BookOpen }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          <div
            onClick={() => setActiveTab('contests')}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-600 to-red-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
              <Flame className="w-6 h-6 text-amber-200 fill-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold font-serif text-stone-900 tracking-tight">Muggu Vedika</span>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  ముగ్గుల వేదిక
                </span>
              </div>
              <p className="text-[11px] text-amber-800/80 font-medium">Floor Art & Rangoli Contest Arena</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-amber-100/80 text-amber-950 font-bold shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  } ${item.highlight && !isActive ? 'text-orange-700 bg-orange-50/60 font-semibold' : ''}`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-orange-600' : 'text-stone-400'}`} />
                  <span>{item.label}</span>
                  <span className="text-[10px] text-stone-400 hidden lg:inline font-normal">({item.telugu})</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenCreateContest}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-orange-700 px-3 py-2 rounded-xl hover:bg-orange-50 border border-stone-200 transition"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Host Contest
            </button>
            <button
              onClick={onOpenSubmit}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md shadow-orange-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Enter Contest</span>
            </button>
          </div>
        </div>

        <div className="flex md:hidden items-center justify-around py-2 border-t border-stone-100 overflow-x-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-lg text-[11px] font-medium transition ${
                  isActive ? 'text-orange-700 font-bold' : 'text-stone-500'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-orange-600' : 'text-stone-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
