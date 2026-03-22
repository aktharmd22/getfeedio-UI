const LETTER_VALUES = {
  a:1,b:2,c:3,d:4,e:5,f:6,g:7,h:8,i:9,
  j:1,k:2,l:3,m:4,n:5,o:6,p:7,q:8,r:9,
  s:1,t:2,u:3,v:4,w:5,x:6,y:7,z:8
}

function reduceToSingle(n) {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split('').reduce((s, d) => s + parseInt(d), 0)
  }
  return n
}

export function lifePathNumber(dateStr) {
  const digits = dateStr.replace(/-/g, '').split('').map(Number)
  return reduceToSingle(digits.reduce((a, b) => a + b, 0))
}

export function expressionNumber(fullName) {
  const total = fullName.toLowerCase().replace(/[^a-z]/g, '')
    .split('').reduce((s, c) => s + (LETTER_VALUES[c] || 0), 0)
  return reduceToSingle(total)
}

export function soulUrgeNumber(fullName) {
  const vowels = fullName.toLowerCase().replace(/[^aeiou]/g, '')
    .split('').reduce((s, c) => s + (LETTER_VALUES[c] || 0), 0)
  return reduceToSingle(vowels)
}

export const LIFE_PATH_MEANINGS = {
  1:  { title: 'The Leader',     desc: 'Independent, ambitious, and pioneering. Natural-born leaders.' },
  2:  { title: 'The Diplomat',   desc: 'Cooperative, sensitive, and balanced. Skilled at partnerships.' },
  3:  { title: 'The Creator',    desc: 'Expressive, artistic, and optimistic. Natural communicators.' },
  4:  { title: 'The Builder',    desc: 'Practical, disciplined, and hardworking. Foundation builders.' },
  5:  { title: 'The Adventurer', desc: 'Freedom-loving, versatile, and curious. Embrace change.' },
  6:  { title: 'The Nurturer',   desc: 'Responsible, caring, and family-oriented. Natural healers.' },
  7:  { title: 'The Seeker',     desc: 'Analytical, introspective, and spiritual. Deep thinkers.' },
  8:  { title: 'The Achiever',   desc: 'Ambitious, authoritative, and business-minded. Goal-driven.' },
  9:  { title: 'The Humanitarian', desc: 'Compassionate, generous, and wise. Global citizens.' },
  11: { title: 'The Visionary',  desc: 'Highly intuitive, spiritual, and inspirational. Master number.' },
  22: { title: 'The Master Builder', desc: 'Powerful, visionary, and practical idealist. Master number.' },
  33: { title: 'The Master Teacher', desc: 'Compassionate, nurturing, and spiritually advanced. Master number.' },
}
