import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT} from '../theme';

/**
 * 5 → 1 countdown (one number per second) with a draining ring.
 * Local frame 0 = start of the countdown; runs for `seconds * fps` frames.
 */
export const Countdown: React.FC<{seconds?: number; size?: number}> = ({
  seconds = 5,
  size = 230,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = seconds * fps;
  const f = Math.min(Math.max(frame, 0), total - 1);
  const n = seconds - Math.floor(f / fps);
  const inSec = f % fps;
  const pop = spring({frame: inSec, fps, config: {damping: 11, stiffness: 180, mass: 0.6}});
  const scale = interpolate(pop, [0, 1], [1.45, 1]);
  const progress = 1 - f / total;
  const r = size / 2 - 12;
  const c = 2 * Math.PI * r;
  const urgent = n <= 2;
  const color = urgent ? '#FF9F1C' : COLORS.yellow;
  return (
    <div style={{position: 'relative', width: size, height: size}}>
      <svg width={size} height={size} style={{position: 'absolute', inset: 0}}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={14} fill="rgba(0,0,0,0.35)" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={14}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size * 0.52,
          color,
          transform: `scale(${scale})`,
          textShadow: `0 0 40px ${color}55`,
          paddingTop: size * 0.05,
        }}
      >
        {n}
      </div>
    </div>
  );
};
