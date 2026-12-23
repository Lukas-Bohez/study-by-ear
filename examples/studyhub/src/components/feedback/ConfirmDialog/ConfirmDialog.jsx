import { useEffect, useId, useRef } from 'react'
import './ConfirmDialog.css'

// A confirmation for something you cannot easily undo. A real <dialog>: showModal() puts it in the
// top layer, keeps the keyboard inside, lets Escape close it and makes the rest of the page
// unreachable. The first button (Cancel) gets the focus, because the safe choice comes first.
export default function ConfirmDialog({ open, title, text, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onCancel}>
      <h2 id={titleId} className="dialog__title">
        {title}
      </h2>
      <p className="dialog__text">{text}</p>
      <div className="dialog__actions">
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="button button--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
