import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { requestPasswordReset, resetPassword } from '../services/api'
import { PasswordInput } from '../components/PasswordInput'
import { FormFeedback } from '../components/FormFeedback'

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,100}$/

function getApiMessage(requestError, fallback) {
  if (requestError.response?.status === 429) return 'Hiciste varios intentos seguidos. Espera un minuto y vuelve a intentarlo.'
  return requestError.response?.data?.message || fallback
}

/** "¿Olvidaste tu contraseña?": pide el correo y envía el enlace. */
export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    const cleanEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Escribe un correo válido, por ejemplo nombre@correo.com.')
      return
    }
    setSending(true)
    try {
      const data = await requestPasswordReset(cleanEmail)
      setSuccess(data?.message || 'Si el correo está registrado, te enviamos un enlace para crear una nueva contraseña.')
    } catch (requestError) {
      setError(getApiMessage(requestError, 'No pudimos enviar el correo. Inténtalo de nuevo en unos minutos.'))
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="admin-page">
      <form className="admin-panel admin-login" onSubmit={handleSubmit} noValidate>
        <p className="eyebrow">Panel de los novios</p>
        <h1>Recuperar contraseña</h1>
        <p className="auth-lead">Escribe el correo con el que entras al panel y te enviaremos un enlace para crear una nueva contraseña.</p>
        <label>
          Correo
          <input type="email" inputMode="email" autoComplete="email" maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} required autoFocus />
        </label>
        <FormFeedback type="error" message={error} />
        <FormFeedback type="success" message={success} title="Revisa tu correo" />
        <button className="primary-button" type="submit" disabled={sending}>
          {sending ? 'Enviando…' : 'Enviar enlace'}
        </button>
        <p className="auth-alt-link"><Link to="/admin">Volver a iniciar sesión</Link></p>
      </form>
    </main>
  )
}

/** Página a la que lleva el enlace del correo: define la nueva contraseña. */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const isWelcome = searchParams.get('bienvenida') === '1'
  const tokenLooksValid = TOKEN_PATTERN.test(token)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(tokenLooksValid ? '' : 'El enlace no es válido o está incompleto. Solicita uno nuevo.')
  const [done, setDone] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (newPassword.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (newPassword.length > 72) {
      setError('La contraseña puede tener como máximo 72 caracteres.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setSaving(true)
    try {
      await resetPassword(token, newPassword)
      setDone(true)
    } catch (requestError) {
      setError(getApiMessage(requestError, 'No pudimos actualizar la contraseña. Inténtalo de nuevo.'))
    } finally {
      setSaving(false)
    }
  }

  if (done) {
    return (
      <main className="admin-page">
        <section className="admin-panel admin-login">
          <p className="eyebrow">Panel de los novios</p>
          <h1>{isWelcome ? '¡Todo listo!' : 'Contraseña actualizada'}</h1>
          <FormFeedback type="success" message="Ya puedes iniciar sesión con tu nueva contraseña." title="¡Listo!" />
          <Link className="primary-button auth-link-button" to="/admin">Ir a iniciar sesión</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <form className="admin-panel admin-login" onSubmit={handleSubmit} noValidate>
        <p className="eyebrow">Panel de los novios</p>
        <h1>{isWelcome ? '¡Bienvenidos! Creen su contraseña' : 'Nueva contraseña'}</h1>
        <p className="auth-lead">{isWelcome ? 'Es el último paso para entrar a su panel de boda. ' : ''}Usa al menos 8 caracteres. Te recomendamos combinar letras y números.</p>
        <label>
          Nueva contraseña
          <PasswordInput value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={72} required disabled={!tokenLooksValid} />
        </label>
        <label>
          Repite la contraseña
          <PasswordInput value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} maxLength={72} required disabled={!tokenLooksValid} />
        </label>
        <FormFeedback type="error" message={error} />
        <button className="primary-button" type="submit" disabled={saving || !tokenLooksValid}>
          {saving ? 'Guardando…' : 'Guardar nueva contraseña'}
        </button>
        <p className="auth-alt-link">
          {tokenLooksValid ? <Link to="/admin">Volver a iniciar sesión</Link> : <Link to="/admin/recuperar">Solicitar un enlace nuevo</Link>}
        </p>
      </form>
    </main>
  )
}
