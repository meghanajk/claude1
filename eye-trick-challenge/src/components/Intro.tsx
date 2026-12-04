import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {COLORS, FONT, FONT_TE} from '../theme';
import {Background} from './Background';

const appear = (frame: number, start: number, fps: number) =>
  spring({frame: frame - start, fps, config: {damping: 15, stiffness: 130}});

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // black screen -> background fades up
  const bgIn = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  // dramatic title zoom: huge + blurred -> settles, then slow push-in
  const t = spring({frame: frame - 4, fps, config: {damping: 13, stiffness: 90, mass: 0.9}});
  const titleScale = interpolate(t, [0, 1], [3.2, 1]) * interpolate(frame, [30, 150], [1, 1.06], {extrapolateLeft: 'clamp'});
  const titleBlur = interpolate(t, [0, 0.8], [18, 0], {extrapolateRight: 'clamp'});
  const te = appear(frame, 22, fps);
  const hookEn = appear(frame, 48, fps);
  const hookTe = appear(frame, 62, fps);
  const badge = appear(frame, 84, fps);
  const pulse = 1 + 0.03 * Math.sin(((frame - 84) / fps) * Math.PI * 2);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{opacity: bgIn}}>
        <Background />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', padding: '0 70px'}}>
        {/* Title */}
        <div
          style={{
            marginTop: 400,
            textAlign: 'center',
            transform: `scale(${titleScale})`,
            filter: `blur(${titleBlur}px)`,
            opacity: interpolate(t, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
          }}
        >
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 132, lineHeight: 1.0, color: COLORS.white, letterSpacing: 2}}>
            EYE TRICK
          </div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 1.15, color: COLORS.yellow, letterSpacing: 2}}>
            CHALLENGE 👀
          </div>
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: FONT_TE,
            fontWeight: 800,
            fontSize: 74,
            lineHeight: 1.4,
            color: COLORS.bg,
            background: COLORS.yellow,
            padding: '4px 40px 10px',
            borderRadius: 22,
            opacity: te,
            transform: `scale(${0.6 + 0.4 * te})`,
          }}
        >
          కళ్లకు సవాల్!
        </div>

        {/* Hook */}
        <div style={{marginTop: 90, textAlign: 'center', maxWidth: 930}}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 50,
              lineHeight: 1.3,
              color: COLORS.white,
              opacity: hookEn,
              transform: `translateY(${(1 - hookEn) * 40}px)`,
            }}
          >
            Think you have sharp eyes? <span style={{color: COLORS.yellow}}>Prove it!</span> Answer all 5 challenges and test your vision!
          </div>
          <div
            style={{
              marginTop: 30,
              fontFamily: FONT_TE,
              fontWeight: 600,
              fontSize: 42,
              lineHeight: 1.55,
              color: COLORS.muted,
              opacity: hookTe,
              transform: `translateY(${(1 - hookTe) * 40}px)`,
            }}
          >
            నీ కళ్లు చాలా షార్ప్ అనుకుంటున్నావా? అయితే నిరూపించు! ఈ 5 ఛాలెంజ్‌లకు సమాధానం చెప్పు!
          </div>
        </div>

        {/* Badge */}
        <div
          style={{
            marginTop: 60,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 46,
            letterSpacing: 3,
            color: COLORS.yellow,
            border: `4px solid ${COLORS.yellow}`,
            borderRadius: 999,
            padding: '14px 44px',
            opacity: badge,
            transform: `scale(${(0.7 + 0.3 * badge) * (frame > 84 ? pulse : 1)})`,
          }}
        >
          5 QUESTIONS. 1 CHALLENGE.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
