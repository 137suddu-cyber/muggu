import React, { useState } from 'react';
import { X, Upload, Flame } from 'lucide-react';
import { useLanguage } from '../utils/i18n.jsx';
import { MUGGU_CATEGORIES } from '../data/mockData.js';

const CONTEST_TITLE_KEYS = {
  'daily-streak': 'contestDailyTitle',
  'sankranti-2026': 'contestSankranti',
  'sikku-knot-masters': 'contestSikku',
  'digital-symmetry-open': 'contestDigitalOpen',
  'dhanurmasam-ratham': 'contestRatham',
  'diwali-colors-2026': 'contestDiwali'
};

export default function MobileSubmitModal({
  contests,
  dailyStreak,
  defaultContestId,
  defaultArtistName,
  defaultLocation,
  prefilledImage,
  prefilledDotSpec,
  onSubmit,
  onClose
}) {
  const { t } = useLanguage();
  const dailyContest = contests.find(c => c.id === 'daily-streak' || c.isDailyStreak);
  const activePrizeContests = contests.filter(c => !c.isDailyStreak && c.status === 'Active');

  const initialContestId =
    defaultContestId ||
    dailyContest?.id ||
    activePrizeContests[0]?.id ||
    contests[0]?.id ||
    'daily-streak';

  const [contestId, setContestId] = useState(initialContestId);
  const [title, setTitle] = useState('');
  const [artistName, setArtistName] = useState(
    defaultArtistName && defaultArtistName !== 'Muggu Artist' ? defaultArtistName : ''
  );
  const [location, setLocation] = useState(defaultLocation || '');
  const [category, setCategory] = useState(
    initialContestId === 'daily-streak' ? 'Daily Streak' : 'Sikku / Melikalu'
  );
  const [dotSpec, setDotSpec] = useState(prefilledDotSpec || '5 to 1 Diamond');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState(prefilledImage || '');
  const [errorMsg, setErrorMsg] = useState('');

  const isDailySelected = contestId === 'daily-streak';
  const nextStreakDay = dailyStreak?.postedToday
    ? Math.max(1, dailyStreak?.currentStreak || 1)
    : (dailyStreak?.currentStreak || 0) + 1;

  const handleContestChange = (nextId) => {
    setContestId(nextId);
    if (nextId === 'daily-streak') {
      setCategory('Daily Streak');
    } else if (nextId === 'digital-symmetry-open') {
      setCategory('Digital Studio Art');
    } else if (category === 'Daily Streak') {
      setCategory('Sikku / Melikalu');
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setErrorMsg('');
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!title || !artistName || !imagePreview) {
      setErrorMsg(t('submitError'));
      return;
    }

    const newEntry = {
      id: `entry-${Date.now()}`,
      contestId,
      isDailyStreak: isDailySelected,
      streakDay: isDailySelected ? nextStreakDay : undefined,
      title,
      artistName,
      location: location || 'India',
      category: isDailySelected ? 'Daily Streak' : category,
      dotSpec,
      description:
        description ||
        (isDailySelected
          ? 'Daily morning muggu shared to keep the streak alive.'
          : 'Festive handcrafted muggu floor art submission.'),
      imageUrl: imagePreview,
      votes: 1,
      isUserSubmission: true,
      createdAt: new Date().toISOString()
    };

    onSubmit(newEntry);
    onClose();
  };

  const getContestOptionLabel = (c) => {
    const key = CONTEST_TITLE_KEYS[c.id];
    const localized = key ? t(key) : c.title;
    return c.totalPrize && !c.isDailyStreak ? `${localized} (${c.totalPrize})` : localized;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-black/80 backdrop-blur-2xl border-t sm:border border-white/15 w-full max-w-md max-h-[92vh] rounded-t-3xl sm:rounded-3xl overflow-y-auto shadow-2xl p-5 space-y-4 animate-in slide-in-from-bottom duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div>
            <h3 className="text-base font-bold font-serif text-zinc-50">
              {isDailySelected ? t('dailyStreak') : t('enterContest')}
            </h3>
            <p className="text-[11px] text-zinc-400">
              {isDailySelected ? t('dailyStreakSub') : t('submitSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-zinc-200"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium px-3 py-2 rounded-xl">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-3.5">
          {/* Contest / Daily Streak Destination Dropdown */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              {t('postDestination')}
            </label>
            <select
              value={contestId}
              onChange={e => handleContestChange(e.target.value)}
              className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs font-semibold text-zinc-100 outline-none focus:border-[#f5c518]"
            >
              <optgroup label={t('dailyGroupLabel')} className="bg-[#111114] text-zinc-400">
                <option value="daily-streak" className="bg-[#111114] text-[#facc15]">
                  {t('dailyStreakOption')}
                </option>
              </optgroup>
              <optgroup label={t('activeContestsGroupLabel')} className="bg-[#111114] text-zinc-400">
                {activePrizeContests.map(c => (
                  <option key={c.id} value={c.id} className="bg-[#111114] text-zinc-100">
                    {getContestOptionLabel(c)}
                  </option>
                ))}
              </optgroup>
            </select>

            {isDailySelected && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#facc15]/90 font-medium tabular-nums">
                <Flame className="w-3.5 h-3.5 text-[#f5c518] shrink-0" />
                <span>
                  {dailyStreak?.postedToday
                    ? `${t('postedToday')} · ${nextStreakDay} ${t('dayStreak')}`
                    : `${nextStreakDay} ${t('dayStreak')}`}
                </span>
              </div>
            )}
          </div>

          {/* Image Picker */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              {t('mugguPhoto')}
            </label>
            {imagePreview ? (
              <div className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-black">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
                <button
                  type="button"
                  onClick={() => setImagePreview('')}
                  className="absolute bottom-2 right-2 bg-black/75 backdrop-blur-md border border-white/15 text-zinc-100 text-[10px] font-semibold px-2.5 py-1 rounded-lg hover:border-[#f5c518]"
                >
                  {t('change')}
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-white/15 hover:border-[#f5c518] rounded-2xl p-5 flex flex-col items-center justify-center cursor-pointer bg-white/[0.04] transition">
                <Upload className="w-6 h-6 text-[#facc15] mb-1.5" />
                <span className="text-xs font-bold text-zinc-100">{t('uploadPhoto')}</span>
                <span className="text-[11px] text-zinc-400">{t('tapToSelect')}</span>
                <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
              </label>
            )}
          </div>

          {/* Title & Artist */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('titleLabel')}</label>
              <input
                type="text"
                placeholder="5-1 Brahma Mudi"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('yourName')}</label>
              <input
                type="text"
                placeholder="Smt. Sarada"
                value={artistName}
                onChange={e => setArtistName(e.target.value)}
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
                required
              />
            </div>
          </div>

          {/* Dot Spec, Style & Location */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('dotGridLabel')}</label>
              <input
                type="text"
                placeholder="5 to 1 Diamond"
                value={dotSpec}
                onChange={e => setDotSpec(e.target.value)}
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('cityTown')}</label>
              <input
                type="text"
                placeholder="Hyderabad"
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
              />
            </div>
          </div>

          {!isDailySelected && (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('styleLabel')}</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 outline-none focus:border-[#f5c518]"
              >
                {MUGGU_CATEGORIES.filter(c => c !== 'Daily Streak').map(cat => (
                  <option key={cat} value={cat} className="bg-[#111114]">{cat}</option>
                ))}
              </select>
            </div>
          )}

          {/* Brief Note */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">{t('storyNote')}</label>
            <textarea
              rows={2}
              placeholder="..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-white/[0.06] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
            />
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#f5c518] hover:bg-[#fde047] text-black font-bold text-xs shadow-sm shadow-[#f5c518]/15 transition active:scale-[0.98] flex items-center justify-center gap-1.5"
          >
            {isDailySelected && <Flame className="w-3.5 h-3.5 shrink-0" />}
            <span>{isDailySelected ? t('postToDailyStreak') : t('submitEntry')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
