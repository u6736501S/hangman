const FALLBACK = ['observe', 'remain', 'leave', 'slabs', 'planet', 'garden', 'journey', 'whisper', 'bridge', 'capture']
const isValid = (w) => /^[a-z]{5,8}$/.test(w)

export async function fetchWord(signal) {
  const length = 5 + Math.floor(Math.random() * 4)
  try {
    const res = await fetch(`https://random-word-api.herokuapp.com/word?length=${length}`, { signal })
    const [word] = await res.json()
    if (isValid(word)) return word
  } catch (err) {
    if (err.name === 'AbortError') throw err
  }
  return FALLBACK[Math.floor(Math.random() * FALLBACK.length)]
}

export async function fetchHint(word, signal) {
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`, { signal })
  if (!res.ok) throw new Error('No definition')
  const data = await res.json()
  const definition = data[0].meanings[0].definitions[0].definition
  return definition.replace(new RegExp(word, 'gi'), '_____') // never reveal the answer
}
