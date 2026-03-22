import React from 'react'

export function Skeleton({ width = '100%', height = '16px', borderRadius = '6px', style = {} }) {
  return (
    <div
      style={{
        width, height, borderRadius,
        background: 'var(--surface-3)',
        animation: 'pulse 1.5s ease-in-out infinite',
        ...style,
      }}
    />
  )
}

// Add pulse keyframe via a style tag injected once
const style = document.createElement('style')
style.textContent = `@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }`
document.head.appendChild(style)
