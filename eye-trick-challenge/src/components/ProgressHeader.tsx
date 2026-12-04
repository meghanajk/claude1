import React from 'react';
import {COLORS, FONT} from '../theme';

/** "QUESTION n / 5" pill plus a 5-segment progress bar. */
export const ProgressHeader: React.FC<{index: number; total: number}> = ({index, total}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%'}}>
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 34,
        letterSpacing: 3,
        color: COLORS.bg,
        background: COLORS.yellow,
        padding: '10px 26px',
        borderRadius: 999,
      }}
    >
      QUESTION {index} / {total}
    </div>
    <div style={{display: 'flex', gap: 12}}>
      {Array.from({length: total}).map((_, i) => (
        <div
          key={i}
          style={{
            width: 58,
            height: 12,
            borderRadius: 6,
            background: i < index ? COLORS.yellow : 'rgba(255,255,255,0.18)',
          }}
        />
      ))}
    </div>
  </div>
);
