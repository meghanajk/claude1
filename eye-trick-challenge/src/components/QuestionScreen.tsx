import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {progress, reveal} from '../anim';
import {Question} from '../data';
import {colors, FONT, SAFE} from '../theme';
import {AnswerReveal} from './AnswerReveal';
import {Countdown} from './Countdown';
import {Explanation} from './Explanation';

export const COUNTDOWN_START = 15; // frames into the scene
export const QUESTION_FRAMES = 225; // 7.5 s
const QUESTION_BOTTOM = 300; // keep clear of the Shorts caption area

export const QuestionScreen: React.FC<{q: Question; index: number; total: number}> = ({q, index, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const answerAt = COUNTDOWN_START + 5 * fps;
  const explainAt = answerAt + 14;

  // Image: quick settle in, then a slow, barely noticeable push in while viewers think.
  const imgIn = progress(frame, 2, 12);
  const imgScale = interpolate(imgIn, [0, 1], [0.96, 1]) * interpolate(frame, [0, QUESTION_FRAMES], [1, 1.035]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        fontFamily: FONT,
        padding: `${SAFE.top}px ${SAFE.x}px ${QUESTION_BOTTOM}px`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Progress: question number + 5 segments */}
      <div style={{display: 'flex', alignItems: 'center', gap: 24, flexShrink: 0}}>
        <div style={{color: colors.white, fontWeight: 700, fontSize: 34, letterSpacing: 3, paddingTop: 6, whiteSpace: 'nowrap'}}>
          QUESTION {index + 1}/{total}
        </div>
        <div style={{flex: 1, display: 'flex', gap: 10}}>
          {Array.from({length: total}).map((_, i) => (
            <div key={i} style={{flex: 1, height: 6, borderRadius: 3, background: i <= index ? colors.yellow : colors.line}} />
          ))}
        </div>
      </div>

      {/* Question */}
      <div style={{textAlign: 'center', marginTop: 40, flexShrink: 0}}>
        <div style={{...reveal(frame, 0, 10), color: colors.yellow, fontWeight: 800, fontSize: 76, lineHeight: 1.05}}>
          {q.questionEn}
        </div>
        <div style={{...reveal(frame, 4, 10), color: colors.white, fontWeight: 700, fontSize: 52, lineHeight: 1.35, marginTop: 12}}>
          {q.questionTe}
        </div>
      </div>

      {/* Illusion image: clean rectangle, nothing applied to the picture itself */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          margin: '34px -30px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile(q.image)}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            border: `2px solid ${colors.line}`,
            borderRadius: 6,
            opacity: imgIn,
            transform: `scale(${imgScale})`,
          }}
        />
      </div>

      {/* Countdown, then answer + explanation, in one fixed-height zone */}
      <div style={{height: 450, flexShrink: 0, marginTop: 36, position: 'relative', margin: '36px -20px 0'}}>
        <div style={{position: 'absolute', top: 30, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Countdown start={COUNTDOWN_START} />
        </div>
        <AnswerReveal start={answerAt} en={q.answerEn} te={q.answerTe} />
        <div style={{marginTop: 22}}>
          <Explanation start={explainAt} en={q.explainEn} te={q.explainTe} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
