import { act, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import '@testing-library/jest-dom'

import App, { getTopScore, setTopScore } from '../components/App/App'
import { generateAllPairs } from '../helpers'
import {
  GAME_TIMEOUT_IN_MS,
  GAMES_WON_KEY,
  INITIAL_HEARTS,
  INITIAL_SCORE,
  TOP_SCORE_KEY,
} from '../constants'

test('renders without crashing', () => {
  render(<App />)
  expect(screen.getByRole('main')).toBeInTheDocument()
})

test('is initialized correctly', () => {
  const { getByLabelText, queryByLabelText } = render(<App />)

  expect(getByLabelText('start')).toBeInTheDocument()
  expect(queryByLabelText('scores')).not.toBeInTheDocument()
  expect(queryByLabelText('final score')).not.toBeInTheDocument()
})

test('sets main scene correctly', () => {
  render(<App />)
  act(() => screen.getByRole('button').click())

  expect(screen.getByLabelText('score').textContent).toBe(String(INITIAL_SCORE))
  expect(screen.queryByLabelText('lives').textContent.length).toBe(
    INITIAL_HEARTS * 2,
  )

  expect(screen.queryByLabelText('start')).not.toBeInTheDocument()
  expect(screen.getByLabelText('scores')).toBeInTheDocument()
  expect(screen.queryByLabelText('final score')).not.toBeInTheDocument()
})

it('renders outro when lives are gone', () => {
  vi.useFakeTimers()

  render(<App />)
  act(() => screen.getByRole('button').click())

  act(() => {
    vi.advanceTimersByTime(5000)
  })
  act(() => {
    vi.advanceTimersByTime(5000)
  })
  act(() => {
    vi.advanceTimersByTime(5000)
  })

  expect(screen.queryByLabelText('start')).not.toBeInTheDocument()
  expect(screen.queryByLabelText('scores')).not.toBeInTheDocument()
  expect(screen.getByLabelText('final score')).toBeInTheDocument()
  expect(screen.getByText('GAME OVER')).toBeInTheDocument()
})

it('counts one win only after all pairs are solved and stays finished', () => {
  vi.useFakeTimers()
  localStorage.removeItem(GAMES_WON_KEY)
  localStorage.removeItem(TOP_SCORE_KEY)
  try {
    render(<App />)
    act(() => screen.getByRole('button').click())
    const remaining = new Set(generateAllPairs().map(([a, b]) => `${a}x${b}`))

    while (remaining.size > 0) {
      expect(localStorage.getItem(GAMES_WON_KEY)).toBeNull()
      const task = screen.getByLabelText('current task').textContent
      if (remaining.size === 1) {
        act(() => {
          vi.advanceTimersByTime(GAME_TIMEOUT_IN_MS)
        })
        expect(localStorage.getItem(GAMES_WON_KEY)).toBeNull()
        expect(screen.getByLabelText('current task')).toHaveTextContent(task)
      }
      expect(remaining.delete(task)).toBe(true)
      const [left, right] = task.split('x').map(Number)
      act(() => {
        vi.advanceTimersByTime(500)
      })
      for (const key of String(left * right)
        .split('')
        .concat('enter')) {
        fireEvent.click(document.querySelector(`[data-key="${key}"]`))
      }
    }

    expect(localStorage.getItem(GAMES_WON_KEY)).toBe('1')
    expect(screen.getByLabelText('final score')).toHaveTextContent(
      String(generateAllPairs().length),
    )
    expect(getTopScore()).toBe(String(generateAllPairs().length))
    expect(screen.getByText('YOU WON!')).toBeInTheDocument()
    expect(screen.queryByText('GAME OVER')).not.toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(GAME_TIMEOUT_IN_MS)
    })
    expect(screen.queryByLabelText('current task')).not.toBeInTheDocument()
    expect(localStorage.getItem(GAMES_WON_KEY)).toBe('1')
  } finally {
    vi.useRealTimers()
    localStorage.removeItem(GAMES_WON_KEY)
    localStorage.removeItem(TOP_SCORE_KEY)
  }
})

describe('getTopScore', () => {
  beforeEach(() => {
    localStorage.removeItem(TOP_SCORE_KEY)
  })

  it('returns "0" by default', () => {
    expect(getTopScore()).toBe(String(0))
  })

  const numberValues = [1, 100]

  numberValues.forEach((value) => {
    it(`returns previously set Number "${value}"`, () => {
      setTopScore(String(value))
      expect(getTopScore()).toBe(String(value))
    })
  })

  const nonNumberValues = [null, 'NaN', NaN, Infinity, 'abc']
  nonNumberValues.forEach((value) => {
    it(`returns "0" instead of non-Number "${value}"`, () => {
      setTopScore(String(value))
      expect(getTopScore()).toBe('0')
    })
  })
})
