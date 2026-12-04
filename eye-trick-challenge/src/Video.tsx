import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {QUESTIONS} from './data';
import {T} from './theme';
import {loadFonts} from './fonts';
import {SceneFade} from './components/SceneFade';
import {Intro} from './components/Intro';
import {QuestionScreen} from './components/QuestionScreen';
import {Scoreboard} from './components/Scoreboard';
import {FinalCTA} from './components/FinalCTA';

loadFonts();

type Scene = {key: string; duration: number; el: React.ReactNode};

export const SCENES: Scene[] = [
  {key: 'intro', duration: T.intro, el: <Intro />},
  ...QUESTIONS.map((q) => ({
    key: `q${q.id}`,
    duration: T.question,
    el: <QuestionScreen q={q} total={QUESTIONS.length} />,
  })),
  {key: 'score', duration: T.score, el: <Scoreboard />},
  {key: 'cta', duration: T.cta, el: <FinalCTA />},
];

/** Start frame of every scene (scenes overlap by T.overlap for cross-fades). */
export const sceneStarts = () => {
  let t = 0;
  return SCENES.map((s, i) => {
    const start = t;
    t += s.duration - (i < SCENES.length - 1 ? T.overlap : 0);
    return start;
  });
};

export const TOTAL_FRAMES = (() => {
  const starts = sceneStarts();
  return starts[starts.length - 1] + SCENES[SCENES.length - 1].duration;
})();

export const EyeTrickChallenge: React.FC = () => {
  const starts = sceneStarts();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SCENES.map((s, i) => (
        <Sequence key={s.key} from={starts[i]} durationInFrames={s.duration} name={s.key}>
          <SceneFade fadeIn={i === 0 ? 0 : T.overlap} fadeOutToBlack={i === SCENES.length - 1 ? 22 : 0}>
            {s.el}
          </SceneFade>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
