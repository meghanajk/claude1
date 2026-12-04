export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const COLORS = {
  bg: '#0E0F11',
  bgSoft: '#17191D',
  card: '#1E2126',
  line: 'rgba(255,255,255,0.10)',
  white: '#FFFFFF',
  muted: 'rgba(255,255,255,0.72)',
  yellow: '#FFD43B',
  yellowDeep: '#F5B700',
  green: '#2EE57A',
  greenDeep: '#13B85A',
  red: '#FF5A5F',
};

// Poppins for Latin, Noto Sans Telugu for Telugu glyphs, emoji fallback.
export const FONT =
  "'Poppins', 'Noto Sans Telugu', 'Noto Color Emoji', sans-serif";
export const FONT_TE =
  "'Noto Sans Telugu', 'Poppins', 'Noto Color Emoji', sans-serif";

// Safe area for YouTube Shorts overlays (top bar, right action rail, bottom caption).
export const SAFE = {top: 150, side: 70, bottom: 360};

// Timeline (frames @30fps)
export const T = {
  intro: 150, // 5.0s
  question: 240, // 8.0s  (0.5s in, 5s countdown, 2.5s answer)
  qEnter: 15,
  countdown: 150,
  score: 150, // 5.0s
  cta: 105, // 3.5s
  overlap: 15, // cross-fade between scenes
};
