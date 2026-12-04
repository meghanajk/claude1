import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {COLORS, FONT, FONT_TE} from '../theme';

/** Short bilingual explanation that slides up. Local frame 0 = appear. */
export const Explanation: React.FC<{en: string; te: string}> = ({en, te}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 30}px)`, textAlign: 'center', maxWidth: 930}}>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: COLORS.white}}>{en}</div>
      <div style={{fontFamily: FONT_TE, fontWeight: 600, fontSize: 37, lineHeight: 1.5, color: COLORS.muted, marginTop: 10}}>
        {te}
      </div>
    </div>
  );
};
