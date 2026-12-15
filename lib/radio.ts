export type RadioCategoryId = "midnight-minimal" | "soft-focus" | "street-energy";

export type RadioCategory = {
  id: RadioCategoryId;
  label: string;
  description: string;
};

export type RadioTrack = {
  id: string;
  title: string;
  artist: string;
  categoryId: RadioCategoryId;
  src: string;
  cover: string;
};

export const RADIO_CATEGORIES: RadioCategory[] = [
  {
    id: "midnight-minimal",
    label: "MIDNIGHT MINIMAL",
    description: "Dark electronic, atmospheric indie & cinematic late-night sounds.",
  },
  {
    id: "soft-focus",
    label: "SOFT FOCUS",
    description: "Smooth R&B, dreamy indie & relaxed alternative vocals.",
  },
  {
    id: "street-energy",
    label: "STREET ENERGY",
    description: "Modern hip-hop, electronic beats & energetic fashion-show sounds.",
  },
];

function musicUrl(filename: string): string {
  return `/music/${encodeURIComponent(filename)}`;
}

export const RADIO_TRACKS: RadioTrack[] = [
  // MIDNIGHT MINIMAL
  {
    id: "mm-apocalypse",
    title: "Apocalypse",
    artist: "Cigarettes After Sex",
    categoryId: "midnight-minimal",
    src: musicUrl("Apocalypse - Cigarettes After Sex.mp3"),
    cover: "/music/covers/midnight-minimal-01.png",
  },
  {
    id: "mm-space-song",
    title: "Space Song",
    artist: "Beach House",
    categoryId: "midnight-minimal",
    src: musicUrl("Beach House - Space Song.mp3"),
    cover: "/music/covers/midnight-minimal-02.png",
  },
  {
    id: "mm-instant-crush",
    title: "Instant Crush",
    artist: "Daft Punk ft. Julian Casablancas",
    categoryId: "midnight-minimal",
    src: musicUrl("Daft Punk - Instant Crush (Lyrics) ft. Julian Casablancas.mp3"),
    cover: "/music/covers/midnight-minimal-03.png",
  },
  {
    id: "mm-awake",
    title: "Awake",
    artist: "Tycho",
    categoryId: "midnight-minimal",
    src: musicUrl("Tycho - Awake.mp3"),
    cover: "/music/covers/midnight-minimal-04.png",
  },

  // SOFT FOCUS
  {
    id: "sf-pink-white",
    title: "Pink + White",
    artist: "Frank Ocean",
    categoryId: "soft-focus",
    src: musicUrl("Frank Ocean - Pink + White.mp3"),
    cover: "/music/covers/soft-focus-01.png",
  },
  {
    id: "sf-chamber",
    title: "Chamber Of Reflection",
    artist: "Mac DeMarco",
    categoryId: "soft-focus",
    src: musicUrl("Chamber Of Reflection.mp3"),
    cover: "/music/covers/soft-focus-02.png",
  },
  {
    id: "sf-flower-hurricane",
    title: "Flower In A Hurricane",
    artist: "Tame Impala, SZA & King Gizzard",
    categoryId: "soft-focus",
    src: musicUrl("Flower In A Hurricane (feat. Tame Impala, SZA, King Gizzard & The Lizard Wizard).mp3"),
    cover: "/music/covers/soft-focus-03.png",
  },
  {
    id: "sf-housewife",
    title: "Housewife",
    artist: "Tate McRae",
    categoryId: "soft-focus",
    src: musicUrl("Tate McRae - Housewife (Lyrics).mp3"),
    cover: "/music/covers/soft-focus-04.png",
  },

  // STREET ENERGY
  {
    id: "se-houdini",
    title: "Houdini",
    artist: "Dua Lipa",
    categoryId: "street-energy",
    src: musicUrl("Dua Lipa - Houdini.mp3"),
    cover: "/music/covers/street-energy-01.png",
  },
  {
    id: "se-vogue",
    title: "VOGUE",
    artist: "Don Toliver, Tame Impala & FKA twigs",
    categoryId: "street-energy",
    src: musicUrl("Don Toliver, Tame Impala, FKA twigs - VOGUE (Lyric Video).mp3"),
    cover: "/music/covers/street-energy-02.png",
  },
  {
    id: "se-glamorous-life",
    title: "Glamorous Life",
    artist: "Lady Gaga",
    categoryId: "street-energy",
    src: musicUrl("Lady Gaga - Glamorous Life (Official Audio).mp3"),
    cover: "/music/covers/street-energy-03.png",
  },
  {
    id: "se-bby-wow",
    title: "BbY WOW",
    artist: "LUMEN Selection",
    categoryId: "street-energy",
    src: musicUrl("BbY WOW.mp3"),
    cover: "/music/covers/street-energy-04.png",
  },
];

export const DEFAULT_RADIO_TRACK_ID = "mm-awake";

export const DEFAULT_RADIO_TRACK: RadioTrack =
  RADIO_TRACKS.find((track) => track.id === DEFAULT_RADIO_TRACK_ID) ?? RADIO_TRACKS[0];

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
