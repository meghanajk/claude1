import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT, FONT_TE} from '../theme';

/** Dramatic green answer card (English + Telugu). Local frame 0 = reveal. */
export const AnswerReveal: React.FC<{en: string; te: string}> = ({en, te}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 10, stiffness: 160, mass: 0.7}});
  const scale = interpolate(s, [0, 1], [0.4, 1]);
  const rot = interpolate(s, [0, 1], [-6, 0]);
  const glow = interpolate(frame, [0, 8, 30], [0, 1, 0.45], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        transform: `scale(${scale}) rotate(${rot}deg)`,
        opacity: interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'}),
        background: `linear-gradient(180deg, ${COLORS.green}, ${COLORS.greenDeep})`,
        borderRadius: 32,
        padding: '18px 44px 22px',
        textAlign: 'center',
        boxShadow: `0 0 ${60 + 80 * glow}px rgba(46,229,122,${0.25 + 0.4 * glow})`,
        maxWidth: 920,
      }}
    >
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 66, lineHeight: 1.15, color: '#06210F', letterSpacing: 1}}>
        ✓ {en}
      </div>
      <div style={{fontFamily: FONT_TE, fontWeight: 800, fontSize: 44, lineHeight: 1.45, color: '#06210F'}}>
        {te}
      </div>
    </div>
  );
};
