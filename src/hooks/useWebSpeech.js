import { useState, useEffect, useRef } from 'react'

export function useTextToSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const [voices, setVoices] = useState([])

  useEffect(() => {
    const load = () => setVoices(speechSynthesis.getVoices())
    speechSynthesis.onvoiceschanged = load
    load()
  }, [])

  const speak = (text, { voice, rate = 1, pitch = 1, onEnd } = {}) => {
    speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(text)
    utt.voice = voice || voices.find(v => v.lang.startsWith('en')) || voices[0]
    utt.rate = rate
    utt.pitch = pitch
    utt.onstart = () => setSpeaking(true)
    utt.onend = () => { setSpeaking(false); onEnd?.() }
    utt.onerror = () => { setSpeaking(false); onEnd?.() }
    speechSynthesis.speak(utt)
  }

  const stop = () => { speechSynthesis.cancel(); setSpeaking(false) }

  return { speak, stop, speaking, voices }
}

export function useSpeechToText({ onResult, onError } = {}) {
  const [listening, setListening] = useState(false)
  const recRef = useRef(null)

  const start = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { onError?.('Browser not supported'); return }
    const rec = new SR()
    recRef.current = rec
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-IN'
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join('')
      onResult?.(transcript, e.results[e.results.length - 1].isFinal)
    }
    rec.onerror = (e) => { setListening(false); onError?.(e.error) }
    rec.onend = () => setListening(false)
    rec.start()
    setListening(true)
  }

  const stop = () => { recRef.current?.stop(); setListening(false) }

  return { start, stop, listening }
}
