import React from 'react';
import {
  X,
  MapPin,
  Award,
  Trophy,
  Flame,
  Grid,
  Palette
} from 'lucide-react';

export default function EntryDetailModal({
  entry,
  contest,
  hasVoted,
  onVote,
  onClose
}) {
  if (!entry) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 my-8 flex flex-col md:flex-row relative animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="md:w-1/2 bg-stone-900 relative flex items-center justify-center min-h-[320px] md:min-h-full">
          <img
            src={entry.imageUrl}
            alt={entry.title}
            className="w-full h-full object-contain max-h-[550px]"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
            }}
          />
          {entry.isWinner && (
            <div className="absolute top-4 left-4 bg-amber-400 text-stone-950 text-xs font-black px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
              <Trophy className="w-4 h-4 fill-stone-950" />
              {entry.isWinner}
            </div>
          )}
        </div>

        <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between space-y-6 max-h-[85vh] overflow-y-auto">
          <div>
            {contest && (
              <div className="text-xs font-bold uppercase tracking-wider text-orange-700 bg-orange-50 px-3 py-1 rounded-xl w-fit mb-3">
                {contest.title}
              </div>
            )}

            <h2 className="text-2xl font-bold font-serif text-stone-900">{entry.title}</h2>
            {entry.titleTelugu && (
              <p className="text-sm font-medium text-amber-800 mt-0.5">{entry.titleTelugu}</p>
            )}

            <div className="flex items-center gap-3 text-xs text-stone-500 mt-2.5 pb-3 border-b border-stone-100">
              <span className="font-semibold text-stone-800">{entry.artistName}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" /> {entry.location}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                <div className="text-[10px] uppercase font-bold text-stone-400 flex items-center gap-1">
                  <Grid className="w-3 h-3 text-orange-600" /> Dot Grid Spec
                </div>
                <div className="text-xs font-bold text-stone-800 mt-0.5">{entry.dotSpec}</div>
              </div>

              <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                <div className="text-[10px] uppercase font-bold text-stone-400 flex items-center gap-1">
                  <Palette className="w-3 h-3 text-amber-600" /> Category
                </div>
                <div className="text-xs font-bold text-stone-800 mt-0.5">{entry.category}</div>
              </div>
            </div>

            {entry.materialsUsed && (
              <div className="mt-3 text-xs text-stone-600">
                <span className="font-semibold text-stone-800">Materials: </span>
                {entry.materialsUsed}
              </div>
            )}

            <div className="mt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">Story & Significance</h4>
              <p className="text-stone-700 text-xs sm:text-sm leading-relaxed bg-amber-50/50 p-3 rounded-2xl border border-amber-100">
                {entry.description}
              </p>
            </div>

            {entry.juryScore && (
              <div className="mt-5 p-4 rounded-2xl bg-stone-900 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wider">
                    <Award className="w-4 h-4 text-amber-400" /> Official Jury Scorecard
                  </div>
                  <div className="text-lg font-black text-amber-300">
                    {entry.juryScore.total.toFixed(1)} <span className="text-xs text-stone-400 font-normal">/ 40</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="flex justify-between text-stone-300 text-[11px] mb-0.5">
                      <span>Symmetry & Balance</span>
                      <span className="font-bold text-amber-200">{entry.juryScore.symmetry}</span>
                    </div>
                    <div className="w-full bg-stone-800 rounded-full h-1.5">
                      <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${entry.juryScore.symmetry * 10}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-stone-300 text-[11px] mb-0.5">
                      <span>Dot Precision & Loops</span>
                      <span className="font-bold text-amber-200">{entry.juryScore.precision}</span>
                    </div>
                    <div className="w-full bg-stone-800 rounded-full h-1.5">
                      <div className="bg-orange-400 h-1.5 rounded-full" style={{ width: `${entry.juryScore.precision * 10}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-stone-300 text-[11px] mb-0.5">
                      <span>Color / Kaavi Tradition</span>
                      <span className="font-bold text-amber-200">{entry.juryScore.colorHarmony}</span>
                    </div>
                    <div className="w-full bg-stone-800 rounded-full h-1.5">
                      <div className="bg-red-400 h-1.5 rounded-full" style={{ width: `${entry.juryScore.colorHarmony * 10}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-stone-300 text-[11px] mb-0.5">
                      <span>Originality & Narrative</span>
                      <span className="font-bold text-amber-200">{entry.juryScore.creativity}</span>
                    </div>
                    <div className="w-full bg-stone-800 rounded-full h-1.5">
                      <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: `${entry.juryScore.creativity * 10}%` }} />
                    </div>
                  </div>
                </div>

                {entry.juryScore.notes && (
                  <p className="text-[11px] text-stone-300 italic pt-1 border-t border-stone-800">
                    "{entry.juryScore.notes}"
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
            <button
              onClick={() => onVote(entry.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-bold transition shadow-sm ${
                hasVoted
                  ? 'bg-red-600 text-white shadow-red-600/30'
                  : 'bg-stone-900 hover:bg-stone-800 text-white'
              }`}
            >
              <Flame className={`w-4 h-4 ${hasVoted ? 'fill-white' : 'text-orange-400'}`} />
              <span>{hasVoted ? 'Voted with Harathi!' : 'Cast Vote (హారతి)'}</span>
              <span className="ml-1 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {entry.votes || 0}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
