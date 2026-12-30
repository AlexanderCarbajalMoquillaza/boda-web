import React from 'react'
import { ActivityIcon } from './ActivityIcon'

/** Ilustraciones de trazo fino de la plantilla Jardín. Usan currentColor para seguir el color de acento. */
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export function GoldChurch({ className }) {
  return (
    <svg {...line} className={className} viewBox="0 0 120 130" stroke="url(#g-church)" strokeWidth="2.2">
      <defs>
        <linearGradient id="g-church" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="126">
          <stop offset="0" stopColor="#d9b63c" /><stop offset=".5" stopColor="#a08c34" /><stop offset="1" stopColor="var(--accent-color, #35532f)" />
        </linearGradient>
      </defs>
      <path d="M60 4 41 27l4 3 15-18 15 18 4-3z" />
      <path d="M49 28v13M71 28v13" /><rect x="57" y="20" width="6" height="11" />
      <path d="M60 33 38 61l4 4 18-22 18 22 4-4z" />
      <path d="M46 61v64h28V61" /><path d="M46 60h28" />
      <path d="M46 40 3 69v6l43-28M74 40l43 29v6L74 47" />
      <path d="M6 74v50h40M114 74v50H74" />
      <path d="M57 68h6v11h9v6h-9v28h-6V85h-9v-6h9z" />
      {[13, 30, 82, 99].map((x) => <path key={x} d={`M${x} 114V95a4 4 0 0 1 8 0v19zM${x} 99h8M${x} 104h8`} />)}
    </svg>
  )
}

function ChurchLine({ className }) {
  return (
    <svg {...line} className={className} viewBox="0 0 120 125">
      <path d="M60 2v14M54 7h12" /><path d="M60 17 45 38h30z" /><path d="M48 38v16h24V38" /><path d="M56 54V47a4 4 0 0 1 8 0v7" />
      <path d="M60 52 34 77h52z" /><path d="M38 75v46h44V75" /><circle cx="60" cy="71" r="5" />
      <path d="M50 121V97a10 10 0 0 1 20 0v24M60 87v34" />
      <path d="M36 77H12L3 92h35M84 77h24l9 15H82" /><path d="M7 92v29h31M113 92v29H82" /><path d="M2 121h116" />
      {[14, 26, 88, 100].map((x) => <path key={x} d={`M${x} 112v-9a3.5 3.5 0 0 1 7 0v9z`} />)}
    </svg>
  )
}

/** Dos copas que brindan. */
function CheerLine({ className }) {
  return (
    <svg {...line} className={className} viewBox="0 0 120 125">
      <g transform="rotate(14 34 70)"><path d="M22 28h26l-2 32c-1 9-5 13-11 13s-10-4-11-13z" /><path d="M23 45h24M35 73v34M23 109c3-3 21-3 24 0z" /></g>
      <g transform="rotate(-14 86 70)"><path d="M72 28h26l-2 32c-1 9-5 13-11 13s-10-4-11-13z" /><path d="M73 45h24M85 73v34M73 109c3-3 21-3 24 0z" /></g>
      <path d="M60 4v13M45 8l5 11M75 8l-5 11" />
      <g fill="currentColor" stroke="none"><circle cx="37" cy="56" r="1.8" /><circle cx="33" cy="64" r="1.5" /><circle cx="83" cy="56" r="1.8" /><circle cx="87" cy="64" r="1.5" /></g>
    </svg>
  )
}

/** Dibujo de cada momento del itinerario según su nombre. */
export function ItineraryIcon({ title = '' }) {
  if (/ceremonia|misa|iglesia|templo|capilla|religios/i.test(title)) return <ChurchLine className="g-itin-svg" />
  if (/entrada|baile|vals|novios/i.test(title)) return <RingsHeart className="g-itin-svg" stroke="currentColor" />
  if (/recepci|bienvenida|brindis|fiesta|celebraci|hora loca|coctel|cóctel/i.test(title)) return <CheerLine className="g-itin-svg" />
  return <ActivityIcon title={title} className="g-itin-svg is-small" />
}

