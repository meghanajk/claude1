import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, FONT} from '../theme';

/** 5 -> 1, one number per second, with a thin bar that drains each second. */
export const Countdown: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame - start;
  if (t < 0 || t >= 5 * fps) return null;

  const index = Math.floor(t / fps);
  const local = t - index * fps;
  const value = 5 - index;
  const pop = interpolate(local, [0, 6], [1.18, 1], {extrapolateRight: 'clamp'});
  const fade = interpolate(local, [0, 4], [0.4, 1], {extrapolateRight: 'clamp'});
  const remaining = 1 - (t + 1) / (5 * fps);

  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT}}>
      <div
        style={{
          width: 176,
          height: 176,
          borderRadius: '50%',
          border: `6px solid ${colors.yellow}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            color: colors.yellow,
            fontWeight: 800,
            fontSize: 120,
            lineHeight: 1,
            paddingTop: 14,
            transform: `scale(${pop})`,
            opacity: fade,
          }}
        >
          {value}
        </div>
      </div>
      <div style={{width: 420, height: 8, background: colors.line, borderRadius: 4, marginTop: 34, overflow: 'hidden'}}>
        <div style={{width: `${remaining * 100}%`, height: '100%', background: colors.yellow}} />
      </div>
    </div>
  );
};
