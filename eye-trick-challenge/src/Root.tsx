import React from 'react';
import {Composition} from 'remotion';
import {EyeTrickChallenge, TOTAL_FRAMES} from './Video';
import {FPS, HEIGHT, WIDTH} from './theme';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="EyeTrickChallenge"
    component={EyeTrickChallenge}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
