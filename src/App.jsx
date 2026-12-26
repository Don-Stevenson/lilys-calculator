import { useEffect, useReducer, useSyncExternalStore } from 'react'

import './App.css'
import Heart from './Heart.jsx'
import { PenguinChick, PenguinFace } from './Penguin.jsx'
import {
  emptyCalculator,
  formatNumber,
  isOperator,
  pressKey,
  roundAnswer,
} from './calculator.js'

const operators = {
  '+': { symbol: '+', name: 'plus', question: 'Plus how many?' },
  '-': { symbol: '−', name: 'minus', question: 'Take away how many?' },
  '*': { symbol: '×', name: 'times', question: 'Times how many?' },
  '/': { symbol: '÷', name: 'divided by', question: 'Shared by how many?' },
}

const keys = [
  '7',
  '8',
  '9',
  '/',
  '4',
  '5',
  '6',
  '*',
  '1',
  '2',
  '3',
  '-',
  '0',
  '.',
  '+',
  'clear',
  '=',
  'back',
]

const keyboardShortcuts = {
  Enter: '=',
  Backspace: 'back',
  Delete: 'clear',
  Escape: 'clear',
  x: '*',
  X: '*',
}

const heartColors = ['var(--pink)', 'var(--blue)', 'var(--purple)']

// Wide screens have room for 50 penguins on each side of the calculator.
// Smaller ones show up to 20 underneath it. App.css uses the same width.
const wideScreen = window.matchMedia('(min-width: 900px)')
const CHICKS_PER_SIDE = 50
const MOST_CHICKS_BELOW = 20

function useIsWide() {
  return useSyncExternalStore(
    onChange => {
      wideScreen.addEventListener('change', onChange)
      return () => wideScreen.removeEventListener('change', onChange)
    },
    () => wideScreen.matches,
  )
}

function countableAnswer({ status, answer }, most) {
  if (status !== 'answer') return 0
  const rounded = roundAnswer(answer)
  const canCount = Number.isInteger(rounded) && rounded > 0 && rounded <= most
  return canCount ? rounded : 0
}

function whatPenguinSays(state, chicks) {
  const { tokens, status, error, needsNumber } = state
  if (error === 'divide-by-zero') return "Uh-oh! We can't share with 0 friends."
  if (error === 'too-big') return 'Whoa! That number is too big for me!'

  if (status === 'answer') {
    if (chicks === 1) return 'Ta-da! 1 penguin came to see!'
    if (chicks) return `Ta-da! ${chicks} penguins came to see!`
    return `Ta-da! Here's the answer!`
  }

  if (tokens.length === 0) return "Hi! This is Lily's calculator!"
  const last = tokens.at(-1)
  if (isOperator(last)) {
    return needsNumber ? 'I need one more number!' : operators[last].question
  }
  return tokens.length === 1
    ? 'Now pick a heart!'
    : 'Press the big heart for the answer!'
}

function Key({ value, onPress }) {
  const press = () => onPress(value)

  if (operators[value]) {
    const { symbol, name } = operators[value]
    return (
      <button
        type="button"
        className={`key heart-key ${name.split(' ')[0]}`}
        aria-label={name}
        onClick={press}
      >
        <Heart />
        <span>{symbol}</span>
      </button>
    )
  }
  if (value === '=') {
    return (
      <button
        type="button"
        className="key heart-key equals"
        aria-label="equals"
        onClick={press}
      >
        <Heart />
        <span>=</span>
      </button>
    )
  }
  if (value === 'clear') {
    return (
      <button type="button" className="key helper" onClick={press}>
        Start over
      </button>
    )
  }
  if (value === 'back') {
    return (
      <button type="button" className="key helper" onClick={press}>
        Go back
      </button>
    )
  }
  return (
    <button
      type="button"
      className={`key number ${value === '0' ? 'zero' : ''}`}
      aria-label={value === '.' ? 'point' : undefined}
      onClick={press}
    >
      {value}
    </button>
  )
}

