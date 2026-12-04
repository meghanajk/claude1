import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {progress, reveal} from '../anim';
import {SCORE_ROWS} from '../data';
import {colors, FONT, SAFE} from '../theme';

const ROW_START = 22;
const ROW_GAP = 12;

export const Scoreboard: React.FC = () => {
  const frame = useCurrentFrame();
  const lastRowAt = ROW_START + (SCORE_ROWS.length - 1) * ROW_GAP;
  const celebrate = progress(frame, lastRowAt + 10, 12);
  const pulse = interpolate(frame, [lastRowAt + 10, lastRowAt + 18, lastRowAt + 28], [1, 1.04, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: colors.bg, fontFamily: FONT}}>
      <div style={{position: 'absolute', top: SAFE.top + 40, left: SAFE.x, right: SAFE.x, textAlign: 'center'}}>
        <div style={{...reveal(frame, 0, 10), color: colors.white, fontWeight: 800, fontSize: 84, lineHeight: 1.1}}>
          🏆 YOUR SCORE
        </div>
        <div style={{...reveal(frame, 3, 10), color: colors.yellow, fontWeight: 800, fontSize: 52, letterSpacing: 4, marginTop: 12}}>
          FINAL REVEAL
        </div>
      </div>

      <div style={{position: 'absolute', top: 520, left: SAFE.x, right: SAFE.x}}>
        {/* header */}
        <div
          style={{
            ...reveal(frame, 10, 10),
            display: 'flex',
            paddingBottom: 18,
            borderBottom: `2px solid ${colors.line}`,
            color: colors.muted,
            fontWeight: 700,
          }}
        >
          <div style={{width: 360}}>
            <div style={{fontSize: 30, letterSpacing: 1}}>CORRECT ANSWERS</div>
            <div style={{fontSize: 30, fontWeight: 500}}>సరైన సమాధానాలు</div>
          </div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 30, letterSpacing: 1}}>YOUR LEVEL</div>
            <div style={{fontSize: 30, fontWeight: 500}}>మీ స్థాయి</div>
          </div>
        </div>

        {SCORE_ROWS.map((row, i) => {
          const isTop = i === SCORE_ROWS.length - 1;
          const teOnly = row.te.includes(' – ') ? row.te.split(' – ')[1] : row.te;
          return (
            <div
              key={row.score}
              style={{
                ...reveal(frame, ROW_START + i * ROW_GAP, 10, 0),
                transform: `translateX(${(1 - progress(frame, ROW_START + i * ROW_GAP, 10)) * -40}px) scale(${isTop ? pulse : 1})`,
                display: 'flex',
                alignItems: 'center',
                padding: '34px 20px 26px',
                margin: '0 -20px',
                borderBottom: isTop ? 'none' : `2px solid ${colors.line}`,
                borderRadius: isTop ? 8 : 0,
                background: isTop ? `rgba(46, 204, 113, ${0.16 * celebrate})` : 'transparent',
                outline: isTop ? `3px solid rgba(46, 204, 113, ${celebrate})` : 'none',
              }}
            >
              <div style={{width: 360, color: colors.yellow, fontWeight: 800, fontSize: 108, lineHeight: 1, paddingTop: 8}}>
                {row.score}
              </div>
              <div style={{flex: 1}}>
                <div style={{color: isTop ? colors.green : colors.white, fontWeight: 800, fontSize: 60, lineHeight: 1.1}}>
                  {row.en}
                </div>
                <div style={{color: isTop ? colors.green : colors.muted, fontWeight: 500, fontSize: 42, marginTop: 6}}>
                  {teOnly}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
