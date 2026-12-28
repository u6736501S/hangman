import { useEffect, useRef, useState } from 'react'
import { useSession } from './SessionContext'
import { generateWord, getHint } from './words'
import { calcScore, loadScores, saveScore } from './score'

const MAX_WRONG = 6
const NEW_ROUND = { word: '', hint: '', status: 'loading', used: [], attempts: 0, wrong: 0, result: null }

export default function Hangman() {
  const { username, logout } = useSession()
  const [roundId, setRoundId] = useState(0)
  const [round, setRound] = useState(NEW_ROUND)
  const [scores, setScores] = useState(loadScores)
  const [letter, setLetter] = useState('')
  const [guess, setGuess] = useState('')

  // Drawing code from the starter file
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Reset canvas before each redraw
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    // Helper for straight lines
    const drawLine = (startX, startY, endX, endY) => {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    };

    // 0. Gallows (always visible)
    drawLine(20, 230, 120, 230); // Base
    drawLine(50, 230, 50, 20); // Vertical pole
    drawLine(50, 20, 150, 20); // Top beam
    drawLine(150, 20, 150, 50); // Rope

    // 1. Head
    if (round.wrong >= 1) {
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Body
    if (round.wrong >= 2) {
      drawLine(150, 90, 150, 150);
    }

    // 3. Left Arm
    if (round.wrong >= 3) {
      drawLine(150, 110, 120, 135);
    }

    // 4. Right Arm
    if (round.wrong >= 4) {
      drawLine(150, 110, 180, 135);
    }

    // 5. Left Leg
    if (round.wrong >= 5) {
      drawLine(150, 150, 125, 190);
    }

    // 6. Right Leg
    if (round.wrong >= 6) {
      drawLine(150, 150, 175, 190);
    }
  }, [round.wrong])

  useEffect(() => {
    const controller = new AbortController()
    async function start() {
      const word = generateWord()
      try {
        const hint = await getHint(word, controller.signal)
        setRound({ ...NEW_ROUND, word, hint, status: 'ready' })
      } catch (err) {
        // AbortError means a newer round or logout replaced this request
        if (err.name !== 'AbortError') setRound({ ...NEW_ROUND, word, status: 'nohint' })
      }
    }
    start()
    return () => controller.abort()
  }, [roundId])

  const { word, hint, status, used, attempts, wrong, result } = round
  const playing = status === 'ready' && !result
  const isRevealed = (ch) => used.includes(ch) || result === 'win'

  function newRound() {
    setRound(NEW_ROUND)
    setLetter('')
    setGuess('')
    setRoundId((id) => id + 1)
  }

  // Apply one accepted guess, and save the record if it ends the round.
  function apply(nextUsed, correct, solved) {
    const nextAttempts = attempts + 1
    const nextWrong = wrong + (correct ? 0 : 1)
    const letters = [...word]
    const won = solved || letters.every((ch) => nextUsed.includes(ch))
    const nextResult = won ? 'win' : nextWrong >= MAX_WRONG ? 'lose' : null
    setRound({ ...round, used: nextUsed, attempts: nextAttempts, wrong: nextWrong, result: nextResult })
    if (!nextResult) return
    const hidden = letters.filter((ch) => !nextUsed.includes(ch)).length
    const score = calcScore({
      won, length: word.length, revealed: word.length - hidden,
      wrong: nextWrong, earlyLetters: solved ? hidden : 0,
    })
    setScores(saveScore({ username, word, score, attempts: nextAttempts, wrong: nextWrong }))
  }

  function guessLetter(e) {
    e.preventDefault()
    const ch = letter.trim().toLowerCase()
    if (!playing || !/^[a-z]$/.test(ch) || used.includes(ch)) return
    apply([...used, ch], word.includes(ch), false)
    setLetter('')
  }

  function guessWord(e) {
    e.preventDefault()
    const value = guess.trim().toLowerCase()
    if (!playing || !/^[a-z]+$/.test(value)) return
    apply(used, value === word, value === word)
    setGuess('')
  }

  return (
    <main className="panel game">
      <header>
        <canvas width={200} height={200} ref={canvasRef} role="img" aria-label={`${wrong} of 6 body parts drawn`} />
        <div aria-live="polite">
          {status === 'loading' && <p>Loading word and hint…</p>}
          {status === 'ready' && <p>Hint: {hint || 'Playing without a hint.'}</p>}
          {status === 'nohint' && (
            <>
              <p>Couldn’t find a definition for this word.</p>
              <button onClick={newRound}>Try another word</button>{' '}
              <button onClick={() => setRound({ ...round, status: 'ready' })}>Play without a hint</button>
            </>
          )}
        </div>
      </header>

      <section className="controls">
        <span>Word</span>
        <div className="tiles">
          {[...word].map((ch, i) => <span className="tile" key={i}>{isRevealed(ch) ? ch : ''}</span>)}
        </div>

        <label htmlFor="letter">Guess Character</label>
        <form onSubmit={guessLetter}>
          <input id="letter" className="tile" maxLength={1} value={letter} disabled={!playing}
            onChange={(e) => setLetter(e.target.value)} autoComplete="off" />
          <button disabled={!playing}>Guess</button>
        </form>

        <label htmlFor="word">Guess Word</label>
        <form onSubmit={guessWord}>
          <input id="word" value={guess} disabled={!playing}
            onChange={(e) => setGuess(e.target.value)} autoComplete="off" />
          <button disabled={!playing}>Guess</button>
        </form>

        <span>Used</span>
        <span>{used.join(', ')}</span>
      </section>

      <div className="logout"><button onClick={logout}>Logout</button></div>

      {result && (
        <section className="result">
          <h1 className={result}>{result === 'win' ? 'You Win' : 'You Lose'}</h1>
          {result === 'lose' && <p>The word was <strong>{word}</strong>.</p>}
          <button onClick={newRound}>Play Again</button>
          <h2>Score</h2>
          <div className="scroll">
            <table>
              <thead><tr><th>User</th><th>Word</th><th>Score</th><th>Attempt</th><th>Wrong Guessed</th></tr></thead>
              <tbody>
                {scores.map((s, i) => (
                  <tr key={i}><td>{s.username}</td><td>{s.word}</td><td>{s.score}</td><td>{s.attempts}</td><td>{s.wrong}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}
