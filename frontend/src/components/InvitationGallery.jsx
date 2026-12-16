import { useEffect, useRef, useState } from 'react'
import { getImageUrl } from '../services/api'

/**
 * "Sesión preboda": carrusel foto por foto (deslizar, flechas, puntos o teclado).
 * Muestra las fotos subidas en el panel con la ubicación "Sesión preboda".
 */
export function InvitationGallery({ photos, className = '', title = 'Sesión preboda', eyebrow = 'Nuestros recuerdos', titleClassName = '' }) {
  const trackRef = useRef(null)
  const [current, setCurrent] = useState(0)
  const total = photos?.length || 0

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const index = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1))
        setCurrent(Math.min(Math.max(index, 0), total - 1))
      })
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => { track.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame) }
  }, [total])

  if (total === 0) return null

  const goTo = (index) => {
    const track = trackRef.current
    if (!track) return
    const next = (index + total) % total
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
    setCurrent(next)
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(current + 1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(current - 1) }
  }

  return (
    <section className={`invitation-gallery ${className}`} aria-labelledby="invitation-gallery-title">
      {eyebrow && <p className="invitation-gallery-eyebrow">{eyebrow}</p>}
      <h2 id="invitation-gallery-title" className={titleClassName}>{title}</h2>
      <div className="gallery-carousel" role="region" aria-roledescription="carrusel" aria-label="Fotos de la sesión preboda" tabIndex={0} onKeyDown={onKeyDown}>
        <div className="gallery-carousel-track" ref={trackRef}>
          {photos.map((photo, index) => (
            <figure
              key={photo.id}
              className="gallery-carousel-slide"
              role="group"
              aria-roledescription="foto"
              aria-label={`${index + 1} de ${total}`}
              aria-hidden={index !== current}
            >
              <div className="invitation-gallery-item">
                <img src={getImageUrl(photo.imageUrl)} alt={photo.caption || `Foto ${index + 1} de la sesión preboda`} loading={index === 0 ? 'eager' : 'lazy'} draggable="false" />
              </div>
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          ))}
        </div>
        {total > 1 && (
          <>
            <button type="button" className="gallery-carousel-arrow is-prev" onClick={() => goTo(current - 1)} aria-label="Foto anterior">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" className="gallery-carousel-arrow is-next" onClick={() => goTo(current + 1)} aria-label="Foto siguiente">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </>
        )}
      </div>
      {total > 1 && (
        <div className="gallery-carousel-footer">
          <div className="gallery-carousel-dots" role="tablist" aria-label="Elegir foto">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                role="tab"
                aria-selected={index === current}
                aria-label={`Ver foto ${index + 1}`}
                className={index === current ? 'is-active' : ''}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
          <span className="gallery-carousel-count" aria-live="polite">{current + 1} / {total}</span>
        </div>
      )}
    </section>
  )
}
