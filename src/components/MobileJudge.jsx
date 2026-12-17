import React, { useState } from 'react';
import { Award, Check, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../utils/i18n.jsx';

export default function MobileJudge({ entries, onUpdateEntryScore }) {
  const { t } = useLanguage();
  const judgeableEntries = entries.filter(e => !e.isDailyStreak && e.contestId !== 'daily-streak');
  const [selectedEntryId, setSelectedEntryId] = useState(judgeableEntries[0]?.id || null);
  const selectedEntry = judgeableEntries.find(e => e.id === selectedEntryId) || judgeableEntries[0];

  const [symmetry, setSymmetry] = useState(selectedEntry?.juryScore?.symmetry || 9.0);
  const [precision, setPrecision] = useState(selectedEntry?.juryScore?.precision || 9.0);
  const [colorHarmony, setColorHarmony] = useState(selectedEntry?.juryScore?.colorHarmony || 9.0);
  const [creativity, setCreativity] = useState(selectedEntry?.juryScore?.creativity || 9.0);
  const [winnerTitle, setWinnerTitle] = useState(selectedEntry?.isWinner || '');
  const [saved, setSaved] = useState(false);

  const handleSelect = (e) => {
    setSelectedEntryId(e.id);
    setSymmetry(e.juryScore?.symmetry || 9.0);
    setPrecision(e.juryScore?.precision || 9.0);
    setColorHarmony(e.juryScore?.colorHarmony || 9.0);
    setCreativity(e.juryScore?.creativity || 9.0);
    setWinnerTitle(e.isWinner || '');
    setSaved(false);
  };

  const total = (
    parseFloat(symmetry) +
    parseFloat(precision) +
    parseFloat(colorHarmony) +
    parseFloat(creativity)
  ).toFixed(1);

  const handleSave = () => {
    if (!selectedEntry) return;
    onUpdateEntryScore(
      selectedEntry.id,
      {
        symmetry: parseFloat(symmetry),
        precision: parseFloat(precision),
        colorHarmony: parseFloat(colorHarmony),
        creativity: parseFloat(creativity),
        total: parseFloat(total)
      },
      winnerTitle
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const getAnonymousId = (id) => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash << 5) - hash + id.charCodeAt(i);
      hash |= 0;
    }
    return `ID-${Math.abs((hash % 9000) + 1000)}`;
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Zero Bias Notice */}
      <div className="bg-[#111114] border border-[#f5c518]/25 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-zinc-300">
        <ShieldCheck className="w-4 h-4 text-[#facc15] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#facc15]">{t('zeroBiasTitle')}</span> {t('zeroBiasDesc')}
        </div>
      </div>

      {/* Horizontal thumbnail selector */}
      <div className="flex items-center gap-2.5 overflow-x-auto py-1 scrollbar-none">
        {judgeableEntries.map(e => {
          const isSelected = selectedEntry?.id === e.id;
          return (
            <div
              key={e.id}
              onClick={() => handleSelect(e)}
              className={`shrink-0 w-16 h-16 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-[#111114] ${
                isSelected ? 'border-[#f5c518] scale-105 shadow-md shadow-[#f5c518]/15' : 'border-white/10 opacity-55 hover:opacity-80'
              }`}
            >
              <img
                src={e.imageUrl}
                alt={e.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(ev) => {
                  ev.target.onerror = null;
                  ev.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Selected Entry Card */}
      {selectedEntry && (
        <div className="bg-[#111114] rounded-3xl p-5 border border-white/10 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#facc15]/85 mb-0.5 tabular-nums">
                {t('contestant')} {getAnonymousId(selectedEntry.id)} · {t('blindReview')}
              </div>
              <h3 className="text-base font-bold font-serif text-zinc-50 leading-snug">{selectedEntry.title}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{selectedEntry.dotSpec} · {selectedEntry.category}</p>
            </div>
            <div className="text-right shrink-0 tabular-nums">
              <div className="text-lg font-extrabold text-[#facc15] leading-none">{total}</div>
              <div className="text-[10px] text-zinc-500 font-medium mt-0.5">{t('outOf40')}</div>
            </div>
          </div>

          {/* Artwork preview */}
          <div className="rounded-2xl overflow-hidden aspect-video bg-black border border-white/10">
            <img
              src={selectedEntry.imageUrl}
              alt={selectedEntry.title}
              className="w-full h-full object-contain"
              onError={(ev) => {
                ev.target.onerror = null;
                ev.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
              }}
            />
          </div>

          {/* 4 Official Judging Criteria Sliders */}
          <div className="space-y-3.5 pt-1">
            <div>
              <div className="flex justify-between text-xs font-medium text-zinc-200 mb-1.5">
                <span>{t('judgeSymmetry')}</span>
                <span className="font-bold text-[#facc15] tabular-nums">{symmetry}</span>
              </div>
              <input
                type="range"
                min="5"
                max="10"
                step="0.1"
                value={symmetry}
                onChange={e => setSymmetry(e.target.value)}
                className="w-full accent-[#f5c518]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-zinc-200 mb-1.5">
                <span>{t('judgePrecision')}</span>
                <span className="font-bold text-[#facc15] tabular-nums">{precision}</span>
              </div>
              <input
                type="range"
                min="5"
                max="10"
                step="0.1"
                value={precision}
                onChange={e => setPrecision(e.target.value)}
                className="w-full accent-[#f5c518]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-zinc-200 mb-1.5">
                <span>{t('judgeColor')}</span>
                <span className="font-bold text-[#facc15] tabular-nums">{colorHarmony}</span>
              </div>
              <input
                type="range"
                min="5"
                max="10"
                step="0.1"
                value={colorHarmony}
                onChange={e => setColorHarmony(e.target.value)}
                className="w-full accent-[#f5c518]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-zinc-200 mb-1.5">
                <span>{t('judgeCreativity')}</span>
                <span className="font-bold text-[#facc15] tabular-nums">{creativity}</span>
              </div>
              <input
                type="range"
                min="5"
                max="10"
                step="0.1"
                value={creativity}
                onChange={e => setCreativity(e.target.value)}
                className="w-full accent-[#f5c518]"
              />
            </div>
          </div>

          {/* Award Selection */}
          <div className="pt-1">
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
              {t('conferAward')}
            </label>
            <select
              value={winnerTitle}
              onChange={e => setWinnerTitle(e.target.value)}
              className="w-full bg-[#18181c] border border-white/10 text-xs font-medium rounded-xl p-3 outline-none text-zinc-100 focus:border-[#f5c518]"
            >
              <option value="" className="bg-[#111114]">{t('noAward')}</option>
              <option value="Gold Winner" className="bg-[#111114]">{t('goldPrize')}</option>
              <option value="Silver Winner" className="bg-[#111114]">{t('silverPrize')}</option>
              <option value="Bronze Honor" className="bg-[#111114]">{t('bronzePrize')}</option>
              <option value="Best Brahma Mudi" className="bg-[#111114]">{t('bestKnot')}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 rounded-xl bg-[#f5c518] hover:bg-[#fde047] text-black font-bold text-xs transition flex items-center justify-center gap-1.5 active:scale-98 shadow-sm shadow-[#f5c518]/15"
          >
            {saved ? <Check className="w-4 h-4 text-black" /> : <Award className="w-4 h-4 text-black" />}
            <span>{saved ? t('scoreRecorded') : t('submitScorecard')}</span>
          </button>
        </div>
      )}
    </div>
  );
}
