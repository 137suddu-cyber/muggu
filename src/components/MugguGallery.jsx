import React, { useState } from 'react';
import {
  Flame,
  Award,
  MapPin,
  Sparkles,
  Trophy,
  Grid
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MUGGU_CATEGORIES } from '../data/mockData';

export default function MugguGallery({
  entries,
  contests,
  userVotes,
  onVote,
  onSelectEntry,
  selectedContestId,
  onSelectContestFilter
}) {
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [sortBy, setSortBy] = useState('votes');

  const handleVoteClick = (e, entryId) => {
    e.stopPropagation();
    onVote(entryId);

    try {
      const rect = e.target.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { x, y },
        colors: ['#f59e0b', '#dc2626', '#fbbf24', '#ffffff']
      });
    } catch (_) {}
  };

  const filteredEntries = entries.filter(entry => {
    const matchesContest = !selectedContestId || selectedContestId === 'all' || entry.contestId === selectedContestId;
    const matchesCategory = selectedCategory === 'All Categories' || entry.category === selectedCategory;
    return matchesContest && matchesCategory;
  });

  const sortedEntries = [...filteredEntries].sort((a, b) => {
    if (sortBy === 'votes') {
      return (b.votes || 0) - (a.votes || 0);
    } else if (sortBy === 'jury') {
      const scoreA = a.juryScore ? a.juryScore.total : 0;
      const scoreB = b.juryScore ? b.juryScore.total : 0;
      return scoreB - scoreA;
    } else {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold font-serif text-stone-900">Muggu Exhibition & Public Voting</h2>
            <p className="text-stone-600 text-sm mt-0.5">Celebrate exquisite floor artistry. Cast your daily <em>Harathi / Vote</em> for your favorite designs!</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-stone-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-800 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="votes">🔥 Most Loved / Votes</option>
              <option value="jury">⭐ Top Jury Score</option>
              <option value="recent">🕒 Recently Submitted</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100">
          <select
            value={selectedContestId || 'all'}
            onChange={e => onSelectContestFilter(e.target.value === 'all' ? null : e.target.value)}
            className="bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950 rounded-xl px-3 py-1.5 outline-none"
          >
            <option value="all">🏆 All Contests</option>
            {contests.map(c => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>

          {MUGGU_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                selectedCategory === cat
                  ? 'bg-orange-600 text-white font-bold shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {sortedEntries.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300">
          <Sparkles className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-stone-800">No submissions found</h3>
          <p className="text-stone-500 text-sm mt-1">Be the first to enter a magnificent Muggu in this category!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedEntries.map(entry => {
            const hasVoted = !!userVotes[entry.id];

            return (
              <div
                key={entry.id}
                onClick={() => onSelectEntry(entry)}
                className="bg-white rounded-3xl overflow-hidden border border-stone-200 hover:border-orange-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer group"
              >
                <div className="relative aspect-4/3 bg-stone-100 overflow-hidden">
                  <img
                    src={entry.imageUrl}
                    alt={entry.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-black/20 opacity-80 group-hover:opacity-60 transition-opacity" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="bg-black/60 backdrop-blur-md text-amber-200 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1">
                      <Grid className="w-3 h-3 text-amber-400" />
                      {entry.dotSpec}
                    </span>

                    {entry.isWinner && (
                      <span className="bg-amber-400 text-stone-950 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md flex items-center gap-1">
                        <Trophy className="w-3 h-3 fill-stone-950" />
                        {entry.isWinner}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300">
                      {entry.category}
                    </span>
                    <h3 className="text-base font-bold font-serif leading-tight drop-shadow-sm truncate">
                      {entry.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-semibold text-stone-800">{entry.artistName}</span>
                      <span className="flex items-center gap-1 text-[11px]">
                        <MapPin className="w-3 h-3 text-stone-400" /> {entry.location}
                      </span>
                    </div>

                    <p className="text-stone-600 text-xs mt-2 line-clamp-2 leading-relaxed">
                      {entry.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    {entry.juryScore ? (
                      <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        <span className="text-xs font-bold text-amber-900">
                          {entry.juryScore.total.toFixed(1)} <span className="text-[10px] text-amber-700">/ 40</span>
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-400 font-medium">Pending Jury Review</span>
                    )}

                    <button
                      onClick={(e) => handleVoteClick(e, entry.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                        hasVoted
                          ? 'bg-red-500 text-white shadow-red-500/25 scale-105'
                          : 'bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-red-600'
                      }`}
                      title={hasVoted ? 'You celebrated this Muggu!' : 'Cast your vote with Harathi!'}
                    >
                      <Flame className={`w-3.5 h-3.5 ${hasVoted ? 'fill-white text-white' : 'text-orange-500'}`} />
                      <span>{entry.votes || 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
