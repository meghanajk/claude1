import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {progress, reveal} from '../anim';
import {colors, FONT, SAFE} from '../theme';

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Black for 6 frames, then a quick title punch-in from 1.35x to 1x.
  const punch = spring({frame: frame - 6, fps, config: {damping: 200, stiffness: 180}});
  const titleScale = interpolate(punch, [0, 1], [1.35, 1]);
  // Title then eases up to make room for the hook.
  const lift = progress(frame, 42, 16);

  return (
    <AbsoluteFill style={{backgroundColor: '#000', fontFamily: FONT, alignItems: 'center', padding: `0 ${SAFE.x}px`}}>
      <div
        style={{
          position: 'absolute',
          top: interpolate(lift, [0, 1], [700, 330]),
          width: '100%',
          textAlign: 'center',
          transform: `scale(${titleScale * interpolate(lift, [0, 1], [1, 0.86])})`,
          opacity: punch,
        }}
      >
        <div style={{color: colors.white, fontWeight: 800, fontSize: 128, lineHeight: 1.0, letterSpacing: 1}}>
          EYE TRICK
          <br />
          CHALLENGE 👀
        </div>
        <div style={{...reveal(frame, 16, 10), color: colors.yellow, fontWeight: 800, fontSize: 92, marginTop: 26}}>
          కళ్లకు సవాల్!
        </div>
      </div>

      <div style={{position: 'absolute', top: 870, left: SAFE.x, right: SAFE.x, textAlign: 'center'}}>
        <div style={{...reveal(frame, 54, 10), height: 4, width: 120, background: colors.yellow, margin: '0 auto 44px'}} />
        <div style={{...reveal(frame, 56, 10), color: colors.white, fontWeight: 700, fontSize: 54, lineHeight: 1.22}}>
          Think you have sharp eyes? Prove it! Answer all 5 challenges and test your vision!
        </div>
        <div style={{...reveal(frame, 66, 10), color: colors.muted, fontWeight: 500, fontSize: 42, lineHeight: 1.45, marginTop: 30}}>
          నీ కళ్లు చాలా షార్ప్ అనుకుంటున్నావా? అయితే నిరూపించు! ఈ 5 ఛాలెంజ్‌లకు సమాధానం చెప్పు!
        </div>
        <div
          style={{
            ...reveal(frame, 88, 8, 0),
            display: 'inline-block',
            marginTop: 56,
            padding: '18px 34px 12px',
            background: colors.yellow,
            color: '#111',
            fontWeight: 800,
            fontSize: 50,
            letterSpacing: 2,
            borderRadius: 6,
            transform: `scale(${interpolate(progress(frame, 88, 8), [0, 1], [1.15, 1])})`,
          }}
        >
          5 QUESTIONS. 1 CHALLENGE.
        </div>
      </div>
    </AbsoluteFill>
  );
};
