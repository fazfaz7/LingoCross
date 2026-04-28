import type { Metadata } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-nunito',
})

export const metadata: Metadata = {
  title: {
    default: 'LingoCross — Generador de crucigramas con IA',
    template: '%s | LingoCross',
  },
  description:
    'Genera crucigramas interactivos en segundos a partir de tu lista de vocabulario en español. La IA crea las pistas automáticamente.',
  keywords: ['crucigrama', 'español', 'vocabulario', 'IA', 'profesores', 'educación'],
  openGraph: {
    title: 'LingoCross — Generador de crucigramas con IA',
    description:
      'Genera crucigramas interactivos en segundos a partir de tu lista de vocabulario en español.',
    type: 'website',
    locale: 'es_ES',
    siteName: 'LingoCross',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LingoCross — Generador de crucigramas con IA',
    description:
      'Genera crucigramas interactivos en segundos a partir de tu lista de vocabulario en español.',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={nunito.variable}>
      <body className="font-nunito">{children}</body>
    </html>
  )
}
