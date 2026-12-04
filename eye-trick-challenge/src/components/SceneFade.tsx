import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

/**
 * Cross-fade wrapper: the incoming scene fades & settles in over `fadeIn`
 * frames on top of the outgoing one. Optional fade to black at the end.
 */
export const SceneFade: React.FC<{
  fadeIn?: number;
  fadeOutToBlack?: number;
  children: React.ReactNode;
}> = ({fadeIn = 15, fadeOutToBlack = 0, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const inP = fadeIn
    ? interpolate(frame, [0, fadeIn], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const black = fadeOutToBlack
    ? interpolate(
        frame,
        [durationInFrames - fadeOutToBlack, durationInFrames - 1],
        [0, 1],
        {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
      )
    : 0;
  return (
    <AbsoluteFill style={{opacity: inP, transform: `scale(${1.04 - 0.04 * inP})`}}>
      {children}
      {black > 0 && <AbsoluteFill style={{backgroundColor: '#000', opacity: black}} />}
    </AbsoluteFill>
  );
};
