'use strict'

// Keep tokens atomic even when two syntaxes share a prefix.
const token = /\$\{[\w.-]+\}|\{\{\s*[\w.-]+\s*\}\}|\{[\w.-]+\}|%(?:\d+\$)?[sdif]|%%|<\/?[A-Za-z][^<>]*>|https?:\/\/[^\s<>]+/gu
const accents = 'áƀçďëƒğĥïĵķľɱñöþɋřšţüṽŵẋÿž'
const modes = ['long', 'rtl', 'accent']

function pseudo(value, mode) {
  if (!modes.includes(mode)) throw Error('Choose long, rtl or accent')
  if (Array.isArray(value)) return value.map(item => pseudo(item, mode))
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, pseudo(v, mode)]))
  }
  if (typeof value !== 'string') return value

  function change(s) {
    if (!/\p{L}/u.test(s)) return s
    return s.replace(/^(\s*)([\s\S]*?)(\s*)$/u, (_, left, body, right) => {
      const pad = 'ـ'.repeat(Math.ceil([...body].length / 2))
      if (mode === 'rtl') return left + '\u2067اختبار ' + body + pad + '\u2069' + right
      const mapped = body.replace(/[a-z]/gi, c => {
        const base = accents[c.toLowerCase().charCodeAt(0) - 97]
        return c === c.toUpperCase() ? base.toUpperCase() : base
      })
      return left + '⟦' + mapped + (mode === 'long' ? '~'.repeat(pad.length) : '') + '⟧' + right
    })
  }
  let out = '', cursor = 0
  for (const match of value.matchAll(token)) {
    out += change(value.slice(cursor, match.index)) + match[0]
    cursor = match.index + match[0].length
  }
  return out + change(value.slice(cursor))
}

function compare(source, target) {
  const issues = []
  const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v
  function walk(a, b, path) {
    const report = (code, details = {}) => issues.push({path, code, ...details})
    if (kind(a) !== kind(b)) return report('type', {expected:kind(a), actual:kind(b)})
    if (a && typeof a === 'object') {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const child = path + '/' + key.replaceAll('~','~0').replaceAll('/','~1')
        if (!Object.hasOwn(a,key)) issues.push({path:child, code:'extra'})
        else if (!Object.hasOwn(b,key)) issues.push({path:child, code:'missing'})
        else walk(a[key], b[key], child)
      }
    } else if (typeof a === 'string') {
      if (a.trim() && !b.trim()) report('blank')
      const signature = s => {
        const tokens = s.match(token) || []
        // Unnumbered printf values bind in order. Named values may move.
        const positional = t => /^%[sdif]$/.test(t)
        return [...tokens.filter(positional), ...tokens.filter(t => !positional(t)).sort()]
      }
      const expected = signature(a), actual = signature(b)
      if (JSON.stringify(expected) !== JSON.stringify(actual)) report('tokens', {expected, actual})
    }
  }
  walk(source, target, '')
  return issues
}

if (typeof module !== 'undefined') module.exports = {pseudo, compare}
