import React from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

export default function BookmarkButton({ slug }) {
  const [bookmarks, setBookmarks] = useLocalStorage('bookmarked_tools', [])
  const isBookmarked = bookmarks.includes(slug)

  const toggle = () => {
    setBookmarks(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    )
  }

  return (
    <button
      onClick={toggle}
      title={isBookmarked ? 'Remove bookmark' : 'Bookmark tool'}
      style={{
        background: isBookmarked ? 'var(--brand-dim)' : 'var(--surface-2)',
        border: `1px solid ${isBookmarked ? 'var(--brand)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)',
        padding: '7px 12px',
        fontSize: '13px',
        cursor: 'pointer',
        color: isBookmarked ? 'var(--brand)' : 'var(--text-2)',
        transition: 'all 150ms',
      }}
    >
      {isBookmarked ? '★ Saved' : '☆ Save'}
    </button>
  )
}
