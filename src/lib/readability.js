export function countSyllables(word) {
  word = word.toLowerCase().replace(/[^a-z]/g, '')
  if (word.length <= 3) return 1
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
  word = word.replace(/^y/, '')
  const matches = word.match(/[aeiouy]{1,2}/g)
  return matches ? matches.length : 1
}

export function fleschKincaid(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const words = text.trim().split(/\s+/).filter(w => w.length > 0)
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0)
  if (!sentences.length || !words.length) return { score: 0, grade: 'N/A', level: 'N/A', words: 0, sentences: 0, syllables: 0, avgWordsPerSentence: '0', avgSyllablesPerWord: '0' }

  const wordsPerSentence = words.length / sentences.length
  const syllablesPerWord = syllables / words.length
  const score = 206.835 - (1.015 * wordsPerSentence) - (84.6 * syllablesPerWord)
  const clamp = Math.max(0, Math.min(100, score))

  const level =
    clamp >= 90 ? 'Very Easy (Grade 5)'   :
    clamp >= 80 ? 'Easy (Grade 6)'         :
    clamp >= 70 ? 'Fairly Easy (Grade 7)'  :
    clamp >= 60 ? 'Standard (Grade 8–9)'   :
    clamp >= 50 ? 'Fairly Difficult (Grade 10–12)' :
    clamp >= 30 ? 'Difficult (College)'    : 'Very Difficult (Professional)'

  return {
    score: clamp.toFixed(1),
    grade: gradeLevel(score),
    level,
    words: words.length,
    sentences: sentences.length,
    syllables,
    avgWordsPerSentence: wordsPerSentence.toFixed(1),
    avgSyllablesPerWord: syllablesPerWord.toFixed(2),
  }
}

export function gunningFog(text) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const words = text.trim().split(/\s+/).filter(w => w.length > 0)
  const complex = words.filter(w => countSyllables(w) >= 3).length
  if (!sentences.length || !words.length) return 0
  return ((words.length / sentences.length) + (100 * complex / words.length)) * 0.4
}

function gradeLevel(score) {
  if (score >= 90) return 'Grade 5'
  if (score >= 80) return 'Grade 6'
  if (score >= 70) return 'Grade 7'
  if (score >= 60) return 'Grade 8'
  if (score >= 50) return 'Grade 10'
  if (score >= 30) return 'College'
  return 'Graduate'
}
