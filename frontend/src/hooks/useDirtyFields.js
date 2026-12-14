import { useLayoutEffect, useRef, useState } from 'react'

const SKIPPED_TYPES = new Set(['file', 'hidden', 'submit', 'button', 'reset', 'password', 'image'])
const CONTAINER_SELECTOR = 'label, .repeat-row, .font-zone, .color-field-card, .dresscode-color-row, .gift-editor-row, .location-editor-row'

function fieldValue(element) {
  if (element.type === 'checkbox' || element.type === 'radio') return String(element.checked)
  return element.value ?? ''
}

function fieldIdentity(element) {
  const label = element.closest('label')
  const labelText = label ? (label.firstChild?.textContent || label.textContent || '').trim().slice(0, 60) : ''
  return element.getAttribute('aria-label') || element.getAttribute('placeholder') || labelText || element.id || element.name || ''
}

function collectFields(form) {
  const seen = new Map()
  return Array.from(form.querySelectorAll('input, select, textarea'))
    .filter((element) => !SKIPPED_TYPES.has(element.type) && !element.closest('[data-dirty-ignore]'))
    .map((element) => {
      const base = `${element.tagName}|${element.type}|${fieldIdentity(element)}`
      const occurrence = seen.get(base) || 0
      seen.set(base, occurrence + 1)
      return { element, key: `${base}|${occurrence}`, value: fieldValue(element) }
    })
}

/**
 * Marca visualmente los campos que cambiaron desde la última vez que se guardó.
 * `clean` indica que el estado coincide con lo guardado: en ese momento se toma la foto base.
 * Devuelve cuántos campos están modificados.
 */
export function useDirtyFields(formRef, clean) {
  const baseline = useRef(null)
  const [count, setCount] = useState(0)

  useLayoutEffect(() => {
    const form = formRef.current
    if (!form) return
    const fields = collectFields(form)
    if (clean || !baseline.current) {
      baseline.current = new Map(fields.map((field) => [field.key, field.value]))
    }
    form.querySelectorAll('.is-dirty-field').forEach((node) => node.classList.remove('is-dirty-field'))
    form.querySelectorAll('.is-dirty-input').forEach((node) => node.classList.remove('is-dirty-input'))
    let dirtyCount = 0
    if (!clean) {
      fields.forEach(({ element, key, value }) => {
        if (baseline.current.get(key) === value) return
        dirtyCount += 1
        element.classList.add('is-dirty-input')
        const container = element.closest(CONTAINER_SELECTOR) || element.parentElement
        container?.classList.add('is-dirty-field')
      })
    }
    if (dirtyCount !== count) setCount(dirtyCount)
  })

  return count
}
