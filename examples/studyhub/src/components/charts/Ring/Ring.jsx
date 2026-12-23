import './Ring.css'

// A progress ring in SVG. A circle with radius r has a circumference of 2 * pi * r;
// stroke-dasharray = circumference and stroke-dashoffset = circumference * (1 - fraction) shows exactly that fraction.
// The transition in Ring.css moves the ring when the fraction changes.
export default function Ring({ fraction, size = 80, stroke = 8, tone = 1, children }) {
  const radius = 40 - stroke / 2
  const circumference = 2 * Math.PI * radius
  return (
    <div className="ring" style={{ '--ring-size': `${size / 16}rem` }}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle className="ring__track" cx="40" cy="40" r={radius} strokeWidth={stroke} />
        <circle
          className="ring__value"
          data-tone={tone}
          cx="40"
          cy="40"
          r={radius}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <div className="ring__label">{children}</div>
    </div>
  )
}
