import { useEffect, useRef } from 'react'

const line = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke() }

const PARTS = [
  (c) => { c.beginPath(); c.arc(130, 46, 18, 0, Math.PI * 2); c.stroke() }, // head
  (c) => line(c, 130, 64, 130, 120), // body
  (c) => line(c, 130, 76, 105, 100), // left arm
  (c) => line(c, 130, 76, 155, 100), // right arm
  (c) => line(c, 130, 120, 108, 155), // left leg
  (c) => line(c, 130, 120, 152, 155), // right leg
]

export default function HangmanCanvas({ wrong }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current.getContext('2d')
    c.clearRect(0, 0, 200, 170)
    c.strokeStyle = '#2f3b4a'
    c.lineWidth = 3
    line(c, 40, 165, 40, 10)
    line(c, 39, 10, 131, 10)
    line(c, 130, 10, 130, 28)
    PARTS.slice(0, wrong).forEach((draw) => draw(c))
  }, [wrong])
  return <canvas ref={ref} width="200" height="170" role="img" aria-label={`${wrong} of 6 body parts drawn`} />
}
