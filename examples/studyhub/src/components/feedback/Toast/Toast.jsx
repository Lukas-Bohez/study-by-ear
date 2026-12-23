import { useEffect, useRef } from 'react'
import './Toast.css'

const SHOW_MS = 4000

// A short confirmation after an action ("Assignment added"). Two parts:
// 1. an invisible live region (role="status"), so a screen reader reads the message;
// 2. a popover for the eye: it is in the top layer, above everything, and goes away after four seconds.
// The visual copy is hidden from screen readers, so the text is not heard twice.
export default function Toast({ message, onDone }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!message || !element) return undefined
    if (element.showPopover && !element.matches(':popover-open')) element.showPopover()
    const timer = window.setTimeout(() => {
      if (element.hidePopover && element.matches(':popover-open')) element.hidePopover()
      onDone()
    }, SHOW_MS)
    return () => window.clearTimeout(timer)
  }, [message, onDone])

  return (
    <>
      <p className="sr-only" role="status">
        {message}
      </p>
      <div ref={ref} className="toast" popover="manual" aria-hidden="true">
        {message}
      </div>
    </>
  )
}
