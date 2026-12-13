import { useState } from 'react'

// Solo se aceptan enlaces http(s) para evitar esquemas peligrosos (javascript:, data:, etc.)
export function getSafeGiftUrl(option) {
  const candidates = [option?.url, option?.details]
  for (const value of candidates) {
    const text = String(value || '').trim()
    if (!text) continue
    try {
      const parsed = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
      const looksLikeLink = /^https?:\/\//i.test(text) || /^www\./i.test(text)
      if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && (value === option?.url || looksLikeLink)) {
        return parsed.href
      }
    } catch {
      // no es un enlace válido
    }
  }
  return ''
}

/**
 * Lista de opciones de regalo.
 * - Si la opción tiene enlace: botón "Abrir enlace" que abre una pestaña nueva.
 * - Si solo tiene datos (cuenta, CCI, etc.): botón "Copiar" con confirmación individual.
 */
export function GiftOptionsList({ options, rowClassName, infoClassName, labelClassName, valueClassName, buttonClassName }) {
  const [copiedIndex, setCopiedIndex] = useState(-1)

  async function copyText(text, index) {
    if (!text) return
    try {
      await navigator.clipboard?.writeText(text)
      setCopiedIndex(index)
      window.setTimeout(() => setCopiedIndex((current) => (current === index ? -1 : current)), 2200)
    } catch {
      setCopiedIndex(-1)
    }
  }

  return options.map((option, index) => {
    const link = getSafeGiftUrl(option)
    const label = option.title || option.type || 'Regalo'
    const details = option.details && option.details !== link ? option.details : ''
    return (
      <div className={rowClassName} key={`${label}-${index}`}>
        <div className={infoClassName}>
          <p className={labelClassName}>{label}</p>
          {details && <p className={valueClassName}>{details}</p>}
        </div>
        {link ? (
          <a
            className={`${buttonClassName} is-link`}
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Abrir ${label} en una pestaña nueva`}
          >
            <span>Abrir enlace</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : details ? (
          <button
            type="button"
            className={`${buttonClassName} ${copiedIndex === index ? 'is-copied' : ''}`}
            onClick={() => copyText(details, index)}
            aria-label={`Copiar ${label}`}
          >
            {copiedIndex === index ? '✓ Copiado' : 'Copiar'}
          </button>
        ) : null}
      </div>
    )
  })
}
