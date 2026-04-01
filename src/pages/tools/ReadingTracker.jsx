import React, { useState, useEffect, useCallback, useRef } from 'react'
import ToolWrapper from '@/components/tools/ToolWrapper'
import { Search, Star, X, BookOpen, Plus, ChevronDown, Target, Loader } from 'lucide-react'

const LS_KEY = 'gf_reading_tracker'
const SHELVES = ['reading', 'read', 'want-to-read']
const SHELF_LABELS = { reading: 'Reading now', read: 'Read', 'want-to-read': 'Want to read' }
const SHELF_COLOURS = { reading: '#3b82f6', read: '#10b981', 'want-to-read': '#f59e0b' }

function loadData() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { goal: 24, books: [] }
}

function saveData(d) {
  localStorage.setItem(LS_KEY, JSON.stringify(d))
}

function coverUrl(coverId) {
  if (!coverId) return null
  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
}

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onChange && onChange(n === value ? 0 : n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          style={{ background: 'none', border: 'none', cursor: onChange ? 'pointer' : 'default', padding: '1px' }}
        >
          <Star
            size={16}
            color={(hover || value) >= n ? '#f59e0b' : 'var(--border)'}
            fill={(hover || value) >= n ? '#f59e0b' : 'none'}
          />
        </button>
      ))}
    </div>
  )
}

