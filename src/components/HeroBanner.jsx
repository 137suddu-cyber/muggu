import React from 'react';
import { Sparkles, Trophy, Award, Users, Palette } from 'lucide-react';

export default function HeroBanner({
  onExploreContests,
  onOpenStudio,
  stats
}) {
  return (
    <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-amber-900 via-orange-950 to-stone-950 text-white shadow-2xl border border-amber-600/30">
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 px-6 sm:px-10 py-10 sm:py-14 max-w-5xl">
        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-orange-500/10 border border-amber-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-300 tracking-wider uppercase mb-5 backdrop-blur-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          Dhanurmasam & Sankranti Mahotsavam 2026
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight leading-tight sm:leading-none text-amber-50">
          The Cultural Arena for <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-orange-400">Muggu & Rangoli</span> Contests
        </h1>

        <p className="mt-4 text-base sm:text-lg text-amber-100/80 max-w-2xl font-light leading-relaxed">
          From ancient single-line <strong>Brahma Mudi</strong> knots and <strong>Chukkalu</strong> (dot grids) to grand festival Rathams and colorful floral rangolis. Celebrate floor art mastery, compete for state honors, and win prestigious prizes.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <button
            onClick={onExploreContests}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-orange-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base"
          >
            <Trophy className="w-4 h-4" /> Browse Active Contests
          </button>

          <button
            onClick={onOpenStudio}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white font-semibold px-5 py-3.5 rounded-2xl border border-white/20 transition-all backdrop-blur-xs text-sm sm:text-base"
          >
            <Palette className="w-4 h-4 text-amber-300" /> Try Digital Muggu Studio
          </button>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-amber-100">{stats.activeContests}</div>
              <div className="text-xs text-amber-200/70 font-medium">Active Contests</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-300">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-amber-100">{stats.totalPrizePool}</div>
              <div className="text-xs text-amber-200/70 font-medium">Prize Pool</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-amber-100">{stats.totalEntries}</div>
              <div className="text-xs text-amber-200/70 font-medium">Submissions</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-amber-100">{stats.totalVotes}+</div>
              <div className="text-xs text-amber-200/70 font-medium">Community Votes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
