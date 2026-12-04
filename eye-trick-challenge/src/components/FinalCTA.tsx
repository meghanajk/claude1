import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {reveal} from '../anim';
import {colors, FONT, SAFE} from '../theme';

/** Simple speech bubble with three "typing" dots. */
const CommentIcon: React.FC<{frame: number}> = ({frame}) => {
  const dot = (i: number) => interpolate((frame - i * 5) % 30, [0, 8, 16, 30], [0.35, 1, 0.35, 0.35], {extrapolateLeft: 'clamp'});
  return (
    <svg width="200" height="176" viewBox="0 0 170 150">
      <path
        d="M20 10 H150 A14 14 0 0 1 164 24 V96 A14 14 0 0 1 150 110 H70 L36 140 L40 110 H20 A14 14 0 0 1 6 96 V24 A14 14 0 0 1 20 10 Z"
        fill="none"
        stroke={colors.yellow}
        strokeWidth="8"
        strokeLinejoin="round"
      />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={52 + i * 33} cy={60} r={10} fill={colors.yellow} opacity={dot(i)} />
      ))}
    </svg>
  );
};

export const FinalCTA: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg, fontFamily: FONT, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', padding: `0 ${SAFE.x}px`, marginTop: -160}}>
        <div style={reveal(frame, 0, 10)}>
          <CommentIcon frame={frame} />
        </div>
        <div style={{...reveal(frame, 4, 10), color: colors.white, fontWeight: 800, fontSize: 84, lineHeight: 1.3, marginTop: 30}}>
          మీ స్కోర్ ఎంత?
          <br />
          కామెంట్ చేయండి!
          <br />
          <span style={{color: colors.yellow}}>మోసం చేయకండి!</span>
        </div>
        <div style={{...reveal(frame, 12, 10), color: colors.white, fontWeight: 800, fontSize: 52, letterSpacing: 1, marginTop: 44, lineHeight: 1.15}}>
          WHAT&apos;S YOUR SCORE?
          <br />
          COMMENT BELOW!
        </div>
      </div>
    </AbsoluteFill>
  );
};
