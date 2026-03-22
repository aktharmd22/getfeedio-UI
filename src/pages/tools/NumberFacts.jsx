import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'

const TYPES = ['trivia', 'math', 'date', 'year']

function isPrime(n) {
  if (n < 2) return false
  for (let i = 2; i <= Math.sqrt(n); i++) if (n % i === 0) return false
  return true
}
function isFibonacci(n) {
  const isPerfectSquare = x => { const s = Math.floor(Math.sqrt(x)); return s * s === x }
  return isPerfectSquare(5 * n * n + 4) || isPerfectSquare(5 * n * n - 4)
}
function isPerfectSquare(n) { const s = Math.floor(Math.sqrt(n)); return s * s === n }
function isPerfect(n) {
  if (n < 2) return false
  let sum = 1
  for (let i = 2; i <= Math.sqrt(n); i++) if (n % i === 0) { sum += i; if (i !== n / i) sum += n / i }
  return sum === n
}
function factorize(n) {
  const factors = []
  for (let i = 2; i <= n; i++) while (n % i === 0) { factors.push(i); n /= i }
  return factors
}
function getTrivia(n) {
  const trivia = {
    0: '0 is the additive identity — adding it to any number leaves that number unchanged.',
    1: '1 is neither prime nor composite — it is the only positive integer with exactly one divisor.',
    2: '2 is the only even prime number.',
    7: '7 is considered the most popular "lucky number" in Western cultures.',
    12: '12 is the number of months in a year and the number of items in a dozen.',
    13: '13 is considered unlucky in Western culture (triskaidekaphobia).',
    42: '42 is the "Answer to the Ultimate Question of Life, the Universe, and Everything" in The Hitchhiker\'s Guide to the Galaxy.',
    100: '100 is the basis of the metric system and the basis of percentages.',
    360: '360 is the number of degrees in a circle.',
    1000: '1000 is the basis of the SI prefix "kilo" — 1 kilogram = 1000 grams.',
    3141: 'π × 1000 ≈ 3141 — the first four digits of pi.',
  }
  if (trivia[n]) return trivia[n]
  if (isPrime(n)) return `${n} is a prime number — it can only be divided by 1 and itself.`
  if (isPerfect(n)) return `${n} is a perfect number — equal to the sum of its proper divisors.`
  if (isFibonacci(n)) return `${n} is a Fibonacci number — part of the famous sequence where each number is the sum of the two before it.`
  if (isPerfectSquare(n)) return `${n} is a perfect square — it equals ${Math.round(Math.sqrt(n))}².`
  const factors = factorize(n)
  if (factors.length > 1) return `${n} = ${factors.join(' × ')} — its prime factorization.`
  return `${n} has ${Array.from({length: n}, (_, i) => i + 1).filter(i => n % i === 0).length} divisors.`
}
function getMath(n) {
  const sq = (n * n).toLocaleString()
  const cube = (n * n * n).toLocaleString()
  const sqrt = Math.sqrt(n).toFixed(4)
  const props = []
  if (isPrime(n)) props.push('prime')
  if (isFibonacci(n)) props.push('Fibonacci')
  if (isPerfectSquare(n)) props.push(`perfect square (√${n} = ${Math.round(Math.sqrt(n))})`)
  if (isPerfect(n)) props.push('perfect number')
  if (n % 2 === 0) props.push('even'); else props.push('odd')
  return `${n}² = ${sq}, ${n}³ = ${cube}, √${n} ≈ ${sqrt}. Properties: ${props.join(', ')}.`
}
function getDate(n) {
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
  if (n >= 1 && n <= 365) {
    const date = new Date(2024, 0, n)
    return `Day ${n} of the year falls on ${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} (in a non-leap year).`
  }
  return `${n} days is approximately ${(n / 365.25).toFixed(2)} years.`
}
function getYear(n) {
  if (n >= 1000 && n <= 2100) {
    const isLeap = (n % 4 === 0 && n % 100 !== 0) || n % 400 === 0
    return `${n} ${isLeap ? 'was' : 'was not'} a leap year. It had ${isLeap ? 366 : 365} days.`
  }
  return `${n} years ago from 2025 would be the year ${2025 - n}.`
}

function getFact(n, type) {
  const num = parseInt(n, 10)
  if (isNaN(num)) return 'Please enter a valid number.'
  switch (type) {
    case 'math':  return getMath(num)
    case 'date':  return getDate(num)
    case 'year':  return getYear(num)
    default:      return getTrivia(num)
  }
}

const RANDOM_NUMBERS = [0,1,2,3,5,7,8,11,12,13,17,28,42,64,100,144,360,496,1000,1729]

export default function NumberFacts() {
  const [number, setNumber] = useState('')
  const [type, setType] = useState('trivia')
  const [fact, setFact] = useState('')

  const go = () => {
    if (!number.trim()) return
    setFact(getFact(number.trim(), type))
  }

  const random = () => {
    const n = RANDOM_NUMBERS[Math.floor(Math.random() * RANDOM_NUMBERS.length)]
    setNumber(String(n))
    setFact(getFact(String(n), type))
  }

  return (
    <ToolWrapper slug="number-facts">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Number</div>
          <input
            type="number"
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px', width: '120px', outline: 'none',
            }}
            placeholder="e.g. 42"
            value={number}
            onChange={e => setNumber(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && go()}
          />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Type</div>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '8px 12px',
              color: 'var(--text)', fontSize: '14px',
            }}
          >
            {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>
        <button
          onClick={go}
          disabled={!number.trim()}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 16px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          Get Fact
        </button>
        <button
          onClick={random}
          style={{
            background: 'none', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '8px 16px',
            fontSize: '14px', color: 'var(--text-2)', cursor: 'pointer',
          }}
        >
          Random
        </button>
      </div>

      {fact && (
        <div style={{
          background: 'var(--surface-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '24px',
          borderLeft: '4px solid var(--brand)',
        }}>
          <p style={{ margin: 0, fontSize: '18px', lineHeight: 1.6, color: 'var(--text)', fontStyle: 'italic' }}>
            "{fact}"
          </p>
        </div>
      )}
    </ToolWrapper>
  )
}
