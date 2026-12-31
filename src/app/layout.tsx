import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cooperativa Valgotra',
  description: 'Cura del verde, opere strutturali e servizi ad Albareto (PR) dal 1974',
  icons: {
    icon: '/images/icona.png',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it">
      <body className={inter.className}>
        <a href="#contenuto" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-green-800 focus:p-3 focus:rounded">
          Vai al contenuto
        </a>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main id="contenuto" tabIndex={-1} className="flex-grow outline-none">
            {children}
          </main>
          <Footer />
        </div>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}