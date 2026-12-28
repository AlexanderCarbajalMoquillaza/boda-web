import React from 'react'

const luxurySealImg = '/illustrations/luxury-seal-clean.png'

export function AnimatedWeddingEnvelope({ isOpening, onOpen }) {
  return (
    <button
      className={`envelope-visual ${isOpening ? 'is-opening' : ''}`}
      type="button"
      onClick={onOpen}
      disabled={isOpening}
      aria-label={isOpening ? 'Abriendo invitación' : 'Abrir invitación'}
    >
      <span className="envelope-3d-stage">
        {/* Layer 1: Base interior del sobre con forro champagne satinado (Z: 0px) */}
        <span className="envelope-back-wall" aria-hidden="true">
          <span className="envelope-lining" />
        </span>

        {/* Layer 2: Tarjeta interior (Z: 2px). Sin nombres ni fecha: la portada ya los muestra */}
        <span className="envelope-inner-card">
          <span className="envelope-inner-card-border" aria-hidden="true" />
          <span className="envelope-card-content">
            <span className="envelope-card-crest" aria-hidden="true">❦</span>
            <span className="envelope-card-message">Te invitamos a celebrar<br />con nosotros</span>
          </span>
        </span>

        {/* Layer 3: Bolsillo frontal artesanal con pliegues nítidos (Z: 4px) */}
        <span className="envelope-front-pocket" aria-hidden="true">
          <span className="pocket-crease-left" />
          <span className="pocket-crease-right" />
          <span className="pocket-crease-bottom" />
        </span>

        {/* Layer 4: Solapa 3D abatible (Z: 6px cerrado -> Z: -1px abierto detrás del sobre) */}
        <span className="envelope-flap-3d">
          <span className="envelope-flap-front" />
          <span className="envelope-flap-back" aria-hidden="true" />
        </span>

        {/* Layer 5: Sello de lacre dorado artesanal (Z: 8px) */}
        <span className="envelope-wax-seal" aria-hidden="true">
          <img src={luxurySealImg} alt="" />
        </span>
      </span>
    </button>
  )
}
