"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_RADIO_TRACK,
  RADIO_CATEGORIES,
  RADIO_TRACKS,
  type RadioCategoryId,
  type RadioTrack,
} from "@/lib/radio";

type AudioContextValue = {
  tracks: RadioTrack[];
  categoryTracks: RadioTrack[];
  activeCategory: RadioCategoryId;
  currentTrack: RadioTrack;
  isPlaying: boolean;
  autoplayBlocked: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: boolean;
  audioNotice: string | null;
  selectCategory: (categoryId: RadioCategoryId) => void;
  selectTrack: (track: RadioTrack) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
};

const STORAGE_KEY = "lumen_radio_v1";
const SESSION_KEY = "lumen_radio_session_active";

type StoredRadioPrefs = {
  trackId?: string;
  categoryId?: RadioCategoryId;
  volume?: number;
  isMuted?: boolean;
  shuffle?: boolean;
  repeat?: boolean;
  paused?: boolean;
};

const AudioContext = createContext<AudioContextValue | null>(null);

function readPrefs(): StoredRadioPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return (JSON.parse(raw) as StoredRadioPrefs) ?? {};
  } catch {
    return {};
  }
}

function writePrefs(prefs: StoredRadioPrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function hasActiveSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markSessionActive(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

function pickRandomTrack(excludeId?: string): RadioTrack {
  const pool =
    excludeId && RADIO_TRACKS.length > 1
      ? RADIO_TRACKS.filter((track) => track.id !== excludeId)
      : RADIO_TRACKS;
  return pool[Math.floor(Math.random() * pool.length)] ?? RADIO_TRACKS[0];
}

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const autoplayPendingRef = useRef(false);
  const attemptingPlayRef = useRef(false);
  const freshVisitRef = useRef<boolean | null>(null);
  const [savedPaused, setSavedPaused] = useState(false);

  const [activeCategory, setActiveCategory] = useState<RadioCategoryId>(DEFAULT_RADIO_TRACK.categoryId);
  const [currentTrack, setCurrentTrack] = useState<RadioTrack>(DEFAULT_RADIO_TRACK);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const categoryTracks = useMemo(
    () => RADIO_TRACKS.filter((t) => t.categoryId === activeCategory),
    [activeCategory],
  );

  // Initialize single global HTMLAudioElement once on mount
  useEffect(() => {
    let active = true;
    const prefs = readPrefs();
    if (freshVisitRef.current === null) {
      freshVisitRef.current = !hasActiveSession();
    }
    const isFreshVisit = freshVisitRef.current;

    const initialTrack = isFreshVisit
      ? DEFAULT_RADIO_TRACK
      : RADIO_TRACKS.find((t) => t.id === prefs.trackId) ?? DEFAULT_RADIO_TRACK;

    const initialCategory = isFreshVisit
      ? initialTrack.categoryId
      : RADIO_CATEGORIES.some((c) => c.id === prefs.categoryId)
        ? prefs.categoryId!
        : initialTrack.categoryId;

    if (isFreshVisit) {
      markSessionActive();
    }

    const initialVolume =
      typeof prefs.volume === "number" && Number.isFinite(prefs.volume)
        ? Math.min(1, Math.max(0, prefs.volume))
        : 0.75;
    const initialMuted = Boolean(prefs.isMuted);

    setActiveCategory(initialCategory);
    setCurrentTrack(initialTrack);
    setVolumeState(initialVolume);
    setIsMuted(initialMuted);
    setShuffle(Boolean(prefs.shuffle));
    setRepeat(Boolean(prefs.repeat));

    // Only honor saved pause within an existing session; a fresh visit starts ready to play Awake
    const hasSavedPause = !isFreshVisit && Boolean(prefs.paused);
    userPausedRef.current = hasSavedPause;
    setSavedPaused(hasSavedPause);

    const audio = new Audio();
    audio.preload = "auto";
    audio.src = initialTrack.src;
    audio.volume = initialVolume;
    audio.muted = initialMuted;
    audioRef.current = audio;
    attemptingPlayRef.current = false;
    setHydrated(true);

    // Attempt immediate unmuted autoplay on mount unless visitor paused in this session
    if (!hasSavedPause) {
      attemptingPlayRef.current = true;
      void audio
        .play()
        .then(() => {
          if (!active) return;
          attemptingPlayRef.current = false;
          setIsPlaying(true);
          setAutoplayBlocked(false);
          autoplayPendingRef.current = false;
        })
        .catch(() => {
          if (!active) return;
          attemptingPlayRef.current = false;
          setIsPlaying(false);
          setAutoplayBlocked(true);
          autoplayPendingRef.current = true;
        });
    }

    return () => {
      active = false;
      attemptingPlayRef.current = false;
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  // Start playback on visitor's first valid user-activation interaction if browser blocked initial autoplay
  useEffect(() => {
    if (!autoplayBlocked) return;

    const cleanup = () => {
      window.removeEventListener("click", handleFirstInteraction, { capture: true });
      window.removeEventListener("mousedown", handleFirstInteraction, { capture: true });
      window.removeEventListener("touchend", handleFirstInteraction, { capture: true });
      window.removeEventListener("keydown", handleFirstInteraction, { capture: true });
    };

    const handleFirstInteraction = () => {
      if (!autoplayPendingRef.current || userPausedRef.current || attemptingPlayRef.current) return;
      const audio = audioRef.current;
      if (!audio) return;
      attemptingPlayRef.current = true;

      void audio
        .play()
        .then(() => {
          attemptingPlayRef.current = false;
          autoplayPendingRef.current = false;
          cleanup();
          setIsPlaying(true);
          setAutoplayBlocked(false);
          setSavedPaused(false);
          setAudioNotice(null);
        })
        .catch(() => {
          attemptingPlayRef.current = false;
          setIsPlaying(false);
        });
    };

    window.addEventListener("click", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("mousedown", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("touchend", handleFirstInteraction, { capture: true, passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { capture: true });

    return cleanup;
  }, [autoplayBlocked]);

  // Persist preferences
  useEffect(() => {
    if (!hydrated) return;
    writePrefs({
      trackId: currentTrack.id,
      categoryId: activeCategory,
      volume,
      isMuted,
      shuffle,
      repeat,
      paused: savedPaused,
    });
  }, [hydrated, currentTrack.id, activeCategory, volume, isMuted, shuffle, repeat, savedPaused]);

  const playLoadedAudio = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || attemptingPlayRef.current) return;
    userPausedRef.current = false;
    setSavedPaused(false);
    autoplayPendingRef.current = false;
    setAutoplayBlocked(false);
    setAudioNotice(null);
    attemptingPlayRef.current = true;
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setAudioNotice("Unable to play this audio file.");
    } finally {
      attemptingPlayRef.current = false;
    }
  }, []);

  const selectTrack = useCallback(
    (track: RadioTrack) => {
      setCurrentTrack(track);
      setActiveCategory(track.categoryId);
      setCurrentTime(0);
      setDuration(0);
      const audio = audioRef.current;
      if (!audio) return;
      audio.src = track.src;
      audio.load();
      void playLoadedAudio();
    },
    [playLoadedAudio],
  );

  const nextTrack = useCallback(() => {
    if (shuffle) {
      selectTrack(pickRandomTrack(currentTrack.id));
      return;
    }
    const list = categoryTracks.length > 0 ? categoryTracks : RADIO_TRACKS;
    const idx = list.findIndex((t) => t.id === currentTrack.id);
    const next = list[(idx + 1) % list.length];
    selectTrack(next);
  }, [shuffle, categoryTracks, currentTrack.id, selectTrack]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (shuffle) {
      selectTrack(pickRandomTrack(currentTrack.id));
      return;
    }
    const list = categoryTracks.length > 0 ? categoryTracks : RADIO_TRACKS;
    const idx = list.findIndex((t) => t.id === currentTrack.id);
    const prev = list[(idx - 1 + list.length) % list.length];
    selectTrack(prev);
  }, [shuffle, categoryTracks, currentTrack.id, selectTrack]);

  // Attach audio element event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setAudioNotice(null);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      if (repeat) {
        audio.currentTime = 0;
        setCurrentTime(0);
        void audio.play().catch(() => setIsPlaying(false));
      } else {
        nextTrack();
      }
    };
    const onError = () => {
      setIsPlaying(false);
      setAudioNotice("Audio file failed to load.");
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, [nextTrack, repeat]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      userPausedRef.current = true;
      setSavedPaused(true);
      autoplayPendingRef.current = false;
      audio.pause();
      setIsPlaying(false);
    } else {
      void playLoadedAudio();
    }
  }, [isPlaying, playLoadedAudio]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const max = Number.isFinite(audio.duration) ? audio.duration : 0;
    const clamped = Math.min(Math.max(0, seconds), max || seconds);
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const setVolume = useCallback(
    (value: number) => {
      const clamped = Math.min(1, Math.max(0, value));
      setVolumeState(clamped);
      if (clamped > 0 && isMuted) setIsMuted(false);
      const audio = audioRef.current;
      if (audio) {
        audio.volume = clamped;
        if (clamped > 0) audio.muted = false;
      }
    },
    [isMuted],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeat((prev) => !prev);
  }, []);

  const selectCategory = useCallback((categoryId: RadioCategoryId) => {
    setActiveCategory(categoryId);
  }, []);

  const value = useMemo<AudioContextValue>(
    () => ({
      tracks: RADIO_TRACKS,
      categoryTracks,
      activeCategory,
      currentTrack,
      isPlaying,
      autoplayBlocked,
      currentTime,
      duration,
      volume,
      isMuted,
      shuffle,
      repeat,
      audioNotice,
      selectCategory,
      selectTrack,
      togglePlay,
      nextTrack,
      prevTrack,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      toggleRepeat,
    }),
    [
      categoryTracks,
      activeCategory,
      currentTrack,
      isPlaying,
      autoplayBlocked,
      currentTime,
      duration,
      volume,
      isMuted,
      shuffle,
      repeat,
      audioNotice,
      selectCategory,
      selectTrack,
      togglePlay,
      nextTrack,
      prevTrack,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      toggleRepeat,
    ],
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}
