import React, { useState, useRef, useEffect } from 'react';
import {
  Trophy,
  ArrowRight,
  ShieldCheck,
  Palette,
  Sparkles,
  Camera,
  PenTool,
  Flame,
  Calendar,
  Flag,
  Compass,
  Grid3x3,
  Infinity as InfinityIcon,
  ChevronDown,
  Check,
  Sun
} from 'lucide-react';
import { useLanguage } from '../utils/i18n.jsx';
import { CONTEST_TYPES } from '../data/mockData.js';

// Minimal custom geometric icons for Muggu rules & judging criteria
function SymmetryIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="10" y1="2.5" x2="10" y2="17.5" strokeDasharray="2 2.2" />
      <polygon points="10,4.5 15.5,10 10,15.5 4.5,10" />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function KnotLoopIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="12" height="12" rx="4" transform="rotate(45 10 10)" />
      <circle cx="10" cy="6.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="6.5" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="13.5" cy="10" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function RicePowderIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="10" cy="5" r="1.4" />
      <circle cx="6.5" cy="8.5" r="1.4" />
      <circle cx="13.5" cy="8.5" r="1.4" />
      <circle cx="4.5" cy="12.5" r="1.3" />
      <circle cx="10" cy="12" r="1.5" />
      <circle cx="15.5" cy="12.5" r="1.3" />
      <circle cx="7.5" cy="15.5" r="1.2" />
      <circle cx="12.5" cy="15.5" r="1.2" />
    </svg>
  );
}

function ChariotWheelIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 10 L10 3.5 L15 10 Z" />
      <rect x="5" y="10" width="10" height="3.5" rx="0.8" />
      <circle cx="7" cy="15.5" r="2" />
      <circle cx="13" cy="15.5" r="2" />
    </svg>
  );
}

const CONTEST_VISUAL_META = {
  'daily-streak': {
    titleKey: 'contestDailyTitle',
    typeKey: 'typeDaily',
    rules: [
      { icon: Sun, labelKey: 'ruleDailyHabit' },
      { icon: Flame, labelKey: 'ruleFeedStreak' },
      { icon: Camera, labelKey: 'rulePhotoOrDraw' }
    ]
  },
  'sankranti-2026': {
    titleKey: 'contestSankranti',
    typeKey: 'typeFestival',
    rules: [
      { icon: RicePowderIcon, labelKey: 'ruleRiceFlour' },
      { icon: KnotLoopIcon, labelKey: 'ruleClosedLoops' },
      { icon: Camera, labelKey: 'ruleTwoPhotos' },
      { icon: PenTool, labelKey: 'ruleDigitalOk' }
    ]
  },
  'sikku-knot-masters': {
    titleKey: 'contestSikku',
    typeKey: 'typeKnot',
    rules: [
      { icon: Grid3x3, labelKey: 'ruleDiamondDots' },
      { icon: InfinityIcon, labelKey: 'ruleSingleLine' },
      { icon: Compass, labelKey: 'ruleRedOutline' }
    ]
  },
  'digital-symmetry-open': {
    titleKey: 'contestDigitalOpen',
    typeKey: 'typeDigital',
    rules: [
      { icon: PenTool, labelKey: 'ruleNoPhotoNeeded' },
      { icon: Sparkles, labelKey: 'ruleKaleidoOk' },
      { icon: Grid3x3, labelKey: 'ruleBeginnerOk' }
    ]
  },
  'dhanurmasam-ratham': {
    titleKey: 'contestRatham',
    typeKey: 'typeTheme',
    rules: [
      { icon: ChariotWheelIcon, labelKey: 'ruleChariotWheels' },
      { icon: Grid3x3, labelKey: 'ruleDiamondDots' },
      { icon: Flag, labelKey: 'ruleFlagsRopes' }
    ]
  },
  'diwali-colors-2026': {
    titleKey: 'contestDiwali',
    typeKey: 'typeFestival',
    rules: [
      { icon: Palette, labelKey: 'ruleFiveColors' },
      { icon: Flame, labelKey: 'ruleDiyas' }
    ]
  }
};

