const KEY = 'hangman.scores'

// Up to 50 points for the share of the word revealed.
// Winning adds 50, minus 7 per wrong guess, plus 5 per letter
// still hidden when the whole word was guessed correctly.
export function calcScore({ won, length, revealed, wrong, earlyLetters }) {
  if (!won) return Math.round((revealed / length) * 50)
  return 100 - wrong * 7 + earlyLetters * 5
}

export function loadScores() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

export function saveScore(record) {
  const scores = [...loadScores(), record]
  localStorage.setItem(KEY, JSON.stringify(scores))
  return scores
}
