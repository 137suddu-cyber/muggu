import { INITIAL_CONTESTS, INITIAL_ENTRIES, ENTRY_IMAGE_MAP } from '../data/mockData';

const CONTESTS_KEY = 'muggu_vedika_contests_v1';
const ENTRIES_KEY = 'muggu_vedika_entries_v1';
const VOTES_KEY = 'muggu_vedika_user_votes_v1';
const PROFILE_KEY = 'muggu_vedika_user_profile_v1';
const DAILY_STREAK_KEY = 'muggu_daily_streak_v1';

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStoredContests() {
  try {
    const data = localStorage.getItem(CONTESTS_KEY);
    if (!data) {
      localStorage.setItem(CONTESTS_KEY, JSON.stringify(INITIAL_CONTESTS));
      return INITIAL_CONTESTS;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return INITIAL_CONTESTS;

    // Merge refined contest definitions (Daily Streak, Digital Open, type metadata, updated dates)
    // while preserving user-accumulated entry counts
    const storedById = new Map(parsed.map(c => [c.id, c]));
    const merged = INITIAL_CONTESTS.map(base => {
      const existing = storedById.get(base.id);
      if (!existing) return base;
      return {
        ...base,
        entriesCount: Math.max(base.entriesCount || 0, existing.entriesCount || 0)
      };
    });

    // Preserve any custom contests if present
    parsed.forEach(item => {
      if (!INITIAL_CONTESTS.some(c => c.id === item.id)) {
        merged.push(item);
      }
    });

    localStorage.setItem(CONTESTS_KEY, JSON.stringify(merged));
    return merged;
  } catch (e) {
    console.error('Error reading contests from storage:', e);
    return INITIAL_CONTESTS;
  }
}

export function saveStoredContests(contests) {
  try {
    localStorage.setItem(CONTESTS_KEY, JSON.stringify(contests));
  } catch (e) {
    console.error('Error saving contests:', e);
  }
}

export function getStoredEntries() {
  try {
    const data = localStorage.getItem(ENTRIES_KEY);
    if (!data) {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(INITIAL_ENTRIES));
      return INITIAL_ENTRIES;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return INITIAL_ENTRIES;

    // Upgrade any legacy external Unsplash URLs to local offline-ready Muggu artwork
    let updated = parsed.map(e => {
      if (ENTRY_IMAGE_MAP[e.id] && (!e.imageUrl || e.imageUrl.includes('unsplash.com') || e.id === 'entry-1')) {
        return { ...e, imageUrl: ENTRY_IMAGE_MAP[e.id] };
      }
      return e;
    });

    // Ensure the featured Daily Streak sample entry is available if absent
    if (!updated.some(e => e.id === 'entry-0' || e.contestId === 'daily-streak')) {
      const dailySample = INITIAL_ENTRIES.find(e => e.id === 'entry-0');
      if (dailySample) {
        updated = [dailySample, ...updated];
      }
    }

    localStorage.setItem(ENTRIES_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Error reading entries from storage:', e);
    return INITIAL_ENTRIES;
  }
}

export function saveStoredEntries(entries) {
  try {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error('Error saving entries:', e);
  }
}

export function getUserVotes() {
  try {
    const data = localStorage.getItem(VOTES_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
}

export function toggleUserVote(entryId) {
  const votes = getUserVotes();
  const entries = getStoredEntries();
  const hasVoted = !!votes[entryId];

  const updatedEntries = entries.map(entry => {
    if (entry.id === entryId) {
      return {
        ...entry,
        votes: hasVoted ? Math.max(0, entry.votes - 1) : entry.votes + 1
      };
    }
    return entry;
  });

  if (hasVoted) {
    delete votes[entryId];
  } else {
    votes[entryId] = true;
  }

  saveStoredEntries(updatedEntries);
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  } catch {
    // ignore storage errors
  }
  return { updatedEntries, hasVoted: !hasVoted };
}

const DEFAULT_PROFILE = {
  name: 'Muggu Artist',
  location: 'Hyderabad, Telangana',
  specialty: 'Sikku / Melikalu',
  bio: 'Exploring traditional Chukkalu, Brahma Mudi knots, and festive Rangoli floor art.'
};

export function getUserProfile() {
  try {
    const data = localStorage.getItem(PROFILE_KEY);
    if (!data) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(data) };
  } catch (e) {
    return DEFAULT_PROFILE;
  }
}

export function saveUserProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving profile:', e);
  }
}

function computeStreakStats(rawDates, storedBest = 0) {
  const uniqueDates = Array.from(new Set(Array.isArray(rawDates) ? rawDates : [])).sort();
  const dateSet = new Set(uniqueDates);
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const postedToday = dateSet.has(todayKey);

  // Calculate current active streak (ending today, or yesterday if not posted yet today)
  let currentStreak = 0;
  const cursor = new Date(today);
  if (!postedToday) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dateSet.has(getLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Build rolling last 7 days strip (oldest -> today)
  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const weekDays = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = getLocalDateKey(d);
    weekDays.push({
      dateKey: key,
      dayLetter: dayLetters[d.getDay()],
      completed: dateSet.has(key),
      isToday: offset === 0
    });
  }

  const bestStreak = Math.max(storedBest || 0, currentStreak);

  return {
    dates: uniqueDates,
    currentStreak,
    bestStreak,
    postedToday,
    totalDays: uniqueDates.length,
    weekDays
  };
}

export function getDailyStreak() {
  try {
    const raw = localStorage.getItem(DAILY_STREAK_KEY);
    if (!raw) {
      return computeStreakStats([], 0);
    }
    const parsed = JSON.parse(raw);
    return computeStreakStats(parsed?.dates || [], parsed?.bestStreak || 0);
  } catch {
    return computeStreakStats([], 0);
  }
}

export function recordDailyStreakActivity(date = new Date()) {
  const current = getDailyStreak();
  const key = getLocalDateKey(date);
  const nextDates = current.dates.includes(key) ? current.dates : [...current.dates, key];
  const nextStats = computeStreakStats(nextDates, current.bestStreak);
  try {
    localStorage.setItem(
      DAILY_STREAK_KEY,
      JSON.stringify({ dates: nextStats.dates, bestStreak: nextStats.bestStreak })
    );
  } catch {
    // ignore storage errors
  }
  return nextStats;
}