export function FormalAttire({ className }) {
  return (
    <svg className={className} viewBox="0 0 170 130" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      <g fill="none" stroke="#6d7a70" strokeWidth="1.5">
        <path d="M36 8 18 16C10 21 8 30 7 44L3 108l13 3 5-48-2 60 32 4 32-4-2-60 5 48 13-3-4-64c-1-14-3-23-11-28L66 8" />
        <path d="M36 8 51 62 66 8M36 8l-10 12 8 6-5 6 22 32M66 8l10 12-8 6 5 6-22 32M51 62v65" /><path d="M36 8c8 6 22 6 30 0" />
        <path d="M23 86h17v5H23zM62 86h17v5H62zM66 46h11" /><circle cx="55" cy="78" r="1.6" /><circle cx="55" cy="96" r="1.6" />
      </g>
      <path d="M47 13h8l-2 7 4 28-6 9-6-9 4-28z" fill="var(--accent-color, #35532f)" />
      <path d="M128 6c-1 7 0 12 3 17-3 9-2 17 2 25-5 18-9 40-8 60-3 8-7 14-10 18h54c-4-4-8-10-10-18 1-20-3-42-8-60 4-8 5-16 2-25 3-5 4-10 3-17-3 8-7 11-14 12-7-1-11-4-14-12z" fill="var(--accent-color, #35532f)" />
      <path d="M133 48h18" stroke="#fff" strokeOpacity=".55" strokeWidth="2" /><path d="M128 6c1-3 2-4 4-5M156 6c-1-3-2-4-4-5" stroke="#c9a08a" strokeWidth="3" fill="none" />
    </svg>
  )
}

export function GiftStack({ className }) {
  return (
    <svg {...line} className={className} viewBox="0 0 130 120">
      <path d="M28 34h40v12H28zM31 46v30M65 46v12M43 34v12M52 34v12M43 46v26M52 46v18" /><path d="M47 33c-6-12-20-12-18-4 1 5 11 5 18 4 6-12 20-14 18-5-1 5-11 6-18 5z" />
      <path d="M56 60h66v15H56zM60 75v42h58V75M82 60v57M95 60v57" /><path d="M88 59c-8-17-28-17-25-6 2 7 16 7 25 6 8-17 28-17 25-6-2 7-16 7-25 6z" />
      <path d="M4 82h44v11H4zM7 93v24h38V93M21 82v35M30 82v35" /><path d="M26 81c-5-11-18-11-16-4 1 5 10 5 16 4 5-11 17-12 16-4-1 5-10 5-16 4z" />
    </svg>
  )
}

export const EnvelopeHeart = ({ className }) => <svg {...line} className={className} viewBox="0 0 60 42"><rect x="2" y="2" width="56" height="38" rx="3" /><path d="m3 4 22 18M57 4 35 22M3 38l18-16M57 38 39 22" /><path d="M30 28c-9-6-11-10-9-14 2-3 7-3 9 1 2-4 7-4 9-1 2 4 0 8-9 14z" /></svg>
export const HeartSolid = ({ className }) => <svg className={className} viewBox="0 0 24 22" aria-hidden="true"><path fill="currentColor" d="M12 21C2 14 0 9 1.500 5 3 0 9.500 0 12 5c2.500-5 9-5 10.500 0C24 9 22 14 12 21z" /></svg>
export const CheckRing = ({ className }) => <svg {...line} className={className} viewBox="0 0 70 70"><circle cx="35" cy="35" r="32" strokeWidth="4" /><path d="m20 36 11 12 21-26" strokeWidth="8" strokeLinecap="butt" strokeLinejoin="miter" /></svg>
export const PhoneBubble = ({ className }) => <svg {...line} className={className} viewBox="0 0 60 64" strokeWidth="3"><path d="M30 3a26 26 0 1 0 0 52c2 0 4 0 6-1l-4 8c12-5 24-17 24-33A26 26 0 0 0 30 3z" /><path d="M21 17c-4 3-4 8-1 13 4 7 9 12 16 14 4 1 8-1 9-5l-8-6-4 3c-4-2-6-5-8-9l3-3z" /></svg>
export const PinIcon = ({ className }) => <svg className={className} viewBox="0 0 24 30" aria-hidden="true"><path fill="#fff" d="M12 1C5.500 1 2 5.500 2 10.500 2 17 9 21 12 27c3-6 10-10 10-16.500C22 5.500 18.500 1 12 1z" /><circle cx="12" cy="10.500" r="4.600" fill="none" stroke="var(--inv-btn)" strokeWidth="2" /></svg>
export const ClockIcon = ({ className }) => <svg {...line} className={className} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M12 6v6.500l4.500 2" /></svg>

