/** Botón para guardar en PDF el detalle de la confirmación (mismo en todas las plantillas). */
export function ConfirmationDownloadButton({ fileName }) {
  const handleDownload = () => {
    const previousTitle = document.title
    if (fileName) document.title = fileName
    window.print()
    document.title = previousTitle
  }

  return (
    <div className="access-pass-cta-wrap confirmation-download">
      <button type="button" className="access-pass-prominent-btn" onClick={handleDownload}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>
        Descargar mi confirmación
      </button>
      <p className="confirmation-download-hint">Guárdala en tu celular: la presentarás al llegar.</p>
    </div>
  )
}
