import React, { useState } from 'react';
import { Heart, Trophy, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../utils/i18n.jsx';

export default function MobileFeed({
  entries,
  contests,
  userVotes,
  onVote,
  onSelectEntry,
  selectedContestId,
  onClearContestFilter
}) {
  const { t } = useLanguage();
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = [
    { id: 'All', label: t('catAll') },
    { id: 'Daily Streak', label: t('catDaily') },
    { id: 'Sikku / Melikalu', label: t('catSikku') },
    { id: 'Chukkala Muggu', label: t('catChukkala') },
    { id: 'Ratham / Chariot', label: t('catRatham') },
    { id: 'Digital', label: t('catDigital') },
    { id: 'Freehand', label: t('catFreehand') }
  ];

  const filteredEntries = entries.filter(e => {
    const matchesContest = !selectedContestId || e.contestId === selectedContestId;
    const isDaily = e.isDailyStreak || e.contestId === 'daily-streak' || e.category === 'Daily Streak';
    const matchesCat =
      categoryFilter === 'All' ||
      (categoryFilter === 'Daily Streak'
        ? isDaily
        : (e.category || '').toLowerCase().includes(categoryFilter.toLowerCase().split('/')[0].trim()));
    return matchesContest && matchesCat;
  });

  const handleVote = (e, entryId) => {
    e.stopPropagation();
    onVote(entryId);

    try {
      const rect = e.target.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { x, y },
        colors: ['#f5c518', '#fde047', '#f59e0b', '#ffffff']
      });
    } catch (_) {}
  };

  const selectedContest = contests.find(c => c.id === selectedContestId);

  return (
    <div className="space-y-4 pb-24">
      {/* Contest filter banner if filtered */}
      {selectedContest && (
        <div className="flex items-center justify-between bg-[#111114] border border-[#f5c518]/30 px-3.5 py-2.5 rounded-xl text-xs text-zinc-200">
          <span className="truncate font-medium">
            {selectedContest.isDailyStreak ? t('dailyStreak') : t('contestLabel')}:{' '}
            <strong className="text-[#facc15]">{selectedContest.title}</strong>
          </span>
          <button
            type="button"
            onClick={onClearContestFilter}
            className="text-[#facc15] hover:text-[#fde047] font-bold ml-3 underline text-[11px] whitespace-nowrap shrink-0"
          >
            {t('showAll')}
          </button>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryFilter(cat.id)}
            className={`text-xs px-3.5 py-2 rounded-xl font-semibold transition shrink-0 whitespace-nowrap flex items-center gap-1.5 ${
              categoryFilter === cat.id
                ? 'bg-[#f5c518] text-black font-bold'
                : 'bg-[#111114] text-zinc-400 hover:text-zinc-100 border border-white/10'
            }`}
          >
            {cat.id === 'Daily Streak' && (
              <Flame
                className={`w-3.5 h-3.5 shrink-0 ${
                  categoryFilter === cat.id ? 'text-black' : 'text-[#facc15]'
                }`}
              />
            )}
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Feed Cards */}
      <div className="space-y-4">
        {filteredEntries.map(entry => {
          const hasVoted = !!userVotes[entry.id];
          const isDaily = entry.isDailyStreak || entry.contestId === 'daily-streak';

          return (
            <div
              key={entry.id}
              onClick={() => onSelectEntry(entry)}
              className="bg-[#111114] rounded-2xl overflow-hidden border border-white/10 hover:border-[#f5c518]/35 cursor-pointer active:scale-[0.99] transition-all"
            >
              {/* Card Header: Artist info & clean unboxed dot/streak metadata */}
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-100 truncate">{entry.artistName}</h4>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {entry.location} <span aria-hidden="true">·</span> {entry.dotSpec}
                  </p>
                </div>
                {isDaily && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#facc15] shrink-0 tabular-nums">
                    <Flame className="w-3.5 h-3.5 text-[#f5c518] shrink-0" />
                    <span>{entry.streakDay ? `${entry.streakDay}d` : t('statusOngoing')}</span>
                  </span>
                )}
              </div>

              {/* Artwork Image Frame */}
              <div className="relative aspect-square bg-[#09090b] overflow-hidden">
                <img
                  src={entry.imageUrl}
                  alt={entry.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
                  }}
                />
                {entry.isWinner && (
                  <div className="absolute top-3 left-3 bg-[#f5c518] text-black text-[10px] font-extrabold px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1">
                    <Trophy className="w-3 h-3 fill-black" />
                    <span>{entry.isWinner}</span>
                  </div>
                )}
              </div>

              {/* Card Footer: Title, Vote, and Description */}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold font-serif text-zinc-50 truncate">
                    {entry.title}
                  </h3>

                  {/* Vote Button */}
                  <button
                    type="button"
                    onClick={(e) => handleVote(e, entry.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition active:scale-90 shrink-0 tabular-nums ${
                      hasVoted
                        ? 'bg-[#f5c518]/15 text-[#facc15] border border-[#f5c518]/45'
                        : 'bg-[#18181c] hover:bg-white/10 text-zinc-300 border border-white/10'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${hasVoted ? 'fill-[#f5c518] text-[#f5c518]' : 'text-zinc-400'}`} />
                    <span>{entry.votes || 0}</span>
                  </button>
                </div>

                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {entry.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
