import React, { useState } from 'react';
import {
  MapPin,
  Edit3,
  Check,
  Heart,
  PenTool,
  Trophy,
  Sparkles,
  Plus,
  Flame,
  Shield,
  Info,
  X
} from 'lucide-react';
import { useLanguage } from '../utils/i18n.jsx';
import PWAInstallButton from './PWAInstallButton.jsx';

const SPECIALTIES = [
  'Sikku / Melikalu',
  'Chukkala Muggu',
  'Ratham / Chariot',
  'Freehand Color Rangoli',
  'Digital Studio Art'
];

export default function MobileProfile({
  profile,
  onSaveProfile,
  entries,
  userVotes,
  dailyStreak,
  onSelectEntry,
  onOpenDraw,
  onOpenSubmit,
  onOpenDailyPost
}) {
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [activeSection, setActiveSection] = useState('mine'); // 'mine' | 'liked'
  const [draft, setDraft] = useState(profile);
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'about' | null

  const handleStartEdit = () => {
    setDraft(profile);
    setIsEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      name: draft.name.trim() || 'Muggu Artist',
      location: draft.location.trim() || 'India',
      specialty: draft.specialty,
      bio: draft.bio.trim()
    });
    setIsEditing(false);
  };

  const myEntries = entries.filter(e =>
    e.isUserSubmission ||
    (profile.name && e.artistName?.toLowerCase() === profile.name.toLowerCase())
  );

  const likedEntries = entries.filter(e => !!userVotes[e.id]);
  const totalVotesReceived = myEntries.reduce((sum, e) => sum + (e.votes || 0), 0);

  const initials = (profile.name || 'MA')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

  const displayedEntries = activeSection === 'mine' ? myEntries : likedEntries;
  const streakCount = dailyStreak?.currentStreak || 0;
  const bestStreak = dailyStreak?.longestStreak || 0;
  const recentDays = dailyStreak?.recentDays || [];

  return (
    <div className="space-y-4 pb-24">
      {/* Artist Profile Card */}
      <div className="bg-[#111114] rounded-3xl p-5 border border-white/10 space-y-4">
        {!isEditing ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-[#18181c] text-[#facc15] font-serif font-bold text-xl flex items-center justify-center shrink-0 border border-[#f5c518]/35">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold font-serif text-zinc-50 truncate">
                    {profile.name}
                  </h2>
                  <div className="flex items-center gap-1 text-xs text-zinc-400 mt-0.5">
                    <MapPin className="w-3 h-3 text-zinc-500 shrink-0" />
                    <span className="truncate">{profile.location}</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#facc15]">
                    {profile.specialty}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartEdit}
                className="p-2.5 rounded-xl bg-[#18181c] hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-[#facc15] transition shrink-0"
                title={t('editProfile')}
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>

            {profile.bio && (
              <p className="text-xs text-zinc-300 leading-relaxed pt-2 border-t border-white/10">
                {profile.bio}
              </p>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-1.5 pt-3 border-t border-white/10 tabular-nums">
              <div className="text-center">
                <div className="text-base font-extrabold text-zinc-50">{myEntries.length}</div>
                <div className="text-[10px] font-medium text-zinc-400 truncate">{t('submissions')}</div>
              </div>
              <div className="text-center border-l border-white/10">
                <div className="text-base font-extrabold text-[#facc15] flex items-center justify-center gap-0.5">
                  <Flame className="w-3.5 h-3.5 text-[#f5c518]" />
                  <span>{streakCount}</span>
                </div>
                <div className="text-[10px] font-medium text-zinc-400 truncate">{t('streakLabel')}</div>
              </div>
              <div className="text-center border-l border-white/10">
                <div className="text-base font-extrabold text-[#facc15]">{totalVotesReceived}</div>
                <div className="text-[10px] font-medium text-zinc-400 truncate">{t('votesWon')}</div>
              </div>
              <div className="text-center border-l border-white/10">
                <div className="text-base font-extrabold text-zinc-50">{likedEntries.length}</div>
                <div className="text-[10px] font-medium text-zinc-400 truncate">{t('celebrated')}</div>
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-zinc-50">{t('editProfile')}</h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs font-semibold text-zinc-400 hover:text-zinc-100"
              >
                {t('cancel')}
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('artistName')}</label>
              <input
                type="text"
                value={draft.name}
                onChange={e => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Smt. Sarada Devi"
                className="w-full bg-[#18181c] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">{t('cityTown')}</label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={e => setDraft({ ...draft, location: e.target.value })}
                  placeholder="e.g. Rajahmundry"
                  className="w-full bg-[#18181c] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">{t('favoriteStyle')}</label>
                <select
                  value={draft.specialty}
                  onChange={e => setDraft({ ...draft, specialty: e.target.value })}
                  className="w-full bg-[#18181c] border border-white/10 rounded-xl p-2.5 text-xs outline-none text-zinc-100 focus:border-[#f5c518]"
                >
                  {SPECIALTIES.map(s => (
                    <option key={s} value={s} className="bg-[#111114]">{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">{t('shortBio')}</label>
              <textarea
                rows={2}
                value={draft.bio}
                onChange={e => setDraft({ ...draft, bio: e.target.value })}
                placeholder="..."
                className="w-full bg-[#18181c] border border-white/10 rounded-xl p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#f5c518]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#f5c518] hover:bg-[#fde047] text-black text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{t('saveProfile')}</span>
            </button>
          </form>
        )}
      </div>

      {/* Daily Streak Mini Card */}
      <div className="bg-[#111114] rounded-2xl p-4 border border-white/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Flame className={`w-4 h-4 shrink-0 ${streakCount > 0 ? 'text-[#f5c518]' : 'text-zinc-500'}`} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-zinc-100 truncate">
                {streakCount > 0 ? `${streakCount} ${t('dayStreak')}` : t('startStreak')}
              </div>
              <div className="text-[11px] text-zinc-400 tabular-nums">
                {dailyStreak?.postedToday ? t('postedToday') : t('keepStreakAlive')}
                {bestStreak > 0 ? ` · ${t('bestStreak')} ${bestStreak}d` : ''}
              </div>
            </div>
          </div>
          {onOpenDailyPost && (
            <button
              type="button"
              onClick={onOpenDailyPost}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#f5c518]/15 hover:bg-[#f5c518]/25 border border-[#f5c518]/35 text-[#facc15] text-[11px] font-bold shrink-0 transition"
            >
              {t('postDailyMuggu')}
            </button>
          )}
        </div>

        {recentDays.length > 0 && (
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {recentDays.map((day) => (
              <div key={day.key} className="flex flex-col items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition ${
                    day.done
                      ? 'bg-[#f5c518] text-black'
                      : day.isToday
                      ? 'border border-dashed border-[#f5c518]/60 text-[#facc15]'
                      : 'bg-white/[0.04] text-zinc-500'
                  }`}
                >
                  {day.done ? '✓' : ''}
                </div>
                <span className={`text-[10px] ${day.isToday ? 'text-[#facc15] font-semibold' : 'text-zinc-500'}`}>
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenDraw}
          className="bg-[#111114] hover:bg-[#18181c] border border-[#f5c518]/35 rounded-2xl p-3 flex items-center justify-center gap-2 text-xs font-bold text-[#facc15] transition"
        >
          <PenTool className="w-4 h-4 shrink-0" />
          <span className="truncate">{t('drawMuggu')}</span>
        </button>
        <button
          type="button"
          onClick={onOpenSubmit}
          className="bg-[#f5c518] hover:bg-[#fde047] text-black rounded-2xl p-3 flex items-center justify-center gap-2 text-xs font-bold transition"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="truncate">{t('submitPhoto')}</span>
        </button>
      </div>

      {/* Install App Button (automatically hides when running as installed PWA / Play Store TWA) */}
      <PWAInstallButton />

      {/* Portfolio / Celebrated Switcher */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSection('mine')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition tabular-nums ${
              activeSection === 'mine'
                ? 'bg-[#f5c518] text-black'
                : 'bg-[#111114] text-zinc-400 border border-white/10 hover:text-zinc-100'
            }`}
          >
            {t('mySubmissions')} ({myEntries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('liked')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 tabular-nums ${
              activeSection === 'liked'
                ? 'bg-[#f5c518] text-black'
                : 'bg-[#111114] text-zinc-400 border border-white/10 hover:text-zinc-100'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${activeSection === 'liked' ? 'fill-black text-black' : 'text-zinc-400'}`} />
            <span>{t('celebrated')} ({likedEntries.length})</span>
          </button>
        </div>

        {displayedEntries.length === 0 ? (
          <div className="bg-[#111114] rounded-3xl p-8 text-center border border-dashed border-white/15 space-y-2">
            <Sparkles className="w-7 h-7 text-[#facc15] mx-auto" />
            <h4 className="text-sm font-bold text-zinc-100">
              {activeSection === 'mine' ? t('noSubmissions') : t('noCelebrated')}
            </h4>
            <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
              {activeSection === 'mine' ? t('noSubmissionsHint') : t('noCelebratedHint')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {displayedEntries.map(entry => (
              <div
                key={entry.id}
                onClick={() => onSelectEntry(entry)}
                className="bg-[#111114] rounded-2xl overflow-hidden border border-white/10 hover:border-[#f5c518]/35 cursor-pointer active:scale-[0.98] transition-all"
              >
                <div className="aspect-square bg-[#09090b] relative overflow-hidden">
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
                    <div className="absolute top-2 left-2 bg-[#f5c518] text-black text-[9px] font-black px-2 py-0.5 rounded-md flex items-center gap-0.5">
                      <Trophy className="w-2.5 h-2.5 fill-black" />
                      <span>{t('winner')}</span>
                    </div>
                  )}
                </div>
                <div className="p-2.5 space-y-1">
                  <h4 className="text-xs font-bold text-zinc-100 truncate">{entry.title}</h4>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 tabular-nums">
                    <span className="truncate">{entry.dotSpec}</span>
                    <span className="flex items-center gap-0.5 font-bold text-[#facc15] shrink-0 ml-1">
                      <Heart className="w-2.5 h-2.5 fill-[#f5c518]" /> {entry.votes || 0}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Play Store Compliance: Privacy Policy & About Links */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="flex items-center gap-1 hover:text-zinc-200 transition py-1"
          >
            <Shield className="w-3.5 h-3.5 text-zinc-500" />
            <span>{t('privacyPolicy')}</span>
          </button>
          <button
            type="button"
            onClick={() => setLegalModal('about')}
            className="flex items-center gap-1 hover:text-zinc-200 transition py-1"
          >
            <Info className="w-3.5 h-3.5 text-zinc-500" />
            <span>{t('aboutApp')}</span>
          </button>
        </div>
        <span className="text-zinc-500 tabular-nums">v1.0</span>
      </div>

      {/* Legal / About Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#111114] border border-white/10 rounded-3xl p-5 space-y-3 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-sm font-bold text-zinc-50">
                {legalModal === 'privacy' ? t('privacyPolicy') : t('aboutApp')}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-100"
                aria-label={t('closeBtn')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  <strong className="text-zinc-100">On-Device Storage Only:</strong> Your artist profile, drawings, drafts, votes, and Daily Streak history are stored locally on your device using browser storage. muggu does not upload your personal information to external tracking servers.
                </p>
                <p>
                  <strong className="text-zinc-100">Photos & Exports:</strong> Photos you choose to attach or drawings you export (PNG, SVG, or playback video) stay on your device unless you explicitly share them using your device&apos;s share menu.
                </p>
                <p>
                  <strong className="text-zinc-100">No Ads or Third-Party Tracking:</strong> muggu contains no third-party advertising SDKs, analytics trackers, or background location collection. Clearing site/app data deletes all locally saved drafts and entries immediately.
                </p>
                <div className="pt-1">
                  <a
                    href="/privacy.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#facc15] font-semibold underline underline-offset-2"
                  >
                    Open standalone privacy policy page
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <p>
                  <strong className="text-zinc-100">muggu</strong> is a floor art, kolam, and rangoli studio &amp; contests community supporting Telugu, Kannada, Tamil, Malayalam, Hindi, and English.
                </p>
                <p>
                  Draw 8-way kaleidoscope patterns, practice chukkala dot grids and sikku knots offline, keep your Daily Streak alive, and enter seasonal festivals with blind jury scoring.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full min-h-[40px] py-2 rounded-xl bg-[#18181c] hover:bg-white/10 text-zinc-100 text-xs font-semibold transition"
            >
              {t('closeBtn')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

