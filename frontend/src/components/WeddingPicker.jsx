import { useId, useMemo, useState } from 'react'

function formatWeddingDate(value) {
  if (!value) return 'Sin fecha'
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function weddingLabel(wedding, showOwner) {
  const base = `${wedding.title} · ${formatWeddingDate(wedding.weddingDate)}`
  return showOwner && wedding.ownerFullName ? `${base} — ${wedding.ownerFullName}` : base
}

/** Selector de boda. Para el administrador incluye buscador y muestra el dueño. */
export function WeddingPicker({ weddings, value, onChange, isAdmin }) {
  const selectId = useId()
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    if (!text) return weddings
    return weddings.filter((wedding) => [wedding.title, wedding.ownerFullName, wedding.ownerEmail, wedding.partnerOneName, wedding.partnerTwoName]
      .some((field) => (field || '').toLowerCase().includes(text)))
  }, [weddings, query])
  const options = filtered.some((wedding) => String(wedding.id) === String(value))
    ? filtered
    : [...weddings.filter((wedding) => String(wedding.id) === String(value)), ...filtered]

  return (
    <div className="wedding-picker">
      {isAdmin && weddings.length > 5 && (
        <label className="wedding-picker-search">
          Buscar boda
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Título, pareja o correo del dueño" maxLength={120} />
        </label>
      )}
      <label htmlFor={selectId}>{isAdmin ? `Boda que estás gestionando (${weddings.length} en total)` : 'Boda'}</label>
      <select id={selectId} value={value} onChange={(event) => onChange(event.target.value)} required>
        {options.map((wedding) => (
          <option value={wedding.id} key={wedding.id}>{weddingLabel(wedding, isAdmin)}</option>
        ))}
      </select>
      {isAdmin && query && filtered.length === 0 && <p className="email-chips-hint is-error">Ninguna boda coincide con “{query}”.</p>}
    </div>
  )
}

/** Lista de bodas del centro de administración con acceso directo a gestionarlas. */
export function AdminWeddingsList({ weddings, onManage }) {
  const [query, setQuery] = useState('')
  const text = query.trim().toLowerCase()
  const visible = !text ? weddings : weddings.filter((wedding) => [wedding.title, wedding.ownerFullName, wedding.ownerEmail, wedding.invitationSlug]
    .some((field) => (field || '').toLowerCase().includes(text)))

  return (
    <section className="users-manager" aria-labelledby="admin-weddings-title">
      <div className="users-manager-head">
        <h2 id="admin-weddings-title">Bodas ({weddings.length})</h2>
        <p className="editor-hint">Entra a cualquier boda para editar su contenido, invitados, fotos o música en nombre de los novios.</p>
      </div>
      {weddings.length > 0 && (
        <div className="users-toolbar">
          <label className="users-search">
            <span className="visually-hidden">Buscar boda</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, pareja o correo" maxLength={120} />
          </label>
        </div>
      )}
      {visible.length === 0 ? (
        <p className="users-empty">{weddings.length === 0 ? 'Aún no hay bodas creadas. Crea una desde "Gestionar bodas" → "+ Nueva boda".' : 'Ninguna boda coincide con la búsqueda.'}</p>
      ) : (
        <ul className="users-list">
          {visible.map((wedding) => (
            <li key={wedding.id} className="user-card">
              <div className="user-card-main">
                <div className="user-card-title">
                  <strong>{wedding.title}</strong>
                  <span className={`user-status ${wedding.invitationPublic ? 'is-active' : 'is-neutral'}`}>{wedding.invitationPublic ? 'Publicada' : 'Oculta'}</span>
                </div>
                <span className="user-card-email">📅 {formatWeddingDate(wedding.weddingDate)}</span>
                <span className="user-card-meta">
                  Dueños: {wedding.ownerFullName}{wedding.ownerEmail ? ` (${wedding.ownerEmail})` : ''}{wedding.ownerActive === false ? ' · cuenta desactivada' : ''}
                </span>
              </div>
              <div className="user-card-actions">
                <button type="button" className="group-action-btn is-primary" onClick={() => onManage(wedding)}>Gestionar</button>
                <a className="group-action-btn" href={`/invitacion/${wedding.invitationSlug}`} target="_blank" rel="noopener noreferrer">Ver invitación</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
