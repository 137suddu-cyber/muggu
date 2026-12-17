import React, { useState } from 'react';
import {
  Gavel,
  CheckCircle2,
  Sliders,
  MessageSquare
} from 'lucide-react';

export default function JuryRoom({ entries, onUpdateEntryScore }) {
  const [selectedEntryId, setSelectedEntryId] = useState(entries[0] ? entries[0].id : null);
  const selectedEntry = entries.find(e => e.id === selectedEntryId) || entries[0];

  const [symmetry, setSymmetry] = useState(selectedEntry?.juryScore?.symmetry || 9.0);
  const [precision, setPrecision] = useState(selectedEntry?.juryScore?.precision || 9.0);
  const [colorHarmony, setColorHarmony] = useState(selectedEntry?.juryScore?.colorHarmony || 9.0);
  const [creativity, setCreativity] = useState(selectedEntry?.juryScore?.creativity || 9.0);
  const [notes, setNotes] = useState(selectedEntry?.juryScore?.notes || '');
  const [winnerTitle, setWinnerTitle] = useState(selectedEntry?.isWinner || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSelectEntry = (entry) => {
    setSelectedEntryId(entry.id);
    setSymmetry(entry.juryScore?.symmetry || 9.0);
    setPrecision(entry.juryScore?.precision || 9.0);
    setColorHarmony(entry.juryScore?.colorHarmony || 9.0);
    setCreativity(entry.juryScore?.creativity || 9.0);
    setNotes(entry.juryScore?.notes || '');
    setWinnerTitle(entry.isWinner || '');
    setSavedSuccess(false);
  };

  const totalScore = (
    parseFloat(symmetry) +
    parseFloat(precision) +
    parseFloat(colorHarmony) +
    parseFloat(creativity)
  ).toFixed(1);

  const handleSaveScore = () => {
    if (!selectedEntry) return;

    const updatedScore = {
      symmetry: parseFloat(symmetry),
      precision: parseFloat(precision),
      colorHarmony: parseFloat(colorHarmony),
      creativity: parseFloat(creativity),
      total: parseFloat(totalScore),
      notes
    };

    onUpdateEntryScore(selectedEntry.id, updatedScore, winnerTitle);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-600/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-amber-500/20 px-3 py-1 rounded-full text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">
            <Gavel className="w-3.5 h-3.5" /> Official Adjudication Chamber • న్యాయనిర్ణేతల వేదిక
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif">Muggu Contest Jury Evaluation Room</h1>
          <p className="text-stone-300 text-sm mt-1 max-w-2xl font-light">
            Score participant floor art submissions on geometric symmetry, dot discipline, line continuity, color harmony, and cultural originality.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-3xl p-5 border border-stone-200/90 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">
            Contest Submissions ({entries.length})
          </h3>

          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {entries.map(entry => {
              const isSelected = selectedEntry?.id === entry.id;
              const hasScore = !!entry.juryScore;

              return (
                <div
                  key={entry.id}
                  onClick={() => handleSelectEntry(entry)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-amber-50 border-orange-500 ring-2 ring-orange-200 shadow-sm'
                      : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <img
                    src={entry.imageUrl}
                    alt={entry.title}
                    className="w-13 h-13 rounded-xl object-cover shrink-0 border border-stone-200"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-stone-900 truncate">{entry.title}</h4>
                    <p className="text-[11px] text-stone-500 truncate">{entry.artistName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-semibold text-orange-700 bg-orange-100/70 px-1.5 py-0.5 rounded">
                        {entry.category}
                      </span>
                      {hasScore ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" /> {entry.juryScore.total.toFixed(1)}/40
                        </span>
                      ) : (
                        <span className="text-[10px] text-stone-400 font-medium">Unscored</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {selectedEntry ? (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-full sm:w-48 aspect-square rounded-2xl overflow-hidden bg-stone-900 shrink-0 border border-stone-200 shadow-md">
                  <img
                    src={selectedEntry.imageUrl}
                    alt={selectedEntry.title}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/aistudio/Gemini_Generated_Image_ajf1zjajf1zjajf1_3d7bdbc2.png';
                    }}
                  />
                </div>

                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-100 text-orange-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {selectedEntry.category}
                    </span>
                    <span className="bg-stone-100 text-stone-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      {selectedEntry.dotSpec}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold font-serif text-stone-900">{selectedEntry.title}</h3>
                  <p className="text-xs text-stone-500">
                    By <strong className="text-stone-800">{selectedEntry.artistName}</strong> • {selectedEntry.location}
                  </p>
                  <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-100 leading-relaxed">
                    "{selectedEntry.description}"
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-stone-200 space-y-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-stone-800 uppercase tracking-wider flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-orange-600" /> Evaluation Criteria
                  </h4>
                  <div className="text-sm font-extrabold text-orange-700 bg-orange-50 px-3 py-1 rounded-xl border border-orange-200">
                    Total: {totalScore} / 40.0
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-stone-700">
                      <span>1. Geometric Symmetry & Axis Balance (సమరూపత)</span>
                      <span className="font-bold text-orange-600">{symmetry} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="10"
                      step="0.1"
                      value={symmetry}
                      onChange={e => setSymmetry(e.target.value)}
                      className="w-full accent-orange-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-stone-700">
                      <span>2. Dot Precision & Loop Fluidity (చుక్కల ఖచ్చితత్వం & మెలికలు)</span>
                      <span className="font-bold text-orange-600">{precision} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="10"
                      step="0.1"
                      value={precision}
                      onChange={e => setPrecision(e.target.value)}
                      className="w-full accent-orange-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-stone-700">
                      <span>3. Color Harmony & Kaavi Tradition (రంగుల పొందిక & కావి అంచులు)</span>
                      <span className="font-bold text-orange-600">{colorHarmony} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="10"
                      step="0.1"
                      value={colorHarmony}
                      onChange={e => setColorHarmony(e.target.value)}
                      className="w-full accent-orange-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-stone-700">
                      <span>4. Originality, Story & Cultural Authenticity (సృజనాత్మకత)</span>
                      <span className="font-bold text-orange-600">{creativity} / 10</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="10"
                      step="0.1"
                      value={creativity}
                      onChange={e => setCreativity(e.target.value)}
                      className="w-full accent-orange-600"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Award Citation / Title (Optional)
                  </label>
                  <select
                    value={winnerTitle}
                    onChange={e => setWinnerTitle(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl p-2.5 text-xs font-semibold text-stone-800 outline-none"
                  >
                    <option value="">No award assigned yet</option>
                    <option value="Gold Trophy Winner">🥇 Gold Trophy Winner (1st Prize)</option>
                    <option value="Silver Medalist">🥈 Silver Medalist (2nd Prize)</option>
                    <option value="Bronze Honor">🥉 Bronze Honor (3rd Prize)</option>
                    <option value="Special Jury Mention">🌟 Special Jury Commendation</option>
                    <option value="Best Brahma Mudi Geometry">📐 Best Brahma Mudi Geometry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-stone-500" /> Official Jury Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Provide constructive feedback on line stability, quadrant balance, or flour density..."
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  {savedSuccess ? (
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Scorecard successfully recorded!
                    </span>
                  ) : <span />}

                  <button
                    onClick={handleSaveScore}
                    className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition"
                  >
                    <Gavel className="w-4 h-4 text-amber-400" />
                    Record Official Verdict
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
