// All of the calculator's math lives here, with no React in it.
//
// A sum is a list of tokens, such as ['12', '+', '3', '*', '4'].
// Typed numbers are strings so we can add digits to them. A number carried over
// from the last answer is a real number, so 10 / 3 * 3 still comes back to 10.

const operations = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
}

const MAX_DIGITS = 9
const MAX_ANSWER = 999_999_999_999

export const emptyCalculator = {
  tokens: [],
  status: 'typing', // 'typing' | 'answer' | 'error'
  answer: null,
  error: null, // 'divide-by-zero' | 'too-big'
  needsNumber: false,
  cheers: 0,
}

export const isOperator = (token) => Object.hasOwn(operations, token)

// Times and divide go first, then plus and minus, left to right.
export function calculate(tokens) {
  const terms = [Number(tokens[0])]
  const pending = []

  for (let i = 1; i < tokens.length; i += 2) {
    const operator = tokens[i]
    const number = Number(tokens[i + 1])

    if (operator === '/' && number === 0) return { error: 'divide-by-zero' }

    if (operator === '*' || operator === '/') {
      terms.push(operations[operator](terms.pop(), number))
    } else {
      pending.push(operator)
      terms.push(number)
    }
  }

  const answer = terms.reduce((total, term, i) =>
    operations[pending[i - 1]](total, term),
  )

  if (Math.abs(answer) > MAX_ANSWER) return { error: 'too-big' }
  return { answer }
}

// Rounding for display also hides computer-math crumbs like 0.30000000000000004.
export function roundAnswer(number) {
  return Number(number.toFixed(6)) || 0
}

export function formatNumber(token) {
  if (typeof token === 'number') {
    return roundAnswer(token).toLocaleString('en-CA', {
      maximumFractionDigits: 6,
    })
  }
  const [whole, decimals] = token.split('.')
  const grouped = Number(whole).toLocaleString('en-CA')
  return decimals === undefined ? grouped : `${grouped}.${decimals}`
}

function typeNumber(state, key) {
  const tokens = state.status === 'typing' ? state.tokens : []
  const last = tokens.at(-1)
  const next = { ...emptyCalculator, cheers: state.cheers }

  if (typeof last !== 'string' || isOperator(last)) {
    const before = typeof last === 'number' ? tokens.slice(0, -1) : tokens
    return { ...next, tokens: [...before, key === '.' ? '0.' : key] }
  }

  if (key === '.' && last.includes('.')) return state
  if (key !== '.' && last.replace('.', '').length >= MAX_DIGITS) return state

  const number = last === '0' && key !== '.' ? key : last + key
  return { ...next, tokens: [...tokens.slice(0, -1), number] }
}

function typeOperator(state, operator) {
  if (state.status === 'error' || state.tokens.length === 0) return state

  const next = { ...emptyCalculator, cheers: state.cheers }
  if (state.status === 'answer') {
    return { ...next, tokens: [state.answer, operator] }
  }

  const { tokens } = state
  const before = isOperator(tokens.at(-1)) ? tokens.slice(0, -1) : tokens
  return { ...next, tokens: [...before, operator] }
}

function backspace(state) {
  const next = { ...emptyCalculator, cheers: state.cheers }
  // After an answer or an oops, the first press goes back to the sum.
  if (state.status !== 'typing') return { ...next, tokens: state.tokens }

  const { tokens } = state
  const last = tokens.at(-1)
  const shorter = typeof last === 'string' ? last.slice(0, -1) : ''
  const before = tokens.slice(0, -1)
  return { ...next, tokens: shorter ? [...before, shorter] : before }
}

function equals(state) {
  const { tokens, status, cheers } = state
  if (status !== 'typing' || tokens.length === 0) return state
  if (tokens.length === 1 || isOperator(tokens.at(-1))) {
    return { ...state, needsNumber: true }
  }

  const { answer, error } = calculate(tokens)
  if (error) return { ...state, status: 'error', error, needsNumber: false }
  return {
    ...state,
    status: 'answer',
    answer,
    needsNumber: false,
    cheers: cheers + 1,
  }
}

export function pressKey(state, key) {
  if (/^[0-9.]$/.test(key)) return typeNumber(state, key)
  if (isOperator(key)) return typeOperator(state, key)
  if (key === '=') return equals(state)
  if (key === 'back') return backspace(state)
  if (key === 'clear') return { ...emptyCalculator, cheers: state.cheers }
  return state
}
