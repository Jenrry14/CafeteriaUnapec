'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="es">
      <body style={{ backgroundColor: '#FDF6EC' }}>
        <div className="min-h-screen flex items-center justify-center">
          <div style={{
            backgroundColor: 'white',
            border: '1px solid #D4A574',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(62, 28, 0, 0.1)',
            padding: '2rem',
            maxWidth: '28rem',
            width: '100%',
            margin: '0 1rem',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', color: '#3E1C00' }}>
                Error Global
              </h2>
              <p style={{ marginBottom: '1.5rem', color: '#8B5E3C' }}>
                Ha ocurrido un error crítico. Por favor, recarga la página.
              </p>
              <button
                onClick={reset}
                style={{
                  backgroundColor: '#E07B39',
                  color: 'white',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                Intentar de nuevo
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
