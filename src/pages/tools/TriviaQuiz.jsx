import React, { useState } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { useApi } from '@/hooks/useApi'
import ApiLoadingState from '@/components/ui/ApiLoadingState'
import ApiErrorState from '@/components/ui/ApiErrorState'

function decode(str) {
  const el = document.createElement('textarea')
  el.innerHTML = str
  return el.value
}

const CATEGORIES = [
  { id: '', name: 'Any Category' },
  { id: '9', name: 'General Knowledge' },
  { id: '17', name: 'Science & Nature' },
  { id: '18', name: 'Computers' },
  { id: '21', name: 'Sports' },
  { id: '22', name: 'Geography' },
  { id: '23', name: 'History' },
  { id: '11', name: 'Movies' },
  { id: '12', name: 'Music' },
]

export default function TriviaQuiz() {
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [revealed, setRevealed] = useState(false)

  const { loading, error, fetch: load } = useApi({
    url: () => {
      const p = new URLSearchParams({ amount: '5', type: 'multiple' })
      if (category) p.set('category', category)
      if (difficulty) p.set('difficulty', difficulty)
      return `https://opentdb.com/api.php?${p}`
    },
    ttl: 0,
    transform: raw => raw.results?.map(q => ({
      question: decode(q.question),
      correct: decode(q.correct_answer),
      options: [...q.incorrect_answers.map(decode), decode(q.correct_answer)].sort(() => Math.random() - 0.5),
    })),
  })

  const start = async () => {
    setAnswers({})
    setRevealed(false)
    const qs = await load()
    if (qs) setQuestions(qs)
  }

  const score = revealed
    ? questions.filter((q, i) => answers[i] === q.correct).length
    : 0

  const selStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--text)', fontSize: '14px',
  }

  return (
    <ToolWrapper slug="trivia-quiz">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Category</div>
          <select value={category} onChange={e => setCategory(e.target.value)} style={selStyle}>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Difficulty</div>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value)} style={selStyle}>
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <button
          onClick={start}
          disabled={loading}
          style={{
            background: 'var(--brand)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius)', padding: '8px 20px',
            fontSize: '14px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          {questions.length ? 'New Quiz' : 'Start Quiz'}
        </button>
      </div>

      {loading && <ApiLoadingState rows={3} label="Loading trivia questions…" />}
      {error && <ApiErrorState type={error} onRetry={start} />}

      {questions.length > 0 && !loading && (
        <div>
          {questions.map((q, i) => (
            <div key={i} style={{
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: '16px', marginBottom: '12px',
            }}>
              <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)', marginBottom: '10px' }}>
                {i + 1}. {q.question}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {q.options.map((opt, j) => {
                  const isSelected = answers[i] === opt
                  const isCorrect = opt === q.correct
                  let bg = 'var(--surface)'
                  let border = 'var(--border)'
                  if (revealed) {
                    if (isCorrect) { bg = '#22c55e22'; border = '#22c55e' }
                    else if (isSelected && !isCorrect) { bg = '#ef444422'; border = '#ef4444' }
                  } else if (isSelected) {
                    bg = 'var(--brand-subtle, rgba(99,102,241,0.1))'; border = 'var(--brand)'
                  }
                  return (
                    <button
                      key={j}
                      onClick={() => !revealed && setAnswers(a => ({ ...a, [i]: opt }))}
                      style={{
                        background: bg, border: `1px solid ${border}`,
                        borderRadius: 'var(--radius)', padding: '8px 12px',
                        fontSize: '13px', color: 'var(--text)', cursor: revealed ? 'default' : 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      {opt}
                      {revealed && isCorrect && ' ✓'}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            {!revealed && (
              <button
                onClick={() => setRevealed(true)}
                disabled={Object.keys(answers).length < questions.length}
                style={{
                  background: 'var(--brand)', color: '#fff', border: 'none',
                  borderRadius: 'var(--radius)', padding: '8px 20px',
                  fontSize: '14px', fontWeight: 500, cursor: 'pointer',
                }}
              >
                Submit Answers
              </button>
            )}
            {revealed && (
              <div style={{
                padding: '12px 20px', background: 'var(--surface-2)',
                borderRadius: 'var(--radius)', fontSize: '16px', fontWeight: 600,
                color: score >= 4 ? '#22c55e' : score >= 2 ? '#eab308' : '#ef4444',
              }}>
                Score: {score} / {questions.length}
              </div>
            )}
          </div>
        </div>
      )}
    </ToolWrapper>
  )
}
