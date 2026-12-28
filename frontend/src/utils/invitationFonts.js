import { useEffect } from 'react'

/**
 * Catálogo de fuentes que los novios pueden elegir. La clave es lo que se guarda en la boda;
 * el backend solo acepta estas claves.
 */
export const FONT_GROUPS = [
  {
    label: 'Caligráficas (elegantes, para nombres)',
    fonts: [
      { key: 'BOHEME_FLORAL', label: 'Boheme Floral', family: "'Boheme Floral', 'Alex Brush', cursive" },
      { key: 'ALEX_BRUSH', label: 'Alex Brush', family: "'Alex Brush', cursive", google: 'Alex+Brush' },
      { key: 'GREAT_VIBES', label: 'Great Vibes', family: "'Great Vibes', cursive", google: 'Great+Vibes' },
      { key: 'PARISIENNE', label: 'Parisienne', family: "'Parisienne', cursive", google: 'Parisienne' },
      { key: 'PINYON_SCRIPT', label: 'Pinyon Script', family: "'Pinyon Script', cursive", google: 'Pinyon+Script' },
      { key: 'ALLURA', label: 'Allura', family: "'Allura', cursive", google: 'Allura' },
      { key: 'DANCING_SCRIPT', label: 'Dancing Script', family: "'Dancing Script', cursive", google: 'Dancing+Script:wght@400;600' },
    ],
  },
  {
    label: 'Clásicas con serifa (para títulos)',
    fonts: [
      { key: 'CORMORANT_GARAMOND', label: 'Cormorant Garamond', family: "'Cormorant Garamond', Georgia, serif", google: 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600;1,700' },
      { key: 'PLAYFAIR_DISPLAY', label: 'Playfair Display', family: "'Playfair Display', Georgia, serif", google: 'Playfair+Display:ital,wght@0,400;0,600;1,400' },
      { key: 'EB_GARAMOND', label: 'EB Garamond', family: "'EB Garamond', Georgia, serif", google: 'EB+Garamond:ital,wght@0,400;0,600;1,400' },
      { key: 'LORA', label: 'Lora', family: "'Lora', Georgia, serif", google: 'Lora:ital,wght@0,400;0,600;1,400' },
      { key: 'GEORGIA', label: 'Georgia', family: "Georgia, 'Times New Roman', serif" },
    ],
  },
  {
    label: 'Modernas sin serifa (para textos)',
    fonts: [
      { key: 'MONTSERRAT', label: 'Montserrat', family: "'Montserrat', Arial, sans-serif", google: 'Montserrat:wght@300;400;500;600' },
      { key: 'RALEWAY', label: 'Raleway', family: "'Raleway', Arial, sans-serif", google: 'Raleway:wght@300;400;500;600' },
      { key: 'JOSEFIN_SANS', label: 'Josefin Sans', family: "'Josefin Sans', Arial, sans-serif", google: 'Josefin+Sans:wght@300;400;600' },
      { key: 'LATO', label: 'Lato', family: "'Lato', Arial, sans-serif", google: 'Lato:wght@300;400;700' },
    ],
  },
]

/** Interlineado de los nombres: las caligráficas (primer grupo) necesitan más para que sus trazos no se crucen. */
const SCRIPT_FONT_KEYS = new Set(FONT_GROUPS[0].fonts.map((font) => font.key))
const SCRIPT_LEADING = 1.5
const PLAIN_LEADING = 1.3

const FONT_BY_KEY = Object.fromEntries(FONT_GROUPS.flatMap((group) => group.fonts).map((font) => [font.key, font]))

export function findFont(key) {
  return key ? FONT_BY_KEY[key] || null : null
}

/** Zonas de la invitación a las que se puede aplicar una fuente, en lenguaje de los novios. */
export const FONT_ZONES = [
  { field: 'fontNames', cssVar: '--font-names', className: 'fx-names', label: 'Nombres de los novios', hint: 'En el sobre, la portada y el encabezado de la invitación.', sample: (inv) => `${inv.partnerOneName || 'Ana'} & ${inv.partnerTwoName || 'Luis'}` },
  { field: 'fontGuest', cssVar: '--font-guest', className: 'fx-guest', label: 'Nombre del invitado', hint: 'El nombre de la familia o invitado que aparece en la portada.', sample: () => 'Familia Pérez' },
  { field: 'fontTitles', cssVar: '--font-titles', className: 'fx-titles', label: 'Títulos de las secciones', hint: 'Ceremonia, Itinerario, Regalos, Confirma tu asistencia…', sample: () => 'Itinerario del día' },
  { field: 'fontText', cssVar: '--font-text', className: 'fx-text', label: 'Textos', hint: 'Párrafos, fechas, direcciones, botones y formularios.', sample: () => 'Sábado 17 de abril · 4:00 p. m.' },
]

/** Estilos (variables CSS) y clases para el contenedor de la invitación. */
export function invitationFontProps(invitation) {
  const style = {}
  const classes = []
  FONT_ZONES.forEach((zone) => {
    const font = findFont(invitation?.[zone.field])
    if (font) {
      style[zone.cssVar] = font.family
      classes.push(zone.className)
    }
  })
  const namesFont = findFont(invitation?.fontNames)
  if (namesFont) style['--names-leading'] = SCRIPT_FONT_KEYS.has(namesFont.key) ? SCRIPT_LEADING : PLAIN_LEADING
  return { style, className: classes.join(' ') }
}

function googleFontsHref(fonts) {
  const families = [...new Set(fonts.filter((font) => font?.google).map((font) => font.google))]
  if (families.length === 0) return null
  return `https://fonts.googleapis.com/css2?${families.map((family) => `family=${family}`).join('&')}&display=swap`
}

/** Carga desde Google Fonts solo las fuentes necesarias. */
export function useGoogleFonts(fontKeys) {
  const href = googleFontsHref(fontKeys.map(findFont))
  useEffect(() => {
    if (!href || document.querySelector(`link[data-invitation-fonts="${href}"]`)) return undefined
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.dataset.invitationFonts = href
    document.head.appendChild(link)
    return undefined
  }, [href])
}

export const ALL_FONT_KEYS = Object.keys(FONT_BY_KEY)
