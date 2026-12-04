import {Easing, interpolate} from 'remotion';

const ease = Easing.out(Easing.cubic);

/** 0 -> 1 over `dur` frames starting at `start`, eased, clamped. */
export const progress = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });

/** Opacity + small upward slide: the one text reveal used everywhere. */
export const reveal = (frame: number, start: number, dur = 10, distance = 24) => {
  const p = progress(frame, start, dur);
  return {opacity: p, transform: `translateY(${(1 - p) * distance}px)`};
};
