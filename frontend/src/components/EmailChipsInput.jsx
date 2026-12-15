import { useId, useState } from 'react'

const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/

export function parseEmailList(value) {
  return (value || '').split(/[,;\s]+/).map((email) => email.trim().toLowerCase()).filter(Boolean)
}

/**
 * Lista de correos como "chips": el de la cuenta siempre fijo y hasta `max` adicionales.
 * Guarda los adicionales como texto separado por comas en `value`.
 */
export function EmailChipsInput({ ownerEmail, value, onChange, max = 5 }) {
  const inputId = useId()
  const hintId = useId()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const owner = (ownerEmail || '').toLowerCase()
  const extras = parseEmailList(value).filter((email) => email !== owner)
  const isFull = extras.length >= max

  function addEmails(raw) {
    const candidates = parseEmailList(raw)
    if (!candidates.length) return
    const next = [...extras]
    for (const email of candidates) {
      if (!EMAIL_PATTERN.test(email) || email.length > 160) {
        setError(`"${email}" no parece un correo válido.`)
        return
      }
      if (email === owner || next.includes(email)) {
        setError(`${email} ya está en la lista.`)
        return
      }
      if (next.length >= max) {
        setError(`Puedes agregar hasta ${max} correos adicionales.`)
        return
      }
      next.push(email)
    }
    setError('')
    setDraft('')
    onChange(next.join(', '))
  }

  function removeEmail(email) {
    setError('')
    onChange(extras.filter((item) => item !== email).join(', '))
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      event.preventDefault()
      addEmails(draft)
    } else if (event.key === 'Backspace' && !draft && extras.length) {
      removeEmail(extras[extras.length - 1])
    }
  }

  return (
    <div className="email-chips">
      <ul className="email-chip-list" aria-label="Correos que reciben las alertas">
        {owner && (
          <li className="email-chip is-owner" title="Correo de la cuenta: siempre recibe las alertas">
            <span className="email-chip-icon" aria-hidden="true">🔒</span>
            <span className="email-chip-text">{owner}</span>
            <span className="email-chip-tag">Cuenta</span>
          </li>
        )}
        {extras.map((email) => (
          <li className="email-chip" key={email}>
            <span className="email-chip-text">{email}</span>
            <button type="button" className="email-chip-remove" onClick={() => removeEmail(email)} aria-label={`Quitar ${email}`}>×</button>
          </li>
        ))}
      </ul>

      <label htmlFor={inputId} className="email-chips-label">Agregar otro correo</label>
      <div className="email-chips-add">
        <input
          id={inputId}
          type="email"
          inputMode="email"
          autoComplete="off"
          maxLength={160}
          value={draft}
          disabled={isFull}
          placeholder={isFull ? 'Llegaste al máximo de correos' : 'ej: mama.novia@gmail.com'}
          onChange={(event) => { setDraft(event.target.value); if (error) setError('') }}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (draft.trim()) addEmails(draft) }}
          onPaste={(event) => {
            const text = event.clipboardData.getData('text')
            if (/[,;\s]/.test(text.trim())) { event.preventDefault(); addEmails(text) }
          }}
          aria-describedby={hintId}
          aria-invalid={Boolean(error)}
        />
        <button type="button" className="secondary-button email-chips-add-btn" onClick={() => addEmails(draft)} disabled={isFull || !draft.trim()}>
          Agregar
        </button>
      </div>
      <p id={hintId} className={`email-chips-hint ${error ? 'is-error' : ''}`} role={error ? 'alert' : undefined}>
        {error || `${extras.length} de ${max} correos adicionales. Pulsa Enter o "Agregar" para añadirlo.`}
      </p>
    </div>
  )
}