const formatShortDate = (isoString, lang) => {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleDateString(lang === 'en' ? 'en-US' : `${lang}-IN`, {
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return '';
  }
};

export default function MobileContests({
  contests,
  dailyStreak,
  onSelectContest,
  onEnterContest
}) {
  const { t, lang } = useLanguage();
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const typeMenuRef = useRef(null);

  useEffect(() => {
    if (!typeMenuOpen) return;
    const handlePointerDown = (e) => {
      if (typeMenuRef.current && !typeMenuRef.current.contains(e.target)) {
        setTypeMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setTypeMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [typeMenuOpen]);

  const statusFilters = [
    { id: 'All', label: t('filterAll') },
    { id: 'Active', label: t('filterActive') },
    { id: 'Judging', label: t('filterJudging') }
  ];

  const criteria = [
    { icon: SymmetryIcon, label: t('critSymmetry'), pts: '10' },
    { icon: KnotLoopIcon, label: t('critLoops'), pts: '10' },
    { icon: Palette, label: t('critColors'), pts: '10' },
    { icon: Sparkles, label: t('critOriginality'), pts: '10' }
  ];

  const activeTypeOption = CONTEST_TYPES.find(item => item.id === typeFilter) || CONTEST_TYPES[0];

  const filteredContests = contests.filter(c => {
    const matchesStatus =
      statusFilter === 'All' || c.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesType =
      typeFilter === 'all' || (c.type || 'festival') === typeFilter;
    return matchesStatus && matchesType;
  });

  const getStatusLabel = (contest) => {
    if (contest.isDailyStreak) return t('statusOngoing');
    if (contest.status === 'Active') return t('statusActive');
    if (contest.status === 'Judging') return t('statusJudging');
    return t('statusCompleted');
  };

  const streakCount = dailyStreak?.currentStreak || 0;
  const postedToday = !!dailyStreak?.postedToday;
  const weekDays = dailyStreak?.weekDays || [];

  return (
    <div className="space-y-3.5 pb-24">
      {/* Top Filter Row: Status Segment + Contest Category Dropdown (with Daily Streak) */}
      <div className="flex items-center justify-between gap-2 py-0.5">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none min-w-0">
          {statusFilters.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`text-xs px-3 py-2 rounded-xl font-semibold transition shrink-0 whitespace-nowrap ${
                statusFilter === item.id
                  ? 'bg-[#f5c518] text-black font-bold'
                  : 'bg-[#111114] text-zinc-400 hover:text-zinc-100 border border-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Refined Contest Type Dropdown Menu (includes Daily Streak) */}
        <div ref={typeMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setTypeMenuOpen(prev => !prev)}
            aria-expanded={typeMenuOpen}
            aria-haspopup="listbox"
            aria-label={t('contestTypeLabel')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition whitespace-nowrap ${
              typeFilter !== 'all' || typeMenuOpen
                ? 'bg-[#f5c518]/15 border-[#f5c518]/45 text-[#facc15]'
                : 'bg-[#111114] border-white/10 text-zinc-200 hover:border-white/20'
            }`}
          >
            {typeFilter === 'daily' && <Flame className="w-3.5 h-3.5 text-[#facc15] shrink-0" />}
            <span className="max-w-[110px] truncate">{t(activeTypeOption.labelKey)}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                typeMenuOpen ? 'rotate-180 text-[#facc15]' : 'text-zinc-400'
              }`}
            />
          </button>

          {typeMenuOpen && (
            <div
              role="listbox"
              aria-label={t('contestTypeLabel')}
              className="absolute right-0 top-full mt-1.5 z-40 w-48 bg-black/80 backdrop-blur-2xl border border-white/15 rounded-2xl p-1.5 shadow-2xl shadow-black/65 space-y-0.5"
            >
              {CONTEST_TYPES.map(opt => {
                const isSelected = typeFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setTypeFilter(opt.id);
                      setTypeMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition ${
                      isSelected
                        ? 'bg-[#f5c518]/18 text-[#facc15]'
                        : 'text-zinc-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      {opt.id === 'daily' && <Flame className="w-3.5 h-3.5 text-[#facc15] shrink-0" />}
                      <span className="truncate">{t(opt.labelKey)}</span>
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#facc15] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Visual Judging Criteria Rubric (hidden when strictly filtering Daily Streak feed-only view) */}
      {typeFilter !== 'daily' && (
        <div className="bg-[#111114] rounded-2xl p-3 border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-zinc-200">{t('judgingCriteria')}</span>
            <span className="flex items-center gap-1 text-[#facc15]/90 font-semibold tabular-nums">
              <ShieldCheck className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
              <span>{t('blindJury')}</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <span>40</span>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {criteria.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center text-center bg-white/[0.03] border border-white/[0.07] rounded-xl py-2 px-1 gap-1"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#f5c518]/12 text-[#facc15] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-semibold text-zinc-200 leading-tight line-clamp-1">
                    {item.label}
                  </span>
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden mt-0.5">
                    <div className="h-full w-full bg-[#f5c518]/75 rounded-full" />
                  </div>
                  <span className="text-[9.5px] font-bold text-[#facc15]/85 tabular-nums">
                    {item.pts}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Simplified Visual Contest & Daily Streak Cards */}
      <div className="space-y-3">
        {filteredContests.map(c => {
          const isActive = c.status === 'Active';
          const isDaily = !!c.isDailyStreak;
          const visualMeta = CONTEST_VISUAL_META[c.id];
          const displayTitle = visualMeta ? t(visualMeta.titleKey) : c.title;
          const typeLabel = visualMeta?.typeKey ? t(visualMeta.typeKey) : '';
          const visualRules = visualMeta?.rules || [
            { icon: Grid3x3, labelKey: 'ruleDiamondDots' },
            { icon: KnotLoopIcon, labelKey: 'ruleClosedLoops' }
          ];
          const shortDeadline = formatShortDate(c.deadline, lang);

          return (
            <div
              key={c.id}
              className={`rounded-2xl p-3.5 border transition space-y-3 ${
                isDaily
                  ? 'bg-gradient-to-br from-[#16130b] via-[#111114] to-[#111114] border-[#f5c518]/35'
                  : 'bg-[#111114] border-white/10 hover:border-[#f5c518]/35'
              }`}
            >
              {/* Top Row: Clean Unboxed Status · Type · Date & Prize/Streak */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`font-bold whitespace-nowrap ${
                      isDaily
                        ? 'text-[#facc15]'
                        : isActive
                        ? 'text-emerald-400'
                        : c.status === 'Judging'
                        ? 'text-[#facc15]'
                        : 'text-zinc-400'
                    }`}
                  >
                    {getStatusLabel(c)}
                  </span>
                  {typeLabel && !isDaily && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-[11px] text-zinc-400 truncate">{typeLabel}</span>
                    </>
                  )}
                  {shortDeadline && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 tabular-nums shrink-0">
                        <Calendar className="w-3 h-3 text-zinc-500 shrink-0" />
                        {shortDeadline}
                      </span>
                    </>
                  )}
                </div>

                {isDaily ? (
                  <span className="font-bold text-[#facc15] flex items-center gap-1 shrink-0 tabular-nums">
                    <Flame className="w-3.5 h-3.5 text-[#f5c518]" />
                    <span>
                      {streakCount > 0 ? `${streakCount} ${t('dayStreak')}` : t('keepStreakAlive')}
                    </span>
                  </span>
                ) : (
                  <span className="font-bold text-[#facc15] flex items-center gap-1 shrink-0 tabular-nums">
                    <Trophy className="w-3.5 h-3.5 text-[#f5c518]" />
                    <span>{c.totalPrize}</span>
                  </span>
                )}
              </div>

              {/* Clean Title */}
              <h3 className="text-[15px] font-bold font-serif text-zinc-50 leading-snug">
                {displayTitle}
              </h3>

              {/* 7-Day Visual Rolling Streak Bar for Daily Streak Card */}
              {isDaily && weekDays.length > 0 && (
                <div className="flex items-center justify-between gap-1.5 bg-white/[0.03] border border-white/[0.07] rounded-xl px-2.5 py-2">
                  <div className="flex items-center gap-1.5 flex-1 justify-between">
                    {weekDays.map(day => (
                      <div key={day.dateKey} className="flex flex-col items-center gap-1">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition ${
                            day.completed
                              ? 'bg-[#f5c518] text-black'
                              : day.isToday
                              ? 'border border-dashed border-[#facc15]/70 text-[#facc15]'
                              : 'bg-white/[0.06] text-zinc-500'
                          }`}
                        >
                          {day.completed ? <Check className="w-3 h-3 stroke-[3]" /> : day.dayLetter}
                        </span>
                      </div>
                    ))}
                  </div>
                  <span className="text-[10.5px] font-semibold text-zinc-300 pl-2 border-l border-white/10 whitespace-nowrap shrink-0">
                    {postedToday ? t('postedToday') : t('startStreak')}
                  </span>
                </div>
              )}

              {/* Visual Rules Icon Grid */}
              <div
                className={`grid gap-1.5 ${
                  visualRules.length === 4
                    ? 'grid-cols-4'
                    : visualRules.length === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-2'
                }`}
              >
                {visualRules.map((rule, idx) => {
                  const RuleIcon = rule.icon;
                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center justify-center text-center gap-1 py-2 px-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                    >
                      <RuleIcon className="w-4 h-4 text-[#facc15]/90 shrink-0" />
                      <span className="text-[10px] font-semibold text-zinc-300 leading-tight line-clamp-1">
                        {t(rule.labelKey)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Compact Action Row */}
              <div className="flex items-center gap-2 pt-2.5 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onSelectContest(c.id)}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#18181c] hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-semibold text-center transition tabular-nums whitespace-nowrap"
                >
                  {isDaily ? `${t('navFeed')} (${c.entriesCount})` : `${t('entries')} (${c.entriesCount})`}
                </button>
                {isActive && (
                  <button
                    type="button"
                    onClick={() => onEnterContest(c.id)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#f5c518] hover:bg-[#fde047] text-black text-xs font-bold text-center transition flex items-center justify-center gap-1 active:scale-[0.98] whitespace-nowrap"
                  >
                    <span>{isDaily ? t('postDailyMuggu') : t('enterBtn')}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
