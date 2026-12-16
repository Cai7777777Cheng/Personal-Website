import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'

function matchesResumePassword(value: string) {
  return value === '7777777'
}

export function ResumePrompt({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  if (!open) return null
  return <ResumePromptDialog onClose={onClose} onSuccess={onSuccess} />
}

function ResumePromptDialog({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: () => void
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)

  useEffect(() => {
    const root = document.getElementById('root')
    root?.setAttribute('inert', '')
    return () => root?.removeAttribute('inert')
  }, [])

  useEffect(() => {
    inputRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !formRef.current) return
      const items = Array.from(formRef.current.querySelectorAll<HTMLElement>('input, button'))
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (matchesResumePassword(value)) {
      onSuccess()
      return
    }
    setInvalid(true)
  }

  return createPortal(
    <div className="gate" onMouseDown={onClose}>
      <form
        ref={formRef}
        className="gate-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-gate-title"
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={onSubmit}
      >
        <h2 id="resume-gate-title">Download Resume</h2>
        <label htmlFor="resume-gate-entry">Password</label>
        <input
          id="resume-gate-entry"
          ref={inputRef}
          type="password"
          value={value}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'resume-gate-error' : undefined}
          onChange={(event) => {
            setValue(event.target.value)
            setInvalid(false)
          }}
        />
        {invalid ? (
          <p className="gate-error" id="resume-gate-error">
            Incorrect password.
          </p>
        ) : null}
        <div className="gate-actions">
          <button className="gate-cancel" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="gate-submit" type="submit">
            Continue
          </button>
        </div>
      </form>
    </div>,
    document.body,
  )
}
