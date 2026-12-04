import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';
import {Question} from '../data';
import {COLORS, FONT, FONT_TE, SAFE, T} from '../theme';
import {Background} from './Background';
import {ProgressHeader} from './ProgressHeader';
import {Countdown} from './Countdown';
import {AnswerReveal} from './AnswerReveal';
import {Explanation} from './Explanation';

const REVEAL = T.qEnter + T.countdown; // frame the answer appears

export const QuestionScreen: React.FC<{q: Question; total: number}> = ({q, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleIn = spring({frame, fps, config: {damping: 14, stiffness: 140}});
  const teIn = spring({frame: frame - 5, fps, config: {damping: 14, stiffness: 140}});
  const cardIn = spring({frame: frame - 3, fps, config: {damping: 16, stiffness: 120}});
  // subtle, continuous zoom on the whole image card (never crops the illusion)
  const zoom = interpolate(frame, [0, T.question], [0.97, 1.03]);
  const revealed = frame >= REVEAL;
  const revealP = interpolate(frame, [REVEAL, REVEAL + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const countdownOut = interpolate(frame, [REVEAL - 2, REVEAL + 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flash = interpolate(frame, [REVEAL, REVEAL + 3, REVEAL + 12], [0, 0.22, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // bottom zone grows on reveal so the image gets maximum space while counting
  const grow = spring({frame: frame - REVEAL, fps, config: {damping: 18, stiffness: 110}});
  const bottomH = interpolate(grow, [0, 1], [270, 520]);
  const borderColor = revealed ? COLORS.green : 'rgba(255,212,59,0.55)';

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill
        style={{
          padding: `${SAFE.top + 10}px ${SAFE.side}px 290px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <ProgressHeader index={q.id} total={total} />

        {/* Question */}
        <div style={{marginTop: 34, textAlign: 'center', width: '100%'}}>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 80,
              lineHeight: 1.08,
              color: COLORS.yellow,
              letterSpacing: 0.5,
              opacity: titleIn,
              transform: `translateY(${(1 - titleIn) * -40}px)`,
              textShadow: '0 4px 24px rgba(0,0,0,0.6)',
            }}
          >
            {q.questionEn}
          </div>
          <div
            style={{
              fontFamily: FONT_TE,
              fontWeight: 700,
              fontSize: 54,
              lineHeight: 1.5,
              marginTop: 10,
              color: COLORS.white,
              opacity: teIn,
              transform: `translateY(${(1 - teIn) * -30}px)`,
            }}
          >
            {q.questionTe}
          </div>
        </div>

        {/* Illusion image */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            marginTop: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '100%',
              maxHeight: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: cardIn,
              transform: `scale(${(0.85 + 0.15 * cardIn) * zoom})`,
            }}
          >
            <Img
              src={staticFile(q.image)}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: 26,
                background: q.imageBg,
                border: `6px solid ${borderColor}`,
                boxShadow: revealed
                  ? `0 0 ${50 * revealP}px rgba(46,229,122,0.55), 0 30px 80px rgba(0,0,0,0.6)`
                  : '0 30px 80px rgba(0,0,0,0.6)',
              }}
            />
          </div>
        </div>

        {/* Countdown / Answer zone */}
        <div
          style={{
            height: bottomH,
            flexShrink: 0,
            width: '100%',
            marginTop: 26,
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {countdownOut > 0 && (
            <div style={{position: 'absolute', top: 10, opacity: countdownOut}}>
              <Sequence from={T.qEnter} layout="none">
                <Countdown seconds={5} size={240} />
              </Sequence>
            </div>
          )}
          <Sequence from={REVEAL} layout="none">
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 22,
                width: '100%',
              }}
            >
              <AnswerReveal en={q.answerEn} te={q.answerTe} />
              <Sequence from={10} layout="none">
                <Explanation en={q.explainEn} te={q.explainTe} />
              </Sequence>
            </div>
          </Sequence>
        </div>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{backgroundColor: COLORS.green, opacity: flash, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};
