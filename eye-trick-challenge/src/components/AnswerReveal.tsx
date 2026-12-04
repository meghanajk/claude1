import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, FONT} from '../theme';

export const AnswerReveal: React.FC<{start: number; en: string; te: string}> = ({start, en, te}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < start) return null;
  const s = spring({frame: frame - start, fps, config: {damping: 16, stiffness: 170, mass: 0.8}});
  const teIn = interpolate(frame - start, [6, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <div style={{textAlign: 'center', fontFamily: FONT}}>
      <div
        style={{
          display: 'inline-block',
          background: colors.green,
          color: '#0b2416',
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1,
          padding: '26px 44px 14px',
          borderRadius: 8,
          transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
          opacity: Math.min(1, s * 1.6),
        }}
      >
        {en}
      </div>
      <div style={{color: colors.green, fontWeight: 700, fontSize: 56, marginTop: 22, opacity: teIn}}>{te}</div>
    </div>
  );
};
