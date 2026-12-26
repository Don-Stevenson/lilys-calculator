import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyCalculator, formatNumber, pressKey } from './calculator.js'

const press = (keys) =>
  keys.split(' ').reduce(pressKey, emptyCalculator)

const answerTo = (keys) => {
  const state = press(keys)
  return state.status === 'answer' ? formatNumber(state.answer) : state.error
}

const sums = {
  '7 + 7 =': '14',
  '7 - 9 =': '-2',
  '6 * 7 =': '42',
  '1 2 / 4 =': '3',
  '1 + 2 + 3 + 4 + 5 =': '15',
  '2 + 3 * 4 =': '14',
  '2 0 - 6 / 2 - 1 =': '16',
  '2 * 3 + 4 * 5 =': '26',
  '. 1 + . 2 =': '0.3',
  '1 0 / 4 =': '2.5',
  '0 0 7 + 1 =': '8',
  '9 9 9 * 9 9 9 =': '998,001',
  '5 / 0 =': 'divide-by-zero',
  '1 + 5 / 0 =': 'divide-by-zero',
}

for (const [keys, expected] of Object.entries(sums)) {
  test(`${keys} ${expected}`, () => assert.equal(answerTo(keys), expected))
}

test('an answer can be used in the next sum', () => {
  assert.equal(answerTo('2 + 3 = * 4 ='), '20')
  assert.equal(answerTo('1 0 / 3 = * 3 ='), '10')
  assert.equal(answerTo('3 - 5 = + 1 ='), '-1')
})

test('a digit after an answer or an oops starts a new sum', () => {
  assert.deepEqual(press('2 + 3 = 8').tokens, ['8'])
  assert.deepEqual(press('5 / 0 = 8').tokens, ['8'])
})

test('a second operator replaces the first', () => {
  assert.equal(answerTo('8 + - 3 ='), '5')
})

test('backspace', () => {
  assert.deepEqual(press('1 2 back').tokens, ['1'])
  assert.deepEqual(press('1 + back').tokens, ['1'])
  assert.deepEqual(press('1 back back').tokens, [])
  assert.deepEqual(press('1 + 2 = back').tokens, ['1', '+', '2'])
  assert.deepEqual(press('3 - 5 = + back back').tokens, [])
})

test('an unfinished sum asks for another number', () => {
  assert.equal(press('4 + =').needsNumber, true)
  assert.equal(press('4 + = 2').needsNumber, false)
})

test('huge answers are caught', () => {
  assert.equal(
    answerTo('9 9 9 9 9 9 9 9 9 * 9 9 9 9 9 9 9 9 9 ='),
    'too-big',
  )
})
