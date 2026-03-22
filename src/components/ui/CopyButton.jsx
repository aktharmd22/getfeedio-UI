import React from 'react'
import { Copy, Check } from 'lucide-react'
import { Button } from './Button'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'

export function CopyButton({ text, label = 'Copy', size = 'sm', variant = 'ghost' }) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => copy(text)}
      style={copied ? { color: 'var(--success)', borderColor: 'var(--success)' } : {}}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Copied!' : label}
    </Button>
  )
}
