import { useMemo, useState } from 'react'
import { deactivateAdminUser, reactivateAdminUser, resendWelcomeEmail } from '../services/api'

const REASONS = ['Boda cancelada', 'Pago pendiente', 'Pidió darse de baja', 'Uso indebido', 'Otro']

function formatDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatLastLogin(value) {
  if (!value) return 'Nunca ha ingresado'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Nunca ha ingresado'
  const days = Math.floor((Date.now() - date.getTime()) / 86400000)
  if (days <= 0) return 'Último acceso: hoy'
  if (days === 1) return 'Último acceso: ayer'
  if (days < 30) return `Último acceso: hace ${days} días`
  return `Último acceso: ${formatDate(value)}`
}

/** Gestión de cuentas de novios: buscar, filtrar, desactivar/reactivar, reenviar bienvenida y eliminar. */
export function UsersManager({ users, token, onChanged, onError, onSuccess, onDelete }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)
  const [deactivating, setDeactivating] = useState(null)
  const [reasonChoice, setReasonChoice] = useState(REASONS[0])
  const [reasonDetail, setReasonDetail] = useState('')
  const [modalError, setModalError] = useState('')

  const couples = useMemo(() => users.filter((user) => user.role !== 'ADMIN'), [users])
  const admins = useMemo(() => users.filter((user) => user.role === 'ADMIN'), [users])
  const counts = {
    all: couples.length,
    active: couples.filter((user) => user.active !== false).length,
    disabled: couples.filter((user) => user.active === false).length,
  }

  const visible = couples.filter((user) => {
    if (filter === 'active' && user.active === false) return false
    if (filter === 'disabled' && user.active !== false) return false
    const text = query.trim().toLowerCase()
    if (!text) return true
    return [user.fullName, user.email, ...(user.weddings || []).map((wedding) => wedding.title)]
      .some((value) => (value || '').toLowerCase().includes(text))
  })

  async function run(userId, action, successMessage) {
    setBusyId(userId)
    onError('')
    onSuccess('')
    try {
      const result = await action()
      onSuccess(result?.message || successMessage)
      await onChanged()
    } catch (err) {
      onError(err.response?.data?.message || 'No se pudo completar la acción. Inténtalo de nuevo.')
    } finally {
      setBusyId(null)
    }
  }

  function openDeactivate(user) {
    setDeactivating(user)
    setReasonChoice(REASONS[0])
    setReasonDetail('')
    setModalError('')
  }

  async function confirmDeactivate(event) {
    event.preventDefault()
    const detail = reasonDetail.trim()
    if (reasonChoice === 'Otro' && detail.length < 3) {
      setModalError('Describe brevemente el motivo.')
      return
    }
    const reason = (reasonChoice === 'Otro' ? detail : detail ? `${reasonChoice}: ${detail}` : reasonChoice).slice(0, 255)
    const user = deactivating
    setDeactivating(null)
    await run(user.id, () => deactivateAdminUser(user.id, reason, token), `Cuenta de ${user.fullName} desactivada. Les avisamos por correo con el motivo.`)
  }

  return (
    <section className="users-manager" aria-labelledby="users-manager-title">
      <div className="users-manager-head">
        <h2 id="users-manager-title">Usuarios</h2>
        <p className="editor-hint">Desactiva una cuenta para bloquear su acceso sin perder su boda, invitados ni confirmaciones. Puedes reactivarla cuando quieras.</p>
      </div>

      <div className="users-toolbar">
        <label className="users-search">
          <span className="visually-hidden">Buscar usuario</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, correo o boda" maxLength={120} />
        </label>
        <div className="users-filters" role="group" aria-label="Filtrar por estado">
          {[['all', 'Todas'], ['active', 'Activas'], ['disabled', 'Desactivadas']].map(([key, label]) => (
            <button key={key} type="button" className={`users-filter-chip ${filter === key ? 'is-active' : ''}`} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} <span className="users-filter-count">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="users-empty">{couples.length === 0 ? 'Aún no hay cuentas de novios. Crea la primera con el formulario de arriba.' : 'Ninguna cuenta coincide con la búsqueda.'}</p>
      ) : (
        <ul className="users-list">
          {visible.map((user) => {
            const isActive = user.active !== false
            const weddings = user.weddings || []
            const busy = busyId === user.id
            return (
              <li key={user.id} className={`user-card ${isActive ? '' : 'is-disabled'}`}>
                <div className="user-card-main">
                  <div className="user-card-title">
                    <strong>{user.fullName}</strong>
                    <span className={`user-status ${isActive ? 'is-active' : 'is-disabled'}`}>{isActive ? 'Activa' : 'Desactivada'}</span>
                  </div>
                  <span className="user-card-email">{user.email}</span>
                  <span className="user-card-meta">
                    {weddings.length ? `💍 ${weddings.map((wedding) => wedding.title).join(', ')}` : 'Sin boda creada'} · {formatLastLogin(user.lastLoginAt)}
                  </span>
                  {!isActive && (
                    <span className="user-card-reason">
                      Motivo: {user.disabledReason || 'Sin motivo'}{formatDate(user.disabledAt) ? ` · desde el ${formatDate(user.disabledAt)}` : ''}
                    </span>
                  )}
                </div>
                <div className="user-card-actions">
                  {isActive ? (
                    <>
                      <button type="button" className="group-action-btn" disabled={busy} onClick={() => run(user.id, () => resendWelcomeEmail(user.id, token), 'Correo de bienvenida reenviado.')}>
                        ✉️ Reenviar bienvenida
                      </button>
                      <button type="button" className="group-action-btn is-warning" disabled={busy} onClick={() => openDeactivate(user)}>
                        ⏸ Desactivar
                      </button>
                    </>
                  ) : (
                    <button type="button" className="group-action-btn is-success" disabled={busy} onClick={() => run(user.id, () => reactivateAdminUser(user.id, token), `Cuenta de ${user.fullName} reactivada. Les avisamos por correo.`)}>
                      ▶ Reactivar
                    </button>
                  )}
                  {weddings.length === 0 && (
                    <button type="button" className="group-action-btn is-danger" disabled={busy} onClick={() => onDelete(user.id, user.fullName)}>
                      Eliminar
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {admins.length > 0 && (
        <p className="users-admins-note">Administradores: {admins.map((admin) => admin.email).join(', ')}</p>
      )}

      {deactivating && (
        <div className="admin-modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) setDeactivating(null) }} onKeyDown={(event) => { if (event.key === 'Escape') setDeactivating(null) }}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="deactivate-title">
            <h3 id="deactivate-title">Desactivar la cuenta de {deactivating.fullName}</h3>
            <p className="editor-hint">No podrán iniciar sesión hasta que la reactives. Su invitación y sus datos se conservan. Les enviaremos el motivo a su correo y a los correos que agregaron.</p>
            <form onSubmit={confirmDeactivate} className="admin-modal-form">
              <fieldset className="reason-options">
                <legend>Motivo</legend>
                {REASONS.map((reason) => (
                  <label key={reason} className={`reason-chip ${reasonChoice === reason ? 'is-selected' : ''}`}>
                    <input type="radio" name="deactivate-reason" value={reason} checked={reasonChoice === reason} onChange={() => { setReasonChoice(reason); setModalError('') }} />
                    {reason}
                  </label>
                ))}
              </fieldset>
              <label>
                {reasonChoice === 'Otro' ? 'Describe el motivo' : 'Detalle (opcional)'}
                <textarea rows="3" maxLength={200} value={reasonDetail} onChange={(event) => { setReasonDetail(event.target.value); setModalError('') }} placeholder="Ej: acordamos pausar el servicio hasta enero" autoFocus={reasonChoice === 'Otro'} />
              </label>
              {modalError && <p className="email-chips-hint is-error" role="alert">{modalError}</p>}
              <div className="admin-modal-actions">
                <button type="button" className="admin-ghost-btn" onClick={() => setDeactivating(null)}>Cancelar</button>
                <button type="submit" className="primary-button is-warning-btn">Desactivar cuenta</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
