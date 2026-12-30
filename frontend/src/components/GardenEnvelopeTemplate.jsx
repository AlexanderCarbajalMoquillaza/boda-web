import React, { useEffect, useRef, useState } from 'react'
import '../garden.css'
import { getImageUrl } from '../services/api'
import { GARDEN_WELCOME } from '../utils/gardenTexts'
import { ConfirmationDownloadButton } from './ConfirmationDownloadButton'
import { FormFeedback } from './FormFeedback'
import { GiftOptionsList } from './GiftOptionsList'
import { InvitationGallery } from './InvitationGallery'
import {
  BranchLine, CheckRing, ClockIcon, EnvelopeHeart, FormalAttire, GiftStack, GoldArch, GoldChurch,
  HeartArrow, HeartSolid, ItineraryIcon, LaurelLine, PhoneBubble, PinIcon, RingsHeart, TapHand,
} from './GardenIcons'

const ART = '/illustrations/garden'
const initialOf = (name) => (name || '').trim().charAt(0).toUpperCase()

/** Letra manuscrita con la inicial de cada palabra más grande. Los lectores de pantalla leen el texto completo. */
function Script({ as: Tag = 'span', text = '', className = '', ...rest }) {
  return (
    <Tag className={`g-script ${className}`} {...rest}>
      <span className="g-sr">{text}</span>
      <span aria-hidden="true">
        {text.split(/\s+/).filter(Boolean).map((word, index) => {
          const [, lead, cap, tail] = word.match(/^([^\p{L}&]*)(\p{Lu}|&)?(.*)$/u)
          return (
            <React.Fragment key={`${word}-${index}`}>
              {index > 0 && ' '}
              <span className="g-word">{lead}{cap && <span className={cap === '&' ? 'g-cap is-amp' : 'g-cap'}>{cap}</span>}{tail}</span>
            </React.Fragment>
          )
        })}
      </span>
    </Tag>
  )
}

function Seal({ invitation, className = '' }) {
  return (
    <span className={`g-seal ${className}`} aria-hidden="true">
      <img src={`${ART}/seal.webp`} alt="" />
      {invitation.customLogoUrl
        ? <img className="g-seal-logo" src={getImageUrl(invitation.customLogoUrl)} alt="" />
        : <span className="g-seal-initials">{initialOf(invitation.partnerOneName)}<i>&amp;</i>{initialOf(invitation.partnerTwoName)}</span>}
    </span>
  )
}

/** Sobre del color principal. Con `open` la solapa queda levantada y asoma la foto tipo polaroid. */
function Envelope({ invitation, photo, open = false, children }) {
  return (
    <span className={`g-env ${open ? 'is-open' : ''}`}>
      <span className="g-env-back" />
      <svg className="g-env-flap" viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M3 0h494c4 6-2 14-9 19L274 187c-14 12-34 12-48 0L12 19C5 14-1 6 3 0z" />
      </svg>
      {photo && <span className="g-polaroid"><img src={getImageUrl(photo.imageUrl)} alt={photo.caption || 'Foto de los novios'} /></span>}
      <svg className="g-env-front" viewBox="0 0 500 340" preserveAspectRatio="none" aria-hidden="true">
        <path className="g-env-side" d="M0 6 250 190 0 334zM500 6 250 190 500 334z" />
        <path className="g-env-bottom" d="M0 340c1-16 6-24 16-31L226 158c15-11 33-11 48 0l210 151c10 7 15 15 16 31z" />
      </svg>
      <Seal invitation={invitation} className="g-env-seal" />
      {children}
      <img className="g-env-garland" src={`${ART}/garland.webp`} alt="" />
    </span>
  )
}

function TornPhoto({ photo, shape = 'a', fallbackAlt, children }) {
  return (
    <div className={`g-torn is-${shape}`}>
      <span className="g-torn-paper" aria-hidden="true" />
      <img className="g-torn-img" src={getImageUrl(photo.imageUrl)} alt={photo.caption || fallbackAlt} loading="lazy" />
      {children}
    </div>
  )
}

