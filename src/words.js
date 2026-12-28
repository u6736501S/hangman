import { generate } from 'random-words'

export const generateWord = () => generate({ minLength: 5, maxLength: 8 })

export async function getHint(word, signal) {
  const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { signal })
  if (!res.ok) throw new Error('No definition')
  const data = await res.json()
  const definition = data[0].meanings[0].definitions[0].definition
  return definition.replace(new RegExp(word, 'gi'), '_____') // never reveal the answer
}
