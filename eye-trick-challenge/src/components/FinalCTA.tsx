import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, FONT_TE} from '../theme';
import {Background} from './Background';

/** Speech-bubble comment icon with bouncing typing dots. */
const CommentIcon: React.FC<{frame: number}> = ({frame}) => {
  const bob = Math.sin(frame * 0.18) * 10;
  return (
    <svg width={220} height={200} viewBox="0 0 220 200" style={{transform: `translateY(${bob}px)`}}>
      <path
        d="M30 20 h160 a20 20 0 0 1 20 20 v90 a20 20 0 0 1 -20 20 h-90 l-45 40 v-40 h-25 a20 20 0 0 1 -20 -20 v-90 a20 20 0 0 1 20 -20 z"
        fill={COLORS.yellow}
      />
      {[0, 1, 2].map((i) => {
        const y = 85 - Math.max(0, Math.sin(frame * 0.3 - i * 0.9)) * 14;
        return <circle key={i} cx={70 + i * 40} cy={y} r={13} fill={COLORS.bg} />;
      })}
    </svg>
  );
};

export const FinalCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const icon = spring({frame, fps, config: {damping: 9, stiffness: 150}});
  const te = spring({frame: frame - 6, fps, config: {damping: 14, stiffness: 140}});
  const en = spring({frame: frame - 16, fps, config: {damping: 14, stiffness: 140}});
  const arrow = interpolate(Math.sin(frame * 0.25), [-1, 1], [0, 18]);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', padding: '0 70px 220px'}}>
        <div style={{transform: `scale(${icon})`}}>
          <CommentIcon frame={frame} />
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: FONT_TE,
            fontWeight: 900,
            fontSize: 78,
            lineHeight: 1.45,
            color: COLORS.white,
            textAlign: 'center',
            opacity: te,
            transform: `scale(${0.8 + 0.2 * te})`,
          }}
        >
          మీ స్కోర్ ఎంత?
          <br />
          <span style={{color: COLORS.yellow}}>కామెంట్ చేయండి!</span>
          <br />
          <span style={{color: COLORS.red}}>మోసం చేయకండి!</span>
        </div>
        <div
          style={{
            marginTop: 40,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 54,
            lineHeight: 1.2,
            letterSpacing: 1,
            textAlign: 'center',
            color: COLORS.bg,
            background: COLORS.yellow,
            padding: '16px 36px',
            borderRadius: 24,
            opacity: en,
            transform: `translateY(${(1 - en) * 40}px)`,
          }}
        >
          WHAT'S YOUR SCORE? COMMENT BELOW!
        </div>
        <div style={{marginTop: 26, fontSize: 70, transform: `translateY(${arrow}px)`, opacity: en}}>👇</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
