import React, { useState } from 'react';
import { X, Trophy, Plus } from 'lucide-react';

export default function CreateContestModal({ onCreateContest, onClose }) {
  const [title, setTitle] = useState('');
  const [titleTelugu, setTitleTelugu] = useState('');
  const [edition, setEdition] = useState('1st Community Edition');
  const [theme, setTheme] = useState('');
  const [description] = useState('');
  const [totalPrize, setTotalPrize] = useState('₹25,000');
  const [organizer, setOrganizer] = useState('');
  const [rules, setRules] = useState('Traditional rice flour must be used for borders.\nSymmetry and continuous loops are scored.\nOriginal photo proof required.');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !theme) {
      setErrorMsg('Please fill out the contest title and theme.');
      return;
    }

    const newContest = {
      id: `contest-${Date.now()}`,
      title,
      titleTelugu,
      edition,
      theme,
      description: description || `Annual festive Muggu tournament celebrating ${theme}.`,
      status: 'Active',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      totalPrize,
      prizeDetails: `1st: 50% | 2nd: 30% | 3rd: 20% of prize pool`,
      organizer: organizer || 'Community Cultural Committee',
      categories: ['Chukkala Muggu', 'Sikku / Melikalu', 'Freehand Color Rangoli'],
      rules: rules.split('\n').filter(r => r.trim().length > 0),
      coverGradient: 'from-amber-600 via-orange-600 to-red-700',
      icon: 'Trophy',
      entriesCount: 0
    };

    onCreateContest(newContest);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <div
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 my-8 relative animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 bg-gradient-to-r from-amber-700 via-orange-700 to-stone-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1">
              <Trophy className="w-3.5 h-3.5" /> Organizer Portal
            </div>
            <h2 className="text-xl font-bold font-serif">Host a Muggu Contest (కొత్త పోటీ నిర్వహణ)</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-3 py-2 rounded-xl">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Contest Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Godavari Delta Sankranti Poteelu"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Telugu Title
              </label>
              <input
                type="text"
                value={titleTelugu}
                onChange={e => setTitleTelugu(e.target.value)}
                placeholder="e.g. గోదావరి సంక్రాంతి ముగ్గుల పోటీలు"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Contest Theme <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={theme}
                onChange={e => setTheme(e.target.value)}
                placeholder="e.g. Harivillu, Ratham & Gobbemmalu"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Total Prize Pool
              </label>
              <input
                type="text"
                value={totalPrize}
                onChange={e => setTotalPrize(e.target.value)}
                placeholder="e.g. ₹30,000 + Trophies"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Organizing Body / Association
              </label>
              <input
                type="text"
                value={organizer}
                onChange={e => setOrganizer(e.target.value)}
                placeholder="e.g. Hyderabad Cultural Association"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                Edition Label
              </label>
              <input
                type="text"
                value={edition}
                onChange={e => setEdition(e.target.value)}
                placeholder="e.g. 5th Annual District Fest"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
              Contest Rules & Submission Guidelines (1 per line)
            </label>
            <textarea
              rows={3}
              value={rules}
              onChange={e => setRules(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-sm text-stone-800 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-stone-300 text-stone-600 text-sm font-semibold hover:bg-stone-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition"
            >
              <Plus className="w-4 h-4" /> Publish Contest
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
