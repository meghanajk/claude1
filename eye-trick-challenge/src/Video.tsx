import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FinalCTA} from './components/FinalCTA';
import {Intro} from './components/Intro';
import {QUESTION_FRAMES, QuestionScreen} from './components/QuestionScreen';
import {SceneFade} from './components/SceneFade';
import {Scoreboard} from './components/Scoreboard';
import {QUESTIONS} from './data';
import {loadFonts} from './fonts';
import {colors} from './theme';

loadFonts();

const INTRO_FRAMES = 135; // 4.5 s
const SCORE_FRAMES = 150; // 5.0 s
const CTA_FRAMES = 90; // 3.0 s

export const TOTAL_FRAMES = INTRO_FRAMES + QUESTIONS.length * QUESTION_FRAMES + SCORE_FRAMES + CTA_FRAMES; // 1500 = 50 s

export const EyeTrickChallenge: React.FC = () => {
  const scoreFrom = INTRO_FRAMES + QUESTIONS.length * QUESTION_FRAMES;
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg}}>
      <Sequence durationInFrames={INTRO_FRAMES} name="Intro">
        <SceneFade inFrames={0}>
          <Intro />
        </SceneFade>
      </Sequence>
      {QUESTIONS.map((q, i) => (
        <Sequence key={q.image} from={INTRO_FRAMES + i * QUESTION_FRAMES} durationInFrames={QUESTION_FRAMES} name={`Question ${i + 1}`}>
          <SceneFade>
            <QuestionScreen q={q} index={i} total={QUESTIONS.length} />
          </SceneFade>
        </Sequence>
      ))}
      <Sequence from={scoreFrom} durationInFrames={SCORE_FRAMES} name="Scoreboard">
        <SceneFade>
          <Scoreboard />
        </SceneFade>
      </Sequence>
      <Sequence from={scoreFrom + SCORE_FRAMES} durationInFrames={CTA_FRAMES} name="Final CTA">
        <SceneFade outFrames={18}>
          <FinalCTA />
        </SceneFade>
      </Sequence>
    </AbsoluteFill>
  );
};
