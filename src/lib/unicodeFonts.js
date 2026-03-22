const BASE_UPPER = 65
const BASE_LOWER = 97

const RANGES = {
  bold:          { upper: 0x1D400, lower: 0x1D41A },
  italic:        { upper: 0x1D434, lower: 0x1D44E },
  boldItalic:    { upper: 0x1D468, lower: 0x1D482 },
  script:        { upper: 0x1D49C, lower: 0x1D4B6 },
  boldScript:    { upper: 0x1D4D0, lower: 0x1D4EA },
  fraktur:       { upper: 0x1D504, lower: 0x1D51E },
  doubleStruck:  { upper: 0x1D538, lower: 0x1D552 },
  boldFraktur:   { upper: 0x1D56C, lower: 0x1D586 },
  sansSerif:     { upper: 0x1D5A0, lower: 0x1D5BA },
  sansSerifBold: { upper: 0x1D5D4, lower: 0x1D5EE },
  monospace:     { upper: 0x1D670, lower: 0x1D68A },
}

// Unicode "holes" — these codepoints are unassigned; the actual glyph lives elsewhere.
// Key = what the naive range formula would produce, value = correct codepoint.
const UNICODE_HOLES = {
  // Italic lowercase: h
  0x1D455: 0x210E, // ℎ
  // Script uppercase: B E F H I L M R
  0x1D49D: 0x212C, // ℬ
  0x1D4A0: 0x2130, // ℰ
  0x1D4A1: 0x2131, // ℱ
  0x1D4A3: 0x210B, // ℋ
  0x1D4A4: 0x2110, // ℐ
  0x1D4A7: 0x2112, // ℒ
  0x1D4A8: 0x2133, // ℳ
  0x1D4AD: 0x211B, // ℛ
  // Script lowercase: e g o
  0x1D4BA: 0x212F, // ℯ
  0x1D4BC: 0x210A, // ℊ
  0x1D4C4: 0x2134, // ℴ
  // Fraktur uppercase: C H I R Z
  0x1D506: 0x212D, // ℭ
  0x1D50B: 0x210C, // ℌ
  0x1D50C: 0x2111, // ℑ
  0x1D515: 0x211C, // ℜ
  0x1D51C: 0x2128, // ℨ
  // Double-struck uppercase: C H N P Q R Z
  0x1D53A: 0x2102, // ℂ
  0x1D53F: 0x210D, // ℍ
  0x1D545: 0x2115, // ℕ
  0x1D547: 0x2119, // ℙ
  0x1D548: 0x211A, // ℚ
  0x1D549: 0x211D, // ℝ
  0x1D551: 0x2124, // ℤ
}

const CIRCLED = 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ'

export function convertToFont(text, fontKey) {
  if (fontKey === 'circled') {
    return text.toLowerCase().split('').map(c => {
      const i = c.charCodeAt(0) - BASE_LOWER
      return i >= 0 && i < 26 ? CIRCLED[i] : c
    }).join('')
  }
  if (fontKey === 'strikethrough') {
    return text.split('').map(c => c + '\u0336').join('')
  }
  if (fontKey === 'underline') {
    return text.split('').map(c => c + '\u0332').join('')
  }
  if (fontKey === 'upsideDown') {
    const MAP = {a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ı',j:'ɾ',
                 k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',
                 u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z'}
    return text.toLowerCase().split('').reverse().map(c => MAP[c] || c).join('')
  }
  const range = RANGES[fontKey]
  if (!range) return text
  return text.split('').map(c => {
    const upper = c.charCodeAt(0) - BASE_UPPER
    const lower = c.charCodeAt(0) - BASE_LOWER
    if (upper >= 0 && upper < 26) {
      const cp = range.upper + upper
      return String.fromCodePoint(UNICODE_HOLES[cp] ?? cp)
    }
    if (lower >= 0 && lower < 26) {
      const cp = range.lower + lower
      return String.fromCodePoint(UNICODE_HOLES[cp] ?? cp)
    }
    return c
  }).join('')
}

export const FONT_LIST = [
  { key: 'bold',          label: 'Bold' },
  { key: 'italic',        label: 'Italic' },
  { key: 'boldItalic',    label: 'Bold Italic' },
  { key: 'script',        label: 'Script / Cursive' },
  { key: 'boldScript',    label: 'Bold Script' },
  { key: 'doubleStruck',  label: 'Double Struck' },
  { key: 'fraktur',       label: 'Fraktur / Gothic' },
  { key: 'sansSerif',     label: 'Sans Serif' },
  { key: 'sansSerifBold', label: 'Sans Bold' },
  { key: 'monospace',     label: 'Monospace' },
  { key: 'circled',       label: 'Circled' },
  { key: 'strikethrough', label: 'Strikethrough' },
  { key: 'underline',     label: 'Underline' },
  { key: 'upsideDown',    label: 'Upside Down' },
]