/** Manito que invita a tocar un botón. */
export const TapHand = ({ className = '' }) => (
  <svg className={`g-tap ${className}`} viewBox="0 0 48 48" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <path className="g-tap-rays" d="M17 3v7M7 7l4 5M3 17h6M27 7l-4 5M8 27l4-4" fill="none" stroke="#1d211d" strokeWidth="2.600" />
    <path d="M17 16c2-2 5-1 6 2l3 8 2-2c2-1 4 0 5 1 2-1 4 0 5 1 3-1 5 1 6 4 1 5 1 9-1 13l-13 4c-5-2-9-6-13-9-3-3 0-6 3-4l3 1-6-15c-1-2-1-3 0-4z" fill="#fff" stroke="#1d211d" strokeWidth="2.200" />
  </svg>
)

export function RingsHeart({ className, stroke = '#c39a4e' }) {
  return (
    <svg {...line} className={className} viewBox="0 0 110 78" stroke={stroke} strokeWidth="2">
      <path d="M55 32C48 20 28 20 20 34s0 38 18 38c10 0 17-6 20-14M55 32c7-12 27-12 35 2s0 38-18 38c-10 0-17-6-20-14" />
      <path d="M55 64C40 54 36 46 40 39c4-6 12-5 15 2 3-7 11-8 15-2 4 7 0 15-15 25z" />
      <path d="m24 4-5 5 9 8 9-8-5-5zM19 9h18M78 4l-5 5 9 8 9-8-5-5zM73 9h18" />
    </svg>
  )
}

function LaurelHalf() {
  return (
    <g fill="currentColor">
      <path d="M44 28 148 25.500v5L44 31z" />
      <path d="M2 6c11-1 20 5 26 20C14 26 6 18 2 6zM20 1c10 3 15 12 14 25-9-6-15-14-14-25zM2 52c11 1 20-5 26-20C14 32 6 40 2 52zM20 57c10-3 15-12 14-25-9 6-15 14-14 25z" />
      <path d="M0 29c12-6 28-5 46-1v3C28 34 12 35 0 29z" />
    </g>
  )
}
/** Ramas verdes con el sello al centro, entre secciones. */
export const LaurelLine = ({ className }) => <svg className={className} viewBox="0 0 330 58" aria-hidden="true"><LaurelHalf /><g transform="translate(330) scale(-1 1)"><LaurelHalf /></g></svg>

function BranchHalf() {
  return (
    <g {...line} strokeWidth="1.300">
      <path d="M150 34C110 44 70 20 14 30" />
      <path d="M52 27C46 14 36 10 24 10c3 11 12 18 28 17zM86 31c-6-14-17-20-30-21 3 13 13 21 30 21zM118 37c-3-15-12-24-26-27 0 14 9 25 26 27zM74 29c-9 6-13 14-14 24 12-2 18-11 14-24zM108 36c-10 4-16 11-19 21 13 0 21-8 19-21z" />
      <path d="M118 37C110 27 102 18 92 10M86 31C77 22 68 15 56 10M52 27C43 20 34 14 24 10M74 29c-6 8-10 16-14 24M108 36c-7 6-13 13-19 21" strokeWidth=".7" />
      <circle cx="9" cy="31" r="4.500" /><circle cx="30" cy="44" r="4" /><path d="M34 42c6-3 8-8 10-15" />
    </g>
  )
}
export const BranchLine = ({ className }) => <svg className={className} viewBox="0 0 330 64" aria-hidden="true"><BranchHalf /><g transform="translate(330) scale(-1 1)"><BranchHalf /></g></svg>

/** Arco dorado doble con argolla, detrás de los nombres. */
export function GoldArch({ className }) {
  return (
    <svg className={className} viewBox="0 0 400 420" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="url(#g-arch)" strokeWidth="2.600">
      <defs><linearGradient id="g-arch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c99b3f" /><stop offset=".3" stopColor="#ecd48f" /><stop offset=".55" stopColor="#b58430" /><stop offset=".8" stopColor="#e6cb82" /><stop offset="1" stopColor="#b98a38" /></linearGradient></defs>
      <path d="M12 420V190A188 188 0 0 1 388 190V420" /><path d="M32 420V192A168 168 0 0 1 172 26M228 26A168 168 0 0 1 368 192V420" /><circle cx="200" cy="22" r="6.500" />
    </svg>
  )
}

export const HeartArrow = ({ className }) => <svg {...line} className={className} viewBox="0 0 70 110" strokeWidth="3.400"><path d="M66 6C30 2 8 20 8 44c0 16 14 20 24 12M32 56c-9 1-14-8-7-13 4-3 8 0 9 4 2-5 8-6 11-1 3 6-6 12-13 10zM32 56c-14 14-10 30 20 40" /><path d="M40 101l13-4-5-13" /></svg>