const Magnolia = ({ className }) => <img className={`g-magnolia ${className}`} src={`${ART}/magnolia.webp`} alt="" aria-hidden="true" />

const SealDivider = ({ invitation }) => (
  <div className="g-divider" aria-hidden="true"><LaurelLine className="g-laurel" /><Seal invitation={invitation} /></div>
)

function PillButton({ children, icon, hint = true, className = '', href, ...props }) {
  const content = <>{icon}<span>{children}</span>{hint && <TapHand />}</>
  return href
    ? <a className={`g-pill ${className}`} href={href} target="_blank" rel="noopener noreferrer" {...props}>{content}</a>
    : <button type="button" className={`g-pill ${className}`} {...props}>{content}</button>
}

function GardenPlayer({ musicOn, toggleMusic }) {
  const [progress, setProgress] = useState(0)
  const player = () => document.getElementById('wedding-audio')

  useEffect(() => {
    const audio = player()
    if (!audio) return undefined
    const update = () => setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0)
    audio.addEventListener('timeupdate', update)
    return () => audio.removeEventListener('timeupdate', update)
  }, [])

  const seekTo = (seconds) => { const audio = player(); if (audio) audio.currentTime = Math.max(0, Math.min(seconds, audio.duration || 0)) }

  return (
    <div className="g-player" role="group" aria-label="Reproductor de nuestra canción">
      <input
        type="range" min="0" max="100" step="0.1" value={progress} aria-label="Progreso de la canción"
        style={{ '--progress': `${progress}%` }}
        onChange={(event) => { const audio = player(); if (audio?.duration) seekTo((Number(event.target.value) / 100) * audio.duration) }}
      />
      <div className="g-player-row">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="g-player-deco"><path d="M12 21C3 14 1 9 3 6c2-4 7-4 9 0 2-4 7-4 9 0 2 3 0 8-9 15z" /></svg>
        <button type="button" onClick={() => seekTo(0)} aria-label="Volver al inicio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4v16L8 12zM4 4h3v16H4z" /></svg></button>
        <button type="button" className="g-player-main" onClick={toggleMusic} aria-label={musicOn ? 'Pausar canción' : 'Reproducir canción'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{musicOn ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 3.500v17L21 12z" />}</svg>
          {!musicOn && <TapHand />}
        </button>
        <button type="button" onClick={() => seekTo((player()?.currentTime || 0) + 15)} aria-label="Adelantar 15 segundos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v16l12-8zM17 4h3v16h-3z" /></svg></button>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="g-player-deco"><circle cx="12" cy="12" r="9.500" /><path d="M12 7.500v9M7.500 12h9" /></svg>
      </div>
      <p className="g-text">Presiona para escuchar nuestra canción</p>
    </div>
  )
}

function parseTime(time) {
  const match = /^(\d{1,2}):(\d{2})/.exec(time || '')
  return match ? { hours: Number(match[1]), minutes: match[2] } : null
}
/** 15:45 → "15h45" (ceremonia y recepción) */
function shortTime(time) {
  const parsed = parseTime(time)
  return parsed ? `${parsed.hours}h${parsed.minutes}` : time
}
/** 15:45 → "3:45 PM" (itinerario) */
function clockTime(time) {
  const parsed = parseTime(time)
  return parsed ? `${parsed.hours % 12 || 12}:${parsed.minutes} ${parsed.hours < 12 ? 'AM' : 'PM'}` : time
}

function datePart(date, options) {
  return date ? new Intl.DateTimeFormat('es-PE', options).format(new Date(`${date}T00:00:00`)) : ''
}

function Venue({ title, icon, name, address, time, mapUrl, openMap }) {
  return (
    <article className="g-venue">
      {icon}
      <Script as="h2" className="g-title" text={title} />
      {name && <p className="g-text is-strong is-upper">{name}</p>}
      {address && <p className="g-text is-strong">{address}</p>}
      {time && <p className="g-venue-time"><ClockIcon className="g-clock" />{shortTime(time)}</p>}
      {mapUrl && <PillButton icon={<PinIcon className="g-pin" />} onClick={() => openMap(mapUrl)} aria-label={`Ver mapa de ${title.toLowerCase()}`}>Ver mapa</PillButton>}
    </article>
  )
}

/** Adorno de ramas con una magnolia al centro. */
const FlowerBranch = () => <span className="g-flower-branch" aria-hidden="true"><BranchLine className="g-laurel" /><img src={`${ART}/magnolia.webp`} alt="" /></span>

/** Primera línea = estilo ("Formal"); "Hombres: …" y "Mujeres: …" destacan la etiqueta. */
function DressCodeText({ text }) {
  const [style, ...notes] = (text || '').split(/\n+/).map((row) => row.trim()).filter(Boolean)
  return (
    <>
      {style && <p className="g-text is-strong is-upper">{style}</p>}
      {notes.map((note, index) => {
        const label = /^([\p{L}\s]{3,20}):\s*(.+)$/u.exec(note)
        return <p className={`g-text is-italic ${label ? '' : 'is-strong'}`} key={index}>{label ? <><strong>{label[1]}</strong>: {label[2]}</> : note}</p>
      })}
    </>
  )
}

/** Solo dígitos, para que el enlace de WhatsApp nunca lleve otra cosa. */
const whatsappUrl = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits.length >= 8 ? `https://wa.me/${digits}` : ''
}

