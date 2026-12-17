import React from 'react';
import { X, Heart, MapPin, Award, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../utils/i18n.jsx';

export default function MobileEntryDetail({ entry, hasVoted, onVote, onClose }) {
  const { t } = useLanguage();
  if (!entry) return null;

  const handleVote = () => {
    onVote(entry.id);
    try {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#f5c518', '#fde047', '#f59e0b', '#ffffff']
      });
    } catch (_) {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#111114] border-t sm:border border-white/15 w-full max-w-md max-h-[90vh] rounded-t-3xl sm:rounded-3xl overflow-y-auto overflow-x-hidden shadow-2xl flex flex-col animate-in slide-in-from-bottom duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Top bar with close */}
        <div className="sticky top-0 z-10 bg-black/35 backdrop-blur-xl px-4 py-3 flex items-center justify-between border-b border-white/10">
          <div className="text-xs font-medium text-[#facc15]">
            {entry.dotSpec}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 text-zinc-200 flex items-center justify-center"
            aria-label="Close detail"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Image */}
        <div className="aspect-square bg-black relative">
          <img
            src={entry.imageUrl}
            alt={entry.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
            }}
          />
          {entry.isWinner && (
            <div className="absolute top-3 left-3 bg-[#f5c518] text-black text-xs font-extrabold px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 fill-black" />
              <span>{entry.isWinner}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div>
            <h2 className="text-xl font-bold font-serif text-zinc-50">{entry.title}</h2>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-1">
              <span className="font-semibold text-zinc-200">{entry.artistName}</span>
              <span aria-hidden="true">·</span>
              <MapPin className="w-3 h-3 text-zinc-500" />
              <span>{entry.location}</span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-zinc-300 leading-relaxed pt-3 border-t border-white/10">
            {entry.description}
          </p>

          {/* Jury score row if available */}
          {entry.juryScore && (
            <div className="flex items-center justify-between bg-[#18181c] border border-[#f5c518]/25 px-3.5 py-2.5 rounded-xl text-xs">
              <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#facc15]" /> {t('officialJuryScore')}
              </span>
              <span className="font-bold text-[#facc15] tabular-nums">{entry.juryScore.total.toFixed(1)} / 40</span>
            </div>
          )}

          {/* Big Vote Action */}
          <button
            type="button"
            onClick={handleVote}
            className={`w-full py-3 rounded-2xl font-bold text-sm transition flex items-center justify-center gap-2 active:scale-98 tabular-nums ${
              hasVoted
                ? 'bg-[#f5c518]/15 text-[#facc15] border border-[#f5c518]/45'
                : 'bg-[#f5c518] hover:bg-[#fde047] text-black'
            }`}
          >
            <Heart className={`w-4 h-4 ${hasVoted ? 'fill-[#f5c518] text-[#f5c518]' : 'text-black'}`} />
            <span>{hasVoted ? t('celebrated') : t('voteForMuggu')}</span>
            <span className="opacity-75">· {entry.votes || 0}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
