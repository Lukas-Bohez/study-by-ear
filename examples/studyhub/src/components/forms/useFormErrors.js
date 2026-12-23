import { useEffect, useRef, useState } from 'react'

// Error messages of a form. After a failed submit, the first field with an error gets the focus,
// so a keyboard or screen reader user is in the right place at once.
export function useFormErrors() {
  const [errors, setErrors] = useState({})
  const formRef = useRef(null)
  const attempt = useRef(0)
  const [tick, setTick] = useState(0)

  const fail = (next) => {
    setErrors(next)
    attempt.current += 1
    setTick(attempt.current)
  }

  useEffect(() => {
    if (!tick) return
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [tick])

  return { errors, fail, clear: () => setErrors({}), formRef }
}