export function GardenEnvelopeTemplate({
  invitation, rsvp, audio, musicOn, toggleMusic, isOpened, isOpening, openInvitation,
  guests, attendeesCount, confirmedCount, saving, error, success, confirmationSaved,
  heroPhotos, storyPhotos, footerPhoto, galleryPhotos = [], countdown, locations, schedule, giftOptions,
  visibleAddress, mapExternalUrl, updateGuest, changeAttendeesCount, openMap, handleSubmit,
}) {
  const rootRef = useRef(null)
  const formRef = useRef(null)
  const [formOpen, setFormOpen] = useState(false)

  // Aparición suave de cada sección al bajar
  useEffect(() => {
    if (!isOpened || !rootRef.current || !('IntersectionObserver' in window)) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.remove('g-waiting')
      observer.unobserve(entry.target)
    }), { rootMargin: '0px 0px -8% 0px' })
    rootRef.current.querySelectorAll('.g-sheet > section, .g-sheet > .g-divider').forEach((node) => {
      if (node.getBoundingClientRect().top > window.innerHeight) node.classList.add('g-waiting')
      observer.observe(node)
    })
    return () => observer.disconnect()
  }, [isOpened])

  useEffect(() => { if (formOpen) formRef.current?.querySelector('select')?.focus({ preventScroll: true }) }, [formOpen])

  const { partnerOneName: one, partnerTwoName: two, weddingDate } = invitation
  const hero = (index) => (heroPhotos.length ? heroPhotos[index % heroPhotos.length] : null)
  const [coverPhoto, polaroid, archPhoto, countdownPhoto] = [hero(0), hero(1), hero(2), hero(3)]

  const byType = (regex) => locations.find((item) => regex.test(item.type || item.name))
  const ceremony = byType(/ceremonia|iglesia|templo|misa/i) || (locations.length > 1 ? locations[0] : null)
  const reception = byType(/recepci|fiesta|celebraci|sal[oó]n|jard[ií]n/i) || locations.find((item) => item !== ceremony)
    || (!ceremony && invitation.venueName ? { name: invitation.venueName, address: visibleAddress } : null)
  const extraLocations = locations.filter((item) => item !== ceremony && item !== reception)
  const timeOf = (regex) => schedule.find((item) => regex.test(item.title))?.time
  const mapOf = (place) => place.mapUrl || (locations.length < 2 ? mapExternalUrl : '')

  const parents = [
    ['Padres de la novia', [invitation.brideMotherName, invitation.brideFatherName]],
    ['Padres del novio', [invitation.groomMotherName, invitation.groomFatherName]],
    ['Padrinos', [invitation.godmotherName, invitation.godfatherName]],
  ].map(([role, names]) => [role, names.filter(Boolean)]).filter(([, names]) => names.length)

  let palette = []
  try { palette = JSON.parse(invitation.dressCodeColorsJson || '[]') } catch { palette = [] }
  const showPalette = invitation.showDressCodePalette && Array.isArray(palette) && palette.length > 0

  // Sin texto, imagen ni colores no se muestra: la vestimenta es opcional
  const hasDressCode = invitation.showDressCode !== false && Boolean(invitation.dressCode?.trim() || invitation.dressCodeImageUrl || showPalette)
  const hasStory = invitation.showStory !== false
  const showGifts = invitation.showGiftRegistry !== false && (giftOptions.length > 0 || invitation.giftRegistryUrl)
  const gifts = invitation.giftRegistryUrl ? [...giftOptions, { title: 'Mesa de regalos', url: invitation.giftRegistryUrl }] : giftOptions
  const contacts = [[one, whatsappUrl(rsvp?.contactOnePhone)], [two, whatsappUrl(rsvp?.contactTwoPhone)]].filter(([, url]) => url)

  return (
    <div className="garden-theme" ref={rootRef}>
      {/* 1. PORTADA */}
      {!isOpened && (
        <div className={`g-cover ${isOpening ? 'is-opening' : ''}`}>
          <div className="g-cover-sheet">
            <div className="g-cover-top">
              <span className="g-cover-paper" aria-hidden="true" />
              <span className="g-cover-photo">{coverPhoto && <img src={getImageUrl(coverPhoto.imageUrl)} alt="" />}</span>
              <Script as="h1" className="g-names g-cover-names" text={`${one} & ${two}`} />
              <p className="g-text g-cover-marry">¡Nos casamos!</p>
              <img className="g-cover-leaf is-left" src={`${ART}/leaf-sprig.webp`} alt="" />
              <img className="g-cover-leaf is-right" src={`${ART}/leaf-sprig.webp`} alt="" />
            </div>
            <button type="button" className="g-cover-envelope" onClick={openInvitation} disabled={isOpening} aria-label={isOpening ? 'Abriendo invitación' : 'Abrir invitación'}>
              <Envelope invitation={invitation} photo={isOpening ? polaroid : null} open={isOpening}>
                <span className="g-env-hint">Click aquí<br />para abrirla</span>
                <HeartArrow className="g-env-arrow" />
                {rsvp && <Script className="g-guest" text={rsvp.contactName} />}
              </Envelope>
            </button>
            {rsvp && (
              <p className="g-text g-cover-passes">
                Reservado para <strong>{rsvp.maxGuestsAllowed}</strong> {rsvp.maxGuestsAllowed === 1 ? 'persona' : 'personas'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 2. INVITACIÓN ABIERTA */}
      <div className={`g-body ${!isOpened ? 'invitation-body-hidden' : ''}`}>
        {audio && <audio id="wedding-audio" src={getImageUrl(audio.audioUrl)} loop />}
        <div className="g-sheet">
          <section className="g-open-envelope" aria-label="Bienvenida">
            <Envelope invitation={invitation} photo={polaroid} open />
            {invitation.showWelcome !== false && (
              <blockquote className="g-quote">
                <p className="g-text">&ldquo;{invitation.welcomeMessage || GARDEN_WELCOME}&rdquo;</p>
                {invitation.welcomeCitation && <cite className="g-text is-italic">{invitation.welcomeCitation}</cite>}
              </blockquote>
            )}
          </section>

          <section className="g-arch-section" aria-label="Los novios">
            <div className="g-arch">
              <GoldArch className="g-arch-svg" />
              <img className="g-arch-leaf is-left" src={`${ART}/leaf-sprig.webp`} alt="" />
              <img className="g-arch-leaf is-right" src={`${ART}/leaf-branch.webp`} alt="" />
              <Magnolia className="is-arch-top" /><Magnolia className="is-arch-bottom" />
              <svg className="g-arch-text" viewBox="0 0 240 74" role="img" aria-label="¡Nos casamos!"><path id="g-curve" d="M22 72A118 118 0 0 1 218 72" fill="none" /><text textAnchor="middle"><textPath href="#g-curve" startOffset="50%">¡NOS CASAMOS!</textPath></text></svg>
              <h1 className="g-names g-arch-names">
                <Script text={one} /><Script text="&" className="g-arch-amp" /><Script text={two} />
              </h1>
            </div>
            {archPhoto && <TornPhoto photo={archPhoto} shape="a" fallbackAlt="Foto de los novios" />}
            {audio && <GardenPlayer musicOn={musicOn} toggleMusic={toggleMusic} />}
          </section>

          <section className="g-invite">
            <p className="g-text is-italic">Con la bendición de Dios y de nuestros padres, tenemos el agrado de {rsvp?.maxGuestsAllowed === 1 ? 'invitarte' : 'invitarlos'} a</p>
            <Script as="h2" className="g-title is-large" text="Nuestra Boda" />
            {parents.length > 0 && (
              <div className="g-parents">
                {parents.map(([role, names]) => (
                  <div key={role}><p className="g-text is-italic is-strong">{role}</p>{names.map((name) => <p className="g-text" key={name}>{name}</p>)}</div>
                ))}
              </div>
            )}
            <div className="g-divider is-branch" aria-hidden="true"><BranchLine className="g-laurel" /><Seal invitation={invitation} /></div>
            <p className="g-sr">{datePart(weddingDate, { dateStyle: 'full' })}</p>
            <div className="g-date" aria-hidden="true">
              <span className="g-date-side">{datePart(weddingDate, { weekday: 'long' })}</span>
              <span className="g-date-center"><span>{datePart(weddingDate, { month: 'long' })}</span><strong>{datePart(weddingDate, { day: 'numeric' })}</strong></span>
              <span className="g-date-side">{datePart(weddingDate, { year: 'numeric' })}</span>
            </div>
            <RingsHeart className="g-rings" />
          </section>

          <section className="g-countdown" aria-label="Cuenta regresiva">
            {countdownPhoto && <img className="g-countdown-bg" src={getImageUrl(countdownPhoto.imageUrl)} alt="" loading="lazy" />}
            <img className="g-countdown-leaf" src={`${ART}/leaf-branch.webp`} alt="" />
            <Script as="h2" className="g-title is-outlined" text="Faltan" />
            <div className="g-countdown-box" role="timer">
              {[['Días', countdown.days], ['Horas', countdown.hours], ['Minutos', countdown.minutes], ['Segundos', countdown.seconds]].map(([label, value], index) => (
                <span className="g-countdown-unit" key={label}><strong>{index ? String(value).padStart(2, '0') : value}</strong><small>{label}</small></span>
              ))}
            </div>
            <Script as="p" className="g-title is-outlined is-small" text="para el gran día" />
          </section>

          {invitation.showLocation !== false && (ceremony || reception) && (
            <section className="g-venues">
              {ceremony && <Venue title="Ceremonia" icon={<GoldChurch className="g-church" />} name={ceremony.name} address={ceremony.address} time={timeOf(/ceremonia|misa|iglesia/i)} mapUrl={mapOf(ceremony)} openMap={openMap} />}
              {reception && <Venue title="Recepción" icon={<FlowerBranch />} name={reception.name} address={reception.address} time={timeOf(/recepci|fiesta|cena|brindis/i)} mapUrl={mapOf(reception)} openMap={openMap} />}
              {extraLocations.map((place, index) => <Venue key={`${place.name}-${index}`} title={place.type && place.type !== 'Otro' ? place.type : 'Celebración'} name={place.name} address={place.address} mapUrl={place.mapUrl} openMap={openMap} />)}
            </section>
          )}

          {hasStory && (invitation.storyText || storyPhotos.length > 0) && (
            <section className="g-story">
              {storyPhotos[0] && (
                <div className="g-frame">
                  <img src={getImageUrl(storyPhotos[0].imageUrl)} alt={storyPhotos[0].caption || 'Nuestra historia'} loading="lazy" />
                  <Magnolia className="is-frame" />
                </div>
              )}
              {invitation.storyText && <><Script as="h2" className="g-title" text="Nuestra Historia" /><p className="g-text is-preline">{invitation.storyText}</p></>}
              {storyPhotos.length > 2 && (
                <div className="g-story-grid">{storyPhotos.slice(2).map((photo) => <img key={photo.id} src={getImageUrl(photo.imageUrl)} alt={photo.caption || 'Nuestra historia'} loading="lazy" />)}</div>
              )}
            </section>
          )}

          {invitation.showSchedule !== false && schedule.length > 0 && (
            <>
              <SealDivider invitation={invitation} />
              <section className="g-itinerary">
                <Script as="h2" className="g-title" text="Itinerario" />
                <ol>
                  {schedule.map((item, index) => (
                    <li key={`${item.title}-${index}`}>
                      <div className="g-itin-info">
                        {item.time && <p className="g-text is-strong">{clockTime(item.time)}</p>}
                        <p className="g-text is-strong is-upper">{item.title}</p>
                        {item.notes && <p className="g-text">{item.notes}</p>}
                      </div>
                      <div className="g-itin-art"><ItineraryIcon title={item.title} /></div>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          )}

          {hasDressCode && (
            <>
              <SealDivider invitation={invitation} />
              <section className="g-dresscode">
                <Script as="h2" className="g-title" text="Dress Code" />
                {invitation.dressCodeImageUrl
                  ? <img className="g-dresscode-img" src={getImageUrl(invitation.dressCodeImageUrl)} alt="Código de vestimenta" loading="lazy" />
                  : <FormalAttire className="g-attire" />}
                <DressCodeText text={invitation.dressCode} />
                {showPalette && (
                  <ul className="g-palette" aria-label="Colores sugeridos">
                    {palette.map((color, index) => {
                      const hex = typeof color === 'string' ? color : color?.hex
                      return <li key={index}><span style={{ backgroundColor: hex }} role="img" aria-label={color?.label || hex} /></li>
                    })}
                  </ul>
                )}
              </section>
            </>
          )}

          {hasStory && storyPhotos[1] && <section className="g-full-photo" aria-label="Foto de los novios"><TornPhoto photo={storyPhotos[1]} shape="b" fallbackAlt="Foto de los novios" /></section>}

          {showGifts && (
            <>
              <SealDivider invitation={invitation} />
              <section className="g-gifts">
                <Script as="h2" className="g-title" text="Regalos" />
                <GiftStack className="g-gift-stack" />
                <p className="g-text is-strong">Agradecemos tu presencia y apreciamos tu amable obsequio en cualquiera de estas opciones:</p>
                <div className="g-gift-list">
                  {gifts.map((option, index) => (
                    <React.Fragment key={`${option.title}-${index}`}>
                      {index > 0 && <Script className="g-gift-or" text="o" />}
                      <div className="g-gift">
                        <HeartSolid className="g-gift-heart" />
                        {/sobre|efectivo/i.test(`${option.title} ${option.type}`) && <EnvelopeHeart className="g-gift-envelope" />}
                        <GiftOptionsList options={[option]} rowClassName="g-gift-row" infoClassName="g-gift-info" labelClassName="g-text is-strong is-upper" valueClassName="g-text g-gift-details" buttonClassName="g-copy" />
                      </div>
                    </React.Fragment>
                  ))}
                </div>
                <Script as="p" className="g-gift-thanks" text="Gracias por contribuir a nuestra nueva vida juntos" />
              </section>
            </>
          )}

          {galleryPhotos.length > 0 && (
            <div className="g-gallery-wrap">
              <InvitationGallery photos={galleryPhotos} className="g-gallery" title="Sesión preboda" eyebrow="" titleClassName="g-sr" />
              <Magnolia className="is-gallery" />
            </div>
          )}

          <section className="g-rsvp">
            <CheckRing className="g-check" />
            <Script as="h2" className="g-title" text="Confirmar asistencia" />
            <p className="g-text">
              Nos encantaría compartir este día contigo. <em>¿Contamos contigo?</em> Por favor, confirma tu asistencia
              {invitation.rsvpDeadline ? <> antes del <strong>{datePart(invitation.rsvpDeadline, { day: 'numeric', month: 'long', year: 'numeric' })}.</strong></> : ' con anticipación.'}
            </p>
            {!rsvp && <p className="g-text is-italic">La confirmación se realiza mediante el enlace personalizado enviado a cada familia.</p>}
            {rsvp && !formOpen && <PillButton onClick={() => setFormOpen(true)} aria-expanded="false">{confirmedCount > 0 ? 'Ver mi confirmación' : 'Confirma aquí'}</PillButton>}
            {rsvp && formOpen && (
              <form className="g-form" ref={formRef} onSubmit={handleSubmit}>
                <p className="g-text g-form-status">
                  Tienes <strong>{rsvp.maxGuestsAllowed}</strong> {rsvp.maxGuestsAllowed === 1 ? 'pase reservado' : 'pases reservados'}
                </p>
                <label>
                  <span>¿Cuántas personas asistirán?</span>
                  <select value={attendeesCount} onChange={(event) => changeAttendeesCount(event.target.value)} required>
                    <option value="" disabled>Selecciona una cantidad</option>
                    {Array.from({ length: rsvp.maxGuestsAllowed }, (_, index) => index + 1).map((quantity) => (
                      <option value={quantity} key={quantity}>{quantity} {quantity === 1 ? 'persona' : 'personas'}</option>
                    ))}
                  </select>
                </label>
                {guests.map((guest, index) => (
                  <label key={`${guest.id || 'new'}-${index}`}>
                    <span>Nombre completo del invitado {index + 1}</span>
                    <input value={guest.fullName} onChange={(event) => updateGuest(index, 'fullName', event.target.value)} placeholder="Nombre y apellido" required />
                  </label>
                ))}
                <FormFeedback type="error" message={error} />
                <FormFeedback type="success" message={success} title="¡Confirmación recibida!" />
                <button type="submit" className="g-pill is-submit" disabled={saving}><span>{saving ? 'Guardando...' : 'Confirmar asistencia'}</span></button>
                {confirmationSaved && <ConfirmationDownloadButton fileName={`Confirmación - ${one} y ${two}${rsvp.contactName ? ` - ${rsvp.contactName}` : ''}`} />}
              </form>
            )}
          </section>

          {contacts.length > 0 && (
            <>
              <SealDivider invitation={invitation} />
              <section className="g-contact">
                <PhoneBubble className="g-phone" />
                <Script as="h2" className="g-title" text="Contacto" />
                <p className="g-text">Si tienes alguna duda (incluso si te facilita confirmar asistencia por este medio), te dejamos nuestros contactos:</p>
                {contacts.map(([name, url]) => <PillButton key={url + name} href={url}>WhatsApp {name}</PillButton>)}
              </section>
            </>
          )}

          <section className="g-closing">
            <Script as="p" className="g-title is-small" text="Esperamos verte y celebrar juntos. ¡No faltes!" />
            <div className={`g-closing-photo ${footerPhoto ? '' : 'is-plain'}`}>
              <span className="g-torn-paper" aria-hidden="true" />
              {footerPhoto ? <img className="g-torn-img" src={getImageUrl(footerPhoto.imageUrl)} alt={footerPhoto.caption || 'Foto de despedida'} loading="lazy" /> : <span className="g-torn-img" />}
              <Magnolia className="is-closing" />
              <Seal invitation={invitation} />
              <div className="g-closing-text">
                <p className="g-names g-closing-names"><Script text={one} /><Script text={`& ${two}`} /></p>
                <p className="g-closing-date">{(weddingDate || '').split('-').reverse().map((part) => part.slice(-2)).join('·')}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
