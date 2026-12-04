import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../theme';

/** Flat charcoal background with a very soft top light and edge vignette. */
export const Background: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 90% 55% at 50% 30%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 70%)',
      }}
    />
    <AbsoluteFill
      style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.75)'}}
    />
  </AbsoluteFill>
);
