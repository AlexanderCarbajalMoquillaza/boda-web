import { useEffect, useLayoutEffect } from 'react'

/**
 * Catálogo de fuentes que los novios pueden elegir. La clave es lo que se guarda en la boda;
 * el backend solo acepta estas claves.
 * scale: ajuste para que todas se vean de tamaño parecido en nombres e invitado (Alex Brush = 1).
 * leading: interlineado de los nombres para que los trazos altos y bajos no se crucen.
 * bold: la fuente tiene negrita real; las demás se resaltan engrosando el trazo desde el CSS.
 */
export const FONT_GROUPS = [
  {
    label: 'Caligráficas (elegantes, para nombres)',
    fonts: [
      { key: 'BOHEME_FLORAL', label: 'Boheme Floral', scale: 1.2, leading: 1.45, family: "'Boheme Floral', 'Alex Brush', cursive" },
      { key: 'ALEX_BRUSH', label: 'Alex Brush', leading: 1.2, family: "'Alex Brush', cursive", google: 'Alex+Brush' },
      { key: 'GREAT_VIBES', label: 'Great Vibes', scale: 1.1, leading: 1.35, family: "'Great Vibes', cursive", google: 'Great+Vibes' },
      { key: 'PARISIENNE', label: 'Parisienne', scale: 1.05, leading: 1.35, family: "'Parisienne', cursive", google: 'Parisienne' },
      { key: 'PINYON_SCRIPT', label: 'Pinyon Script', scale: 1.15, leading: 1.3, family: "'Pinyon Script', cursive", google: 'Pinyon+Script' },
      { key: 'ALLURA', label: 'Allura', scale: 1.2, leading: 1.2, family: "'Allura', cursive", google: 'Allura' },
      { key: 'DANCING_SCRIPT', label: 'Dancing Script', bold: true, scale: 1.15, leading: 1.25, family: "'Dancing Script', cursive", google: 'Dancing+Script:wght@400;600' },
    ],
  },
  {
    label: 'Clásicas con serifa (para títulos)',
    fonts: [
      { key: 'CORMORANT_GARAMOND', label: 'Cormorant Garamond', bold: true, scale: 1.05, family: "'Cormorant Garamond', Georgia, serif", google: 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600;1,700' },
      { key: 'PLAYFAIR_DISPLAY', label: 'Playfair Display', bold: true, scale: 0.85, family: "'Playfair Display', Georgia, serif", google: 'Playfair+Display:ital,wght@0,400;0,600;1,400;1,600' },
      { key: 'EB_GARAMOND', label: 'EB Garamond', bold: true, family: "'EB Garamond', Georgia, serif", google: 'EB+Garamond:ital,wght@0,400;0,600;1,400;1,600' },
      { key: 'LORA', label: 'Lora', bold: true, scale: 0.88, family: "'Lora', Georgia, serif", google: 'Lora:ital,wght@0,400;0,600;1,400;1,600' },
      { key: 'GEORGIA', label: 'Georgia', bold: true, scale: 0.9, family: "Georgia, 'Times New Roman', serif" },
    ],
  },
  {
    label: 'Modernas sin serifa (para textos)',
    fonts: [
      { key: 'MONTSERRAT', label: 'Montserrat', bold: true, scale: 0.82, family: "'Montserrat', Arial, sans-serif", google: 'Montserrat:wght@300;400;500;600' },
      { key: 'RALEWAY', label: 'Raleway', bold: true, scale: 0.84, family: "'Raleway', Arial, sans-serif", google: 'Raleway:wght@300;400;500;600' },
      { key: 'JOSEFIN_SANS', label: 'Josefin Sans', bold: true, scale: 0.95, family: "'Josefin Sans', Arial, sans-serif", google: 'Josefin+Sans:wght@300;400;600' },
      { key: 'LATO', label: 'Lato', bold: true, scale: 0.9, family: "'Lato', Arial, sans-serif", google: 'Lato:wght@300;400;700' },
    ],
  },
]

/** Interlineado de los nombres para las fuentes que no son caligráficas. */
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
  if (namesFont) {
    style['--names-leading'] = namesFont.leading || PLAIN_LEADING
    style['--names-scale'] = namesFont.scale || 1
    style['--names-weight'] = namesFont.bold ? 600 : 400
    style['--names-stroke'] = namesFont.bold ? '0px' : '0.018em'
  }
  const guestFont = findFont(invitation?.fontGuest)
  if (guestFont) {
    style['--guest-scale'] = guestFont.scale || 1
    style['--guest-stroke'] = guestFont.bold ? '0px' : '0.012em'
  }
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

const FIT_NAMES = '.cover-couple, .editorial-cover-names, .editorial-couple-title, .boho-script-couple, .invitation-hero h1, .g-cover-names, .g-arch-names, .g-closing-names'
const FIT_GUEST = '.cover-family, .cover-guest-title, .g-guest'

/** Factor (máximo 1) para que la palabra más larga del elemento quepa en el ancho de su contenedor. */
function fitFactor(element) {
  element.style.removeProperty('--fit')
  const parentStyle = getComputedStyle(element.parentElement)
  const parentWidth = element.parentElement.clientWidth - parseFloat(parentStyle.paddingLeft) - parseFloat(parentStyle.paddingRight)
  const maxWidth = getComputedStyle(element).maxWidth
  const available = maxWidth.endsWith('px') ? Math.min(parentWidth, parseFloat(maxWidth)) : parentWidth
  element.style.width = 'min-content'
  element.style.maxWidth = 'none'
  const needed = element.offsetWidth
  element.style.removeProperty('width')
  element.style.removeProperty('max-width')
  return available > 0 && needed > available ? available / needed * 0.98 : 1
}

/** Reduce los nombres (variable --fit) solo si no caben; el invitado se reduce al menos igual para no superar a los novios. */
function fitNames() {
  let coverFit = 1
  document.querySelectorAll(FIT_NAMES).forEach((element) => {
    const fit = fitFactor(element)
    if (element.matches('.cover-couple, .editorial-cover-names')) coverFit = fit
    if (fit < 1) element.style.setProperty('--fit', fit.toFixed(3))
  })
  document.querySelectorAll(FIT_GUEST).forEach((element) => {
    const fit = Math.min(fitFactor(element), coverFit)
    if (fit < 1) element.style.setProperty('--fit', fit.toFixed(3))
  })
}

/** Ajusta los nombres al mostrarse, al cargar las fuentes y al cambiar el ancho de la pantalla. */
export function useFitNames(...deps) {
  useLayoutEffect(() => {
    fitNames()
    document.fonts?.addEventListener('loadingdone', fitNames)
    window.addEventListener('resize', fitNames)
    return () => {
      document.fonts?.removeEventListener('loadingdone', fitNames)
      window.removeEventListener('resize', fitNames)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export const ALL_FONT_KEYS = Object.keys(FONT_BY_KEY)
