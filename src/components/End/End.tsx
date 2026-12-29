import * as React from 'react'

import { CROWN_EMOJI } from '../../constants'

const EndScene = ({
  score = 0,
  onClick,
  gamesWon,
  won = false,
}: {
  score: number
  onClick: () => void
  gamesWon: number
  won?: boolean
}): React.ReactElement => (
  <div className={'endScene'}>
    {won ? <span role={'img'}>{CROWN_EMOJI.repeat(3)}</span> : null}
    <div className={'gameOver'}>{won ? 'YOU WON!' : 'GAME OVER'}</div>
    <div className={'finalScore'} aria-label="final score">
      {'Score: '}
      {score}
    </div>
    <p>Games Won: {gamesWon}</p>
    <button className={'restartButton'} aria-label="restart" onClick={onClick}>
      {'RE-START'}
    </button>
  </div>
)

export default EndScene
