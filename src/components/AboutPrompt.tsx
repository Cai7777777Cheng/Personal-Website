import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { matchesAboutPassword } from '../aboutAccess.ts'

export function AboutPrompt({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  if (!open) return null
  return <AboutPromptDialog onClose={onClose} onSuccess={onSuccess} />
}

function AboutPromptDialog({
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
    if (matchesAboutPassword(value)) {
      onSuccess()
      return
    }
    setInvalid(true)
  }

  return (
    <div className="gate" onMouseDown={onClose}>
      <form
        ref={formRef}
        className="gate-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-gate-title"
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={onSubmit}
      >
        <h2 id="about-gate-title">About me</h2>
        <label htmlFor="about-gate-entry">Password</label>
        <input
          id="about-gate-entry"
          ref={inputRef}
          type="password"
          value={value}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'about-gate-error' : undefined}
          onChange={(event) => {
            setValue(event.target.value)
            setInvalid(false)
          }}
        />
        {invalid ? (
          <p className="gate-error" id="about-gate-error">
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
    </div>
  )
}
