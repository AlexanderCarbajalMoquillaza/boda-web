import { ALL_FONT_KEYS, FONT_GROUPS, FONT_ZONES, findFont, useGoogleFonts } from '../utils/invitationFonts'

/** Selector de fuentes por zona de la invitación, con vista previa en vivo. */
export function FontPicker({ value, onChange }) {
  useGoogleFonts(ALL_FONT_KEYS)
  const hasCustom = FONT_ZONES.some((zone) => value[zone.field])

  const reset = () => {
    const cleared = {}
    FONT_ZONES.forEach((zone) => { cleared[zone.field] = '' })
    onChange(cleared)
  }

  return (
    <section className="font-picker" aria-labelledby="font-picker-title">
      <div className="font-picker-heading">
        <div>
          <h3 id="font-picker-title">Tipos de letra</h3>
          <p>Elige una letra para cada parte de la invitación. Si dejas «Como la plantilla», se mantiene la letra original del diseño.</p>
        </div>
        {hasCustom && <button type="button" className="secondary-button" onClick={reset}>Volver a las letras de la plantilla</button>}
      </div>

      <div className="font-zone-list">
        {FONT_ZONES.map((zone) => {
          const selected = findFont(value[zone.field])
          const selectId = `font-zone-${zone.field}`
          return (
            <div className="font-zone" key={zone.field}>
              <label htmlFor={selectId} className="font-zone-label">
                <strong>{zone.label}</strong>
                <span>{zone.hint}</span>
              </label>
              <select
                id={selectId}
                value={value[zone.field] || ''}
                onChange={(event) => onChange({ [zone.field]: event.target.value })}
              >
                <option value="">Como la plantilla</option>
                {FONT_GROUPS.map((group) => (
                  <optgroup label={group.label} key={group.label}>
                    {group.fonts.map((font) => <option value={font.key} key={font.key}>{font.label}</option>)}
                  </optgroup>
                ))}
              </select>
              <p
                className={`font-zone-preview ${selected ? '' : 'is-default'}`}
                style={selected ? { fontFamily: selected.family } : undefined}
                aria-live="polite"
              >
                {selected ? zone.sample(value) : 'Letra original de la plantilla'}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
