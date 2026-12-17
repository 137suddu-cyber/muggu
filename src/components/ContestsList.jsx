import React, { useState } from 'react';
import {
  Trophy,
  Award,
  Users,
  Sparkles,
  Info
} from 'lucide-react';

export default function ContestsList({
  contests,
  onSelectContest,
  onEnterContest,
  onViewEntries
}) {
  const [filter, setFilter] = useState('All');

  const filteredContests = contests.filter(c => {
    if (filter === 'All') return true;
    return c.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-serif text-stone-900">Muggu Competitions (ముగ్గుల పోటీలు)</h2>
          <p className="text-stone-600 text-sm mt-0.5">Explore state & national level floor art tournaments, deadlines, and prize guidelines.</p>
        </div>

        <div className="flex items-center gap-1.5 bg-stone-100 p-1.5 rounded-2xl border border-stone-200 text-xs font-semibold">
          {['All', 'Active', 'Judging', 'Completed'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3.5 py-1.5 rounded-xl transition ${
                filter === status
                  ? 'bg-white text-orange-700 shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredContests.map(contest => {
          const isActive = contest.status === 'Active';
          const isJudging = contest.status === 'Judging';

          return (
            <div
              key={contest.id}
              className="bg-white rounded-3xl overflow-hidden border border-stone-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
            >
              <div className={`p-6 bg-gradient-to-r ${contest.coverGradient} text-white relative overflow-hidden`}>
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-amber-200 tracking-wider uppercase flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> {contest.edition}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase ${
                      isActive
                        ? 'bg-emerald-500/90 text-white'
                        : isJudging
                          ? 'bg-amber-400 text-stone-900'
                          : 'bg-stone-800 text-stone-300'
                    }`}>
                      {contest.status}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold font-serif leading-snug">{contest.title}</h3>
                  <p className="text-amber-100/90 text-sm font-medium mt-0.5">{contest.titleTelugu}</p>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-orange-800 bg-orange-50 px-3 py-1.5 rounded-xl w-fit mb-3">
                    <Award className="w-3.5 h-3.5 text-orange-600" />
                    <span>Theme: {contest.theme}</span>
                  </div>

                  <p className="text-stone-600 text-sm line-clamp-2 leading-relaxed">
                    {contest.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {contest.categories.map((cat, i) => (
                      <span key={i} className="text-[11px] font-medium bg-stone-100 text-stone-700 px-2.5 py-1 rounded-lg">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-4">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <div className="flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-600" />
                      <span className="font-semibold text-stone-800">Prize Pool:</span> {contest.totalPrize}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-stone-400" />
                      <span>{contest.entriesCount} Submissions</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => onViewEntries(contest.id)}
                      className="flex-1 py-2.5 px-3 rounded-xl border border-stone-200 hover:border-orange-500 hover:bg-orange-50 text-stone-700 hover:text-orange-900 text-xs font-semibold transition text-center"
                    >
                      View Gallery ({contest.entriesCount})
                    </button>

                    {isActive ? (
                      <button
                        onClick={() => onEnterContest(contest.id)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-200" /> Enter Now
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectContest(contest)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition flex items-center justify-center gap-1"
                      >
                        <Info className="w-3.5 h-3.5" /> Details & Rules
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