function Display({ state }) {
  const { tokens, status, answer } = state
  const answerText = status === 'answer' ? formatNumber(answer) : ''

  return (
    <div className={`display ${answerText ? 'has-answer' : ''}`}>
      <div className="sum">
        {/* The inner box lets long sums wrap while keeping the newest line in view. */}
        <div>
          {tokens.length === 0 && <span className="empty">0</span>}
          {tokens.map((token, i) =>
            isOperator(token) ? (
              <span
                key={i}
                className={`operator ${operators[token].name.split(' ')[0]}`}
              >
                {` ${operators[token].symbol} `}
              </span>
            ) : (
              <span key={i} className="amount">
                {formatNumber(token)}
              </span>
            ),
          )}
        </div>
      </div>
      <output
        className="answer"
        style={{ '--fit': `${150 / (answerText.length + 2)}cqw` }}
      >
        {answerText && `= ${answerText}`}
      </output>
    </div>
  )
}

function HeartBurst() {
  return (
    <div className="burst" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <Heart
          key={i}
          style={{
            color: heartColors[i % heartColors.length],
            '--x': `${Math.round(Math.cos((i / 14) * Math.PI * 2) * (120 + (i % 3) * 45))}px`,
            '--y': `${Math.round(Math.sin((i / 14) * Math.PI * 2) * 110 - 130)}px`,
            '--size': `${20 + (i % 4) * 8}px`,
            '--turn': `${(i % 5) * 16 - 32}deg`,
          }}
        />
      ))}
    </div>
  )
}

// Little penguins in groups of ten, so big answers are easy to count.
function Flock({ side, count, startAt = 0, total }) {
  const pause = Math.min(60, 2000 / total)
  const groups = Array.from({ length: Math.ceil(count / 10) }, (_, group) =>
    Math.min(10, count - group * 10),
  )

  return (
    <div className={`flock ${side}`}>
      {groups.map((size, group) => (
        <div className="ten" key={group}>
          {Array.from({ length: size }, (_, i) => (
            <PenguinChick
              key={i}
              style={{ '--wait': `${(startAt + group * 10 + i) * pause}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function App() {
  const [state, press] = useReducer(pressKey, emptyCalculator)
  const isWide = useIsWide()
  const chicks = countableAnswer(
    state,
    isWide ? CHICKS_PER_SIDE * 2 : MOST_CHICKS_BELOW,
  )
  const chicksOnLeft = Math.min(chicks, CHICKS_PER_SIDE)
  const mood = { typing: 'calm', answer: 'happy', error: 'oops' }[state.status]

  useEffect(() => {
    const onKeyDown = event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const key = keyboardShortcuts[event.key] ?? event.key
      if (!keys.includes(key)) return
      // Stops Enter from also clicking the last button that was tapped.
      event.preventDefault()
      press(key)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main>
      <h1>Lily's Awesome Calculator</h1>

      <p className="speech" aria-live="polite">
        {whatPenguinSays(state, chicks)}
      </p>

      <div className="stage">
        {isWide && (
          <Flock
            key={`left-${state.cheers}`}
            side="left"
            count={chicksOnLeft}
            total={chicks}
          />
        )}
        <div className={`penguin penguin-${mood}`}>
          <div className="flipper left" />
          <div className="flipper right" />
          <div className="foot left" />
          <div className="foot right" />
          <div className="body">
            <PenguinFace mood={mood} />
            <div className="belly">
              <Display state={state} />
              <div className="keypad">
                {keys.map(key => (
                  <Key key={key} value={key} onPress={press} />
                ))}
              </div>
            </div>
          </div>
          {state.status === 'answer' && <HeartBurst key={state.cheers} />}
        </div>
        {isWide ? (
          <Flock
            key={`right-${state.cheers}`}
            side="right"
            count={chicks - chicksOnLeft}
            startAt={chicksOnLeft}
            total={chicks}
          />
        ) : (
          <Flock
            key={`below-${state.cheers}`}
            side="below"
            count={chicks}
            total={chicks}
          />
        )}
      </div>

      <footer>Thanks for using Lily's calculator 🩷💙💜</footer>
    </main>
  )
}

export default App
