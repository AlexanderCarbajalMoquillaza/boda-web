import { getImageUrl } from '../services/api'

/** Galería "Sesión preboda": fotos subidas en el panel con la ubicación "Sesión preboda". */
export function InvitationGallery({ photos, className = '', title = 'Sesión preboda', eyebrow = 'Nuestros recuerdos', titleClassName = '' }) {
  if (!photos || photos.length === 0) return null
  return (
    <section className={`invitation-gallery ${className}`} aria-labelledby="invitation-gallery-title">
      {eyebrow && <p className="invitation-gallery-eyebrow">{eyebrow}</p>}
      <h2 id="invitation-gallery-title" className={titleClassName}>{title}</h2>
      <div className="invitation-gallery-grid">
        {photos.map((photo) => (
          <figure key={photo.id} className="invitation-gallery-item">
            <img src={getImageUrl(photo.imageUrl)} alt={photo.caption || 'Foto de la sesión preboda'} loading="lazy" />
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  )
}
