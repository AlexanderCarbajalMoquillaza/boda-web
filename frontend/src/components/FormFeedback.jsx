import { useEffect, useRef } from 'react'

const TITLES = { success: '¡Listo!', error: 'Revisa este detalle' }

function FeedbackIcon({ type }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {type === 'success'
        ? <path d="M5 12.5l4.5 4.5L19 7.5" />
        : <><path d="M12 7v6" /><path d="M12 17h.01" /></>}
    </svg>
  )
}

/**
 * Mensaje destacado de éxito o error para formularios.
 * Se desplaza a la vista al aparecer para que el invitado lo note.
 */
export function FormFeedback({ type = 'success', message, title, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!message || !ref.current) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ref.current.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
  }, [message])

  if (!message) return null
  const isError = type === 'error'

  return (
    <div
      ref={ref}
      key={message}
      className={`form-feedback form-feedback--${isError ? 'error' : 'success'} ${className}`.trim()}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <span className="form-feedback-icon"><FeedbackIcon type={isError ? 'error' : 'success'} /></span>
      <span className="form-feedback-body">
        <strong className="form-feedback-title">{title || TITLES[isError ? 'error' : 'success']}</strong>
        <span className="form-feedback-text">{message}</span>
      </span>
    </div>
  )
}