export default function ReadingTracker() {
  const [data, setData] = useState(loadData)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [selectedBook, setSelectedBook] = useState(null)
  const [goalInput, setGoalInput] = useState('')
  const [editingGoal, setEditingGoal] = useState(false)
  const debounceRef = useRef(null)

  const persist = useCallback((next) => {
    setData(next)
    saveData(next)
  }, [])

  const { books, goal } = data

  // Debounced Open Library search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim()) { setSearchResults([]); return }
    debounceRef.current = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=5`
        )
        const json = await res.json()
        setSearchResults(
          (json.docs || []).map((d) => ({
            key: d.key,
            title: d.title,
            author: (d.author_name || []).join(', '),
            cover: d.cover_i || null,
            pages: d.number_of_pages_median || 0,
          }))
        )
      } catch {
        setSearchResults([])
      } finally {
        setSearching(false)
      }
    }, 500)
  }, [query])

  const addBook = (result) => {
    if (books.find((b) => b.id === result.key)) {
      setQuery(''); setSearchResults([]); return
    }
    const newBook = {
      id: result.key,
      title: result.title,
      author: result.author,
      cover: result.cover,
      pages: result.pages,
      shelf: 'want-to-read',
      rating: 0,
      dateStarted: '',
      dateFinished: '',
      notes: '',
    }
    persist({ ...data, books: [...books, newBook] })
    setQuery('')
    setSearchResults([])
    setSelectedBook(newBook)
  }

  const updateBook = (id, patch) => {
    const next = { ...data, books: books.map((b) => b.id === id ? { ...b, ...patch } : b) }
    persist(next)
    if (selectedBook?.id === id) setSelectedBook((prev) => ({ ...prev, ...patch }))
  }

  const removeBook = (id) => {
    persist({ ...data, books: books.filter((b) => b.id !== id) })
    if (selectedBook?.id === id) setSelectedBook(null)
  }

  const setGoal = (val) => {
    const n = parseInt(val) || 0
    persist({ ...data, goal: n })
    setEditingGoal(false)
  }

  const readCount = books.filter((b) => b.shelf === 'read').length
  const readingCount = books.filter((b) => b.shelf === 'reading').length
  const wantCount = books.filter((b) => b.shelf === 'want-to-read').length
  const goalPct = goal > 0 ? Math.min(readCount / goal, 1) : 0

  const filteredBooks = tab === 'all' ? books : books.filter((b) => b.shelf === tab)

  return (
    <ToolWrapper slug="reading-tracker">
      {/* Stats bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0', marginBottom: '24px',
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', overflow: 'hidden', flexWrap: 'wrap',
      }}>
        {[
          { label: 'Read', value: readCount, colour: '#10b981' },
          { label: 'Reading', value: readingCount, colour: '#3b82f6' },
          { label: 'Want to read', value: wantCount, colour: '#f59e0b' },
        ].map((s, i) => (
          <div key={s.label} style={{
            flex: '1 1 100px', padding: '14px 18px',
            borderRight: i < 2 ? '1px solid var(--border)' : 'none',
          }}>
            <div style={{ fontSize: '24px', fontWeight: 700, color: s.colour }}>{s.value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{s.label}</div>
          </div>
        ))}
        {/* Goal */}
        <div style={{ flex: '1 1 180px', padding: '14px 18px', borderLeft: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Target size={14} color="var(--brand)" />
            <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>
              {readCount} / {editingGoal ? (
                <input
                  autoFocus
                  type="number"
                  defaultValue={goal}
                  onBlur={(e) => setGoal(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && setGoal(e.target.value)}
                  style={{
                    width: '48px', background: 'var(--surface-2)', border: '1px solid var(--brand)',
                    borderRadius: '4px', color: 'var(--text)', fontSize: '12px', padding: '1px 4px', outline: 'none',
                  }}
                />
              ) : (
                <button onClick={() => setEditingGoal(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand)', fontSize: '12px', fontWeight: 700, padding: 0 }}>
                  {goal}
                </button>
              )} books this year
            </span>
          </div>
          <div style={{ height: '6px', borderRadius: '99px', background: 'var(--surface-2)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: '99px',
              width: `${goalPct * 100}%`,
              background: 'var(--brand)', transition: 'width 500ms ease',
            }} />
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px 14px',
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
        }}>
          {searching ? <Loader size={16} color="var(--text-3)" style={{ animation: 'spin 1s linear infinite' }} /> : <Search size={16} color="var(--text-3)" />}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books by title, author, or ISBN..."
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: 'var(--text)', fontSize: '14px',
            }}
          />
          {query && (
            <button onClick={() => { setQuery(''); setSearchResults([]) }} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'var(--text-3)', padding: '2px' }}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* Search results dropdown */}
        {searchResults.length > 0 && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, zIndex: 100,
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          }}>
            {searchResults.map((r) => (
              <button
                key={r.key}
                onClick={() => addBook(r)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 14px', width: '100%', textAlign: 'left',
                  background: 'none', border: 'none', cursor: 'pointer',
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 100ms',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-2)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
              >
                {r.cover ? (
                  <img
                    src={coverUrl(r.cover)}
                    alt={r.title}
                    style={{ width: '36px', height: '52px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                    onError={(e) => { e.target.style.display = 'none' }}
                  />
                ) : (
                  <div style={{ width: '36px', height: '52px', background: 'var(--surface-2)', borderRadius: '4px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen size={16} color="var(--text-3)" />
                  </div>
                )}
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)' }}>{r.title}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{r.author}</div>
                  {r.pages > 0 && <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px' }}>{r.pages} pages</div>}
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--brand)', fontSize: '12px', fontWeight: 500, flexShrink: 0 }}>
                  <Plus size={14} /> Add
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--surface-2)', padding: '4px', borderRadius: 'var(--radius-lg)', width: 'fit-content' }}>
        {[['all', 'All'], ['reading', 'Reading now'], ['read', 'Read'], ['want-to-read', 'Want to read']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setTab(val)}
            style={{
              padding: '6px 14px', borderRadius: 'var(--radius)',
              border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500,
              background: tab === val ? 'var(--surface)' : 'transparent',
              color: tab === val ? 'var(--text)' : 'var(--text-3)',
              boxShadow: tab === val ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
              transition: 'all 150ms',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Book grid + detail panel side by side */}
      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        {/* Grid */}
        <div style={{ flex: 1 }}>
          {filteredBooks.length === 0 && (
            <div style={{
              textAlign: 'center', padding: '48px 20px',
              color: 'var(--text-3)', fontSize: '14px',
              background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)',
              border: '1px dashed var(--border)',
            }}>
              {tab === 'all' ? 'Search for a book above to get started.' : `No books on the "${SHELF_LABELS[tab]}" shelf yet.`}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '16px' }}>
            {filteredBooks.map((book) => (
              <button
                key={book.id}
                onClick={() => setSelectedBook(book.id === selectedBook?.id ? null : book)}
                style={{
                  background: 'var(--surface)', border: `2px solid ${book.id === selectedBook?.id ? 'var(--brand)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-lg)', padding: '0', cursor: 'pointer', textAlign: 'left',
                  overflow: 'hidden', transition: 'border-color 150ms',
                  display: 'flex', flexDirection: 'column',
                }}
              >
                {/* Cover */}
                <div style={{ width: '100%', aspectRatio: '2/3', background: 'var(--surface-2)', position: 'relative', overflow: 'hidden' }}>
                  {book.cover ? (
                    <img
                      src={coverUrl(book.cover)}
                      alt={book.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <BookOpen size={32} color="var(--text-3)" />
                    </div>
                  )}
                  {/* Shelf badge */}
                  <div style={{
                    position: 'absolute', top: '6px', left: '6px',
                    background: SHELF_COLOURS[book.shelf],
                    color: '#fff', fontSize: '9px', fontWeight: 700,
                    padding: '2px 6px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.04em',
                  }}>
                    {book.shelf === 'want-to-read' ? 'Want' : SHELF_LABELS[book.shelf]}
                  </div>
                </div>
                {/* Info */}
                <div style={{ padding: '8px 10px 10px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.3, marginBottom: '3px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {book.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-3)', marginBottom: '4px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {book.author}
                  </div>
                  <StarRating value={book.rating} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        {selectedBook && (
          <div style={{
            width: '300px', flexShrink: 0,
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '18px',
            position: 'sticky', top: '16px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div style={{ flex: 1, marginRight: '8px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', margin: '0 0 3px', lineHeight: 1.3 }}>
                  {selectedBook.title}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-3)', margin: 0 }}>{selectedBook.author}</p>
              </div>
              <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                <button
                  onClick={() => removeBook(selectedBook.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', display: 'flex', padding: '2px' }}
                  title="Remove book"
                >
                  <X size={16} />
                </button>
                <button
                  onClick={() => setSelectedBook(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', display: 'flex', padding: '2px' }}
                >
                  <ChevronDown size={16} />
                </button>
              </div>
            </div>

            {selectedBook.cover && (
              <img
                src={coverUrl(selectedBook.cover)}
                alt={selectedBook.title}
                style={{ width: '80px', height: '120px', objectFit: 'cover', borderRadius: '6px', marginBottom: '14px' }}
              />
            )}

            {/* Shelf */}
            <label style={fieldLabel}>Shelf</label>
            <select
              value={selectedBook.shelf}
              onChange={(e) => updateBook(selectedBook.id, { shelf: e.target.value })}
              style={selectStyle}
            >
              {SHELVES.map((s) => <option key={s} value={s}>{SHELF_LABELS[s]}</option>)}
            </select>

            {/* Rating */}
            <label style={fieldLabel}>Rating</label>
            <div style={{ marginBottom: '12px' }}>
              <StarRating value={selectedBook.rating} onChange={(r) => updateBook(selectedBook.id, { rating: r })} />
            </div>

            {/* Pages */}
            {selectedBook.pages > 0 && (
              <div style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{selectedBook.pages} pages</span>
              </div>
            )}

            {/* Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
              <div>
                <label style={fieldLabel}>Started</label>
                <input
                  type="date"
                  value={selectedBook.dateStarted}
                  onChange={(e) => updateBook(selectedBook.id, { dateStarted: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={fieldLabel}>Finished</label>
                <input
                  type="date"
                  value={selectedBook.dateFinished}
                  onChange={(e) => updateBook(selectedBook.id, { dateFinished: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Notes */}
            <label style={fieldLabel}>Notes</label>
            <textarea
              value={selectedBook.notes}
              onChange={(e) => updateBook(selectedBook.id, { notes: e.target.value })}
              placeholder="Your thoughts on this book..."
              rows={4}
              style={{
                ...inputStyle,
                resize: 'vertical',
                fontFamily: 'inherit',
                lineHeight: 1.5,
              }}
            />
          </div>
        )}
      </div>
    </ToolWrapper>
  )
}

const fieldLabel = {
  display: 'block', fontSize: '11px', fontWeight: 600,
  color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em',
  marginBottom: '5px',
}

const inputStyle = {
  width: '100%', padding: '7px 10px', marginBottom: '12px',
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px',
  outline: 'none', boxSizing: 'border-box',
}

const selectStyle = {
  width: '100%', padding: '7px 10px', marginBottom: '12px',
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px',
  outline: 'none', cursor: 'pointer', boxSizing: 'border-box',
}
