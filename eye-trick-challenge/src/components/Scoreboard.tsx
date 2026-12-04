import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {SCORE_ROWS} from '../data';
import {COLORS, FONT, FONT_TE} from '../theme';
import {Background} from './Background';

const ROW_START = 22;
const ROW_GAP = 11;

/** Deterministic little sparkles around the 5/5 row. */
const Sparkles: React.FC<{frame: number}> = ({frame}) => {
  const pts = [
    [-0.012, 0.15], [-0.012, 0.5], [-0.012, 0.85], [1.012, 0.15], [1.012, 0.5], [1.012, 0.85],
  ];
  return (
    <>
      {pts.map(([x, y], i) => {
        const ph = (frame * 0.12 + i * 1.7) % (Math.PI * 2);
        const s = 0.5 + 0.5 * Math.sin(ph);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              width: 22,
              height: 22,
              transform: `translate(-50%,-50%) scale(${0.4 + 0.8 * s}) rotate(45deg)`,
              background: i % 2 ? COLORS.yellow : COLORS.green,
              opacity: 0.35 + 0.6 * s,
              borderRadius: 4,
            }}
          />
        );
      })}
    </>
  );
};

export const Scoreboard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const titleIn = spring({frame, fps, config: {damping: 13, stiffness: 140}});
  const trophy = spring({frame: frame - 4, fps, config: {damping: 8, stiffness: 160}});

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{alignItems: 'center', padding: '200px 70px 0'}}>
        <div style={{fontSize: 130, lineHeight: 1.1, transform: `scale(${trophy}) rotate(${(1 - trophy) * -30}deg)`}}>🏆</div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 64,
            lineHeight: 1.15,
            color: COLORS.white,
            textAlign: 'center',
            marginTop: 10,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 30}px)`,
          }}
        >
          YOUR SCORE – <span style={{color: COLORS.yellow}}>FINAL REVEAL</span>
        </div>

        {/* Header row */}
        <div
          style={{
            marginTop: 40,
            width: '100%',
            display: 'flex',
            padding: '0 28px 14px',
            borderBottom: `2px solid ${COLORS.line}`,
            opacity: interpolate(frame, [10, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          }}
        >
          <div style={{width: 300, paddingRight: 10}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, color: COLORS.muted, letterSpacing: 1}}>CORRECT ANSWERS</div>
            <div style={{fontFamily: FONT_TE, fontWeight: 600, fontSize: 28, color: COLORS.muted, lineHeight: 1.5}}>సరైన సమాధానాలు</div>
          </div>
          <div style={{flex: 1}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 26, color: COLORS.muted, letterSpacing: 1}}>YOUR LEVEL</div>
            <div style={{fontFamily: FONT_TE, fontWeight: 600, fontSize: 28, color: COLORS.muted, lineHeight: 1.5}}>మీ స్థాయి</div>
          </div>
        </div>

        {/* Rows */}
        <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 20, marginTop: 24}}>
          {SCORE_ROWS.map((row, i) => {
            const st = ROW_START + i * ROW_GAP;
            const p = spring({frame: frame - st, fps, config: {damping: 15, stiffness: 150}});
            const top = row.top;
            const celebrate = top ? 1 + 0.025 * Math.sin(((frame - st) / fps) * Math.PI * 3) : 1;
            return (
              <div
                key={row.range}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '24px 28px',
                  borderRadius: 24,
                  background: top ? 'rgba(46,229,122,0.14)' : COLORS.card,
                  border: `3px solid ${top ? COLORS.green : 'transparent'}`,
                  boxShadow: top ? `0 0 ${40 + 20 * Math.sin(frame * 0.2)}px rgba(46,229,122,0.35)` : 'none',
                  opacity: p,
                  transform: `translateX(${(1 - p) * 120}px) scale(${frame > st + 10 ? celebrate : 1})`,
                }}
              >
                {top && frame > st + 8 && <Sparkles frame={frame} />}
                <div style={{width: 300}}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontFamily: FONT,
                      fontWeight: 900,
                      fontSize: 60,
                      color: top ? COLORS.bg : COLORS.bg,
                      background: top ? COLORS.green : COLORS.yellow,
                      borderRadius: 16,
                      padding: '2px 22px',
                      minWidth: 120,
                      textAlign: 'center',
                    }}
                  >
                    {row.range}
                  </span>
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: top ? COLORS.green : COLORS.white}}>
                    {row.en}
                  </div>
                  <div style={{fontFamily: FONT_TE, fontWeight: 600, fontSize: 35, lineHeight: 1.5, color: top ? COLORS.green : COLORS.muted}}>
                    {row.te}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
