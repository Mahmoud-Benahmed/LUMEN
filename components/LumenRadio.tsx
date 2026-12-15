"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useAudio } from "@/components/AudioProvider";
import { formatAudioTime, RADIO_CATEGORIES } from "@/lib/radio";

function MusicNoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M9 18V6l10-2v12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16.5" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function EqualizerIcon() {
  return (
    <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2px]">
      <span className="lumen-eq-bar lumen-eq-bar-1 w-[2px] bg-current" />
      <span className="lumen-eq-bar lumen-eq-bar-2 w-[2px] bg-current" />
      <span className="lumen-eq-bar lumen-eq-bar-3 w-[2px] bg-current" />
    </span>
  );
}

function PrevIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
      <path d="M6 6v12M18 6l-8 6 8 6V6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
      <path d="M18 6v12M6 6l8 6-8 6V6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4 translate-x-[1px]">
      <path d="M7 5.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <rect x="6.5" y="5.5" width="3.5" height="13" rx="0.75" />
      <rect x="14" y="5.5" width="3.5" height="13" rx="0.75" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-3.5">
      <path d="M16 4h4v4M4 18l16-14M16 20h4v-4M4 6l5 4.5M14.5 15 20 20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RepeatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-3.5">
      <path d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function VolumeIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      {muted ? (
        <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      ) : (
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
}

export default function LumenRadio({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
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
  } = useAudio();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const effectiveDuration = duration > 0 ? duration : 0;
  const statusText = isPlaying ? "Playing" : autoplayBlocked ? "Ready" : "Paused";

  return (
    <div ref={containerRef} className={variant === "desktop" ? "relative" : "relative lg:hidden"}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`LUMEN RADIO, ${statusText.toLowerCase()}`}
        className={
          variant === "desktop"
            ? `relative inline-flex items-center gap-2 py-3 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                open || isPlaying
                  ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-white"
                  : "text-white/70 hover:text-white"
              }`
            : `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition ${
                open || isPlaying ? "border-white text-white" : "border-white/20 text-white/80"
              }`
        }
      >
        <span>{variant === "desktop" ? "LUMEN RADIO" : "RADIO"}</span>
        {isPlaying ? <EqualizerIcon /> : <MusicNoteIcon />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="LUMEN RADIO player"
          className={
            variant === "desktop"
              ? "absolute right-0 top-full z-50 mt-3 w-[380px] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-ink/95 p-5 text-white shadow-2xl backdrop-blur-xl"
              : "fixed inset-x-3 bottom-3 z-50 max-h-[82svh] overflow-y-auto rounded-2xl border border-white/15 bg-ink/95 p-5 text-white shadow-2xl backdrop-blur-xl"
          }
        >
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
            <div>
              <p className="font-display text-sm font-extrabold uppercase tracking-[0.06em]">LUMEN RADIO</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">
                THE SOUND OF YOUR STYLE
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/75">
                {statusText}
              </span>
              {variant === "mobile" && (
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close LUMEN RADIO"
                  className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-white/75 hover:border-white hover:text-white"
                >
                  Close
                </button>
              )}
            </div>
          </div>

          {/* Currently Playing */}
          <div className="mt-4 flex items-center gap-3.5">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-graphite">
              <Image
                src={currentTrack.cover}
                alt={`${currentTrack.title} cover art`}
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-white">{currentTrack.title}</p>
                {isPlaying && <EqualizerIcon />}
              </div>
              <p className="mt-0.5 truncate text-xs text-mist">{currentTrack.artist}</p>
            </div>
          </div>

          {autoplayBlocked && !isPlaying && (
            <p role="status" className="mt-3 rounded-lg border border-white/10 bg-graphite/70 px-3 py-2 text-[11px] leading-4 text-mist">
              Selected track is ready — press Play or tap anywhere to listen.
            </p>
          )}

          {audioNotice && (
            <p role="status" className="mt-3 rounded-lg border border-white/10 bg-graphite/70 px-3 py-2 text-[11px] leading-4 text-mist">
              {audioNotice}
            </p>
          )}

          {/* Seekable Progress Bar */}
          <div className="mt-4">
            <input
              type="range"
              aria-label="Seek audio position"
              min={0}
              max={effectiveDuration || 100}
              step={1}
              value={effectiveDuration ? Math.min(currentTime, effectiveDuration) : 0}
              onChange={(e) => seek(Number(e.target.value))}
              disabled={!effectiveDuration}
              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-white disabled:cursor-not-allowed disabled:opacity-40"
            />
            <div className="mt-1.5 flex items-center justify-between text-[10px] tabular-nums text-mist">
              <span>{formatAudioTime(currentTime)}</span>
              <span>{effectiveDuration ? formatAudioTime(effectiveDuration) : "--:--"}</span>
            </div>
          </div>

          {/* Playback & Volume Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-pressed={shuffle}
                aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
                className={`grid size-7 place-items-center rounded-full border transition ${
                  shuffle ? "border-white bg-white text-black" : "border-white/15 text-white/65 hover:border-white hover:text-white"
                }`}
              >
                <ShuffleIcon />
              </button>
              <button
                type="button"
                onClick={prevTrack}
                aria-label="Previous track"
                className="grid size-8 place-items-center rounded-full border border-white/15 text-white/80 transition hover:border-white hover:text-white"
              >
                <PrevIcon />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="grid size-9 place-items-center rounded-full bg-white text-black transition hover:bg-white/85"
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next track"
                className="grid size-8 place-items-center rounded-full border border-white/15 text-white/80 transition hover:border-white hover:text-white"
              >
                <NextIcon />
              </button>
              <button
                type="button"
                onClick={toggleRepeat}
                aria-pressed={repeat}
                aria-label={repeat ? "Disable repeat" : "Repeat current track"}
                className={`grid size-7 place-items-center rounded-full border transition ${
                  repeat ? "border-white bg-white text-black" : "border-white/15 text-white/65 hover:border-white hover:text-white"
                }`}
              >
                <RepeatIcon />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="grid size-7 place-items-center rounded-full text-white/75 transition hover:text-white"
              >
                <VolumeIcon muted={isMuted || volume === 0} />
              </button>
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/20 accent-white"
              />
            </div>
          </div>

          {/* Category Switcher */}
          <div role="tablist" aria-label="Radio categories" className="mt-3.5 grid grid-cols-3 gap-1.5">
            {RADIO_CATEGORIES.map((category) => {
              const active = category.id === activeCategory;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(category.id)}
                  className={`rounded-lg border px-2 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] transition ${
                    active
                      ? "border-white bg-white text-black"
                      : "border-white/15 bg-graphite/40 text-white/70 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable Playlist */}
          <ul aria-label="Playlist" className="mt-3 max-h-48 space-y-1 overflow-y-auto pr-1">
            {categoryTracks.map((track) => {
              const isCurrent = track.id === currentTrack.id;
              return (
                <li key={track.id}>
                  <button
                    type="button"
                    onClick={() => selectTrack(track)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition ${
                      isCurrent
                        ? "border-white/30 bg-white/10 text-white"
                        : "border-transparent text-white/75 hover:border-white/10 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-graphite">
                      <Image src={track.cover} alt="" fill className="object-cover" sizes="36px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">{track.title}</p>
                      <p className="truncate text-[10px] text-mist">{track.artist}</p>
                    </div>
                    {isCurrent && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/80">
                        {isPlaying ? "Playing" : "Active"}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
