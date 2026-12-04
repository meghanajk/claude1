import React from 'react';
import {useCurrentFrame} from 'remotion';
import {reveal} from '../anim';
import {colors, FONT} from '../theme';

export const Explanation: React.FC<{start: number; en: string; te: string}> = ({start, en, te}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  return (
    <div style={{textAlign: 'center', fontFamily: FONT}}>
      <div style={{...reveal(frame, start, 10, 16), color: colors.white, fontWeight: 700, fontSize: 42, lineHeight: 1.22}}>
        {en}
      </div>
      <div style={{...reveal(frame, start + 6, 10, 16), color: colors.muted, fontWeight: 500, fontSize: 38, lineHeight: 1.4, marginTop: 14}}>
        {te}
      </div>
    </div>
  );
};
