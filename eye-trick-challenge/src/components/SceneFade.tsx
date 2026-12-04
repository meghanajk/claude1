import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors} from '../theme';

/** Short fade in at the start of a scene and (optionally) out at its end. */
export const SceneFade: React.FC<{children: React.ReactNode; inFrames?: number; outFrames?: number}> = ({
  children,
  inFrames = 6,
  outFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const fadeIn = inFrames ? interpolate(frame, [0, inFrames], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const fadeOut = outFrames
    ? interpolate(frame, [durationInFrames - outFrames, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp'})
    : 1;
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg}}>
      <AbsoluteFill style={{opacity: Math.min(fadeIn, fadeOut)}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
