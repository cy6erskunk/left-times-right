import React from 'react'

import { CROWN_EMOJI } from '../../constants'

interface StartSceneProps {
  onClick: () => void
  topScore: string
  gamesWon: number
}

const StartScene: React.FC<StartSceneProps> = ({
  onClick,
  topScore,
  gamesWon,
}) => (
  <div className={'startScene'} role="group" aria-label="start">
    <button onClick={onClick} className={'startButton'}>
      {'START'}
    </button>
    {topScore && Number(topScore) > 0 ? (
      <div className={'topScore'}>
        <span role={'img'}>{CROWN_EMOJI}</span>
        {topScore}
        <span role={'img'}>{CROWN_EMOJI}</span>
      </div>
    ) : null}
    {gamesWon && Number(gamesWon) >= 0 ? (
      <div className={'topScore'}>
        <span role={'img'}>{CROWN_EMOJI.repeat(3)}</span>
        {gamesWon}
        <span role={'img'}>{CROWN_EMOJI.repeat(3)}</span>
      </div>
    ) : null}
  </div>
)

export default StartScene
