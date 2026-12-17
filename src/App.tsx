import React, { useState, useEffect } from 'react';
import MobileHeader from './components/MobileHeader.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import MobileContests from './components/MobileContests.jsx';
import MobileFeed from './components/MobileFeed.jsx';
import MobileDraw from './components/MobileDraw.jsx';
import MobileJudge from './components/MobileJudge.jsx';
import MobileProfile from './components/MobileProfile.jsx';
import MobileEntryDetail from './components/MobileEntryDetail.jsx';
import MobileSubmitModal from './components/MobileSubmitModal.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { LanguageProvider } from './utils/i18n.jsx';
import {
  getStoredContests,
  saveStoredContests,
  getStoredEntries,
  saveStoredEntries,
  getUserVotes,
  toggleUserVote,
  getUserProfile,
  saveUserProfile,
  getDailyStreak,
  recordDailyStreakActivity
} from './utils/storage.js';

function AppShell() {
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      if (action === 'draw') return 'draw';
      if (action === 'daily') return 'contests';
      const savedTab = localStorage.getItem('muggu_active_tab_v1');
      if (savedTab && ['feed', 'draw', 'contests', 'judge', 'profile'].includes(savedTab)) {
        return savedTab;
      }
    } catch {
      // ignore storage errors
    }
    return 'feed';
  }); // 'feed', 'draw', 'contests', 'judge', 'profile'
  const [contests, setContests] = useState<any[]>([]);
  const [entries, setEntries] = useState<any[]>([]);
  const [userVotes, setUserVotes] = useState<Record<string, boolean>>({});
  const [profile, setProfile] = useState<any>(() => getUserProfile());
  const [dailyStreak, setDailyStreak] = useState<any>(() => getDailyStreak());
  const [drawingHistory, setDrawingHistory] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('muggu_active_drawing_v1');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const drawingHistoryRef = React.useRef(drawingHistory);
  drawingHistoryRef.current = drawingHistory;

  useEffect(() => {
    try {
      localStorage.setItem('muggu_active_tab_v1', activeTab);
    } catch {
      // ignore storage errors
    }
  }, [activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('muggu_active_drawing_v1', JSON.stringify(drawingHistoryRef.current));
      } catch (e) {
        console.error(e);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [drawingHistory]);

  useEffect(() => {
    const flushDrawing = () => {
      try {
        localStorage.setItem('muggu_active_drawing_v1', JSON.stringify(drawingHistoryRef.current));
      } catch (e) {
        console.error(e);
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flushDrawing();
    };
    window.addEventListener('pagehide', flushDrawing);
    window.addEventListener('beforeunload', flushDrawing);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      flushDrawing();
      window.removeEventListener('pagehide', flushDrawing);
      window.removeEventListener('beforeunload', flushDrawing);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Modals & Filters
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [selectedContestFilter, setSelectedContestFilter] = useState<string | null>(null);
  const [submitPrefills, setSubmitPrefills] = useState({
    contestId: '',
    imageData: '',
    dotSpec: ''
  });

  useEffect(() => {
    setContests(getStoredContests());
    setEntries(getStoredEntries());
    setUserVotes(getUserVotes());
    setDailyStreak(getDailyStreak());

    // Handle Android PWA home-screen shortcuts (?action=daily or ?action=draw)
    try {
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      if (action === 'daily') {
        setSubmitPrefills({ contestId: 'daily-streak', imageData: '', dotSpec: '' });
        setIsSubmitModalOpen(true);
      }
      if (action) {
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch {
      // ignore URL parsing errors
    }
  }, []);

  const handleSaveProfile = (updatedProfile: any) => {
    setProfile(updatedProfile);
    saveUserProfile(updatedProfile);
  };

  const handleVote = (entryId: string) => {
    const { updatedEntries } = toggleUserVote(entryId);
    setEntries(updatedEntries);
    setUserVotes(getUserVotes());
    if (selectedEntry && selectedEntry.id === entryId) {
      const refreshed = updatedEntries.find((e: any) => e.id === entryId);
      if (refreshed) setSelectedEntry(refreshed);
    }
  };

  const handleAddEntry = (newEntry: any) => {
    const updatedStreak = recordDailyStreakActivity();
    setDailyStreak(updatedStreak);

    const enrichedEntry = {
      ...newEntry,
      streakDay: newEntry.isDailyStreak ? updatedStreak.currentStreak : newEntry.streakDay
    };

    const updated = [enrichedEntry, ...entries];
    setEntries(updated);
    saveStoredEntries(updated);

    // Update contest entry count
    const updatedContests = contests.map(c => {
      if (c.id === enrichedEntry.contestId) {
        return { ...c, entriesCount: (c.entriesCount || 0) + 1 };
      }
      return c;
    });
    setContests(updatedContests);
    saveStoredContests(updatedContests);

    setSelectedContestFilter(null);
    setActiveTab('feed');
  };

  const handleUpdateEntryScore = (entryId: string, juryScore: any, isWinner: string) => {
    const updated = entries.map(e => {
      if (e.id === entryId) {
        return {
          ...e,
          juryScore,
          isWinner: isWinner || e.isWinner
        };
      }
      return e;
    });
    setEntries(updated);
    saveStoredEntries(updated);
  };

  const handleDrawingSubmit = React.useCallback((dataUrl: string, dotSpecLabel: string) => {
    setSubmitPrefills({
      contestId: contests[0]?.id || 'daily-streak',
      imageData: dataUrl,
      dotSpec: dotSpecLabel || '5 to 1 Diamond'
    });
    setIsSubmitModalOpen(true);
  }, [contests]);

  const handleSelectContestFromList = (contestId: string) => {
    setSelectedContestFilter(contestId);
    setActiveTab('feed');
  };

  const handleEnterContestFromList = (contestId: string) => {
    setSubmitPrefills({
      contestId,
      imageData: '',
      dotSpec: ''
    });
    setIsSubmitModalOpen(true);
  };

  const isDrawTab = activeTab === 'draw';

  return (
    <div className="min-h-screen bg-black text-zinc-50 flex justify-center selection:bg-[#f5c518]/30 selection:text-[#facc15]">
      {/* Mobile-First Phone Container */}
      <div
        className={`w-full max-w-md bg-[#050507] flex flex-col shadow-2xl shadow-black border-x border-white/10 relative ${
          isDrawTab ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'
        }`}
      >
        {/* Translucent Glass Mobile Header */}
        <MobileHeader
          translucent={isDrawTab}
          onOpenSubmit={() => {
            setSubmitPrefills({ contestId: '', imageData: '', dotSpec: '' });
            setIsSubmitModalOpen(true);
          }}
        />

        {/* Non-intrusive offline indicator */}
        <OfflineBanner />

        {/* Main Content Area */}
        <main
          className={`flex-1 ${
            isDrawTab
              ? 'min-h-0 flex flex-col px-3 pt-1.5 pb-[58px] overflow-hidden'
              : 'px-4 pt-3 overflow-y-auto'
          }`}
        >
          {activeTab === 'feed' && (
            <MobileFeed
              entries={entries}
              contests={contests}
              userVotes={userVotes}
              onVote={handleVote}
              onSelectEntry={setSelectedEntry}
              selectedContestId={selectedContestFilter}
              onClearContestFilter={() => setSelectedContestFilter(null)}
            />
          )}

          {activeTab === 'draw' && (
            <MobileDraw
              drawingHistory={drawingHistory}
              setDrawingHistory={setDrawingHistory}
              onSubmitDrawing={handleDrawingSubmit}
            />
          )}

          {activeTab === 'contests' && (
            <MobileContests
              contests={contests}
              dailyStreak={dailyStreak}
              onSelectContest={handleSelectContestFromList}
              onEnterContest={handleEnterContestFromList}
            />
          )}

          {activeTab === 'judge' && (
            <MobileJudge
              entries={entries}
              onUpdateEntryScore={handleUpdateEntryScore}
            />
          )}

          {activeTab === 'profile' && (
            <MobileProfile
              profile={profile}
              onSaveProfile={handleSaveProfile}
              entries={entries}
              userVotes={userVotes}
              dailyStreak={dailyStreak}
              onSelectEntry={setSelectedEntry}
              onOpenDraw={() => setActiveTab('draw')}
              onOpenSubmit={() => {
                setSubmitPrefills({ contestId: '', imageData: '', dotSpec: '' });
                setIsSubmitModalOpen(true);
              }}
              onOpenDailyPost={() => {
                setSubmitPrefills({ contestId: 'daily-streak', imageData: '', dotSpec: '' });
                setIsSubmitModalOpen(true);
              }}
            />
          )}
        </main>

        {/* Translucent Glass Mobile Bottom Navigation */}
        <MobileBottomNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          translucent={isDrawTab}
        />

        {/* Modals */}
        {selectedEntry && (
          <MobileEntryDetail
            entry={selectedEntry}
            hasVoted={!!userVotes[selectedEntry.id]}
            onVote={handleVote}
            onClose={() => setSelectedEntry(null)}
          />
        )}

        {isSubmitModalOpen && (
          <MobileSubmitModal
            contests={contests}
            dailyStreak={dailyStreak}
            defaultContestId={submitPrefills.contestId}
            defaultArtistName={profile.name}
            defaultLocation={profile.location}
            prefilledImage={submitPrefills.imageData}
            prefilledDotSpec={submitPrefills.dotSpec}
            onSubmit={handleAddEntry}
            onClose={() => setIsSubmitModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
