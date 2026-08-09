import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'WMS Digital — Armazém TEMAR',
  description: 'Sistema de Gestão Visual do Armazém TEMAR',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {children}
      </body>
    </html>
  )
}
