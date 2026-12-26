import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Caveat, DM_Sans, EB_Garamond, IM_Fell_Double_Pica } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/layout/Providers'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'
import { BagDrawer } from '@/components/shop/BagDrawer'
import { TeaParty } from '@/components/intro/TeaParty'
import { BowCursor } from '@/components/cursor/BowCursor'
import { SearchPanel } from '@/components/layout/SearchPanel'

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-bodoni', display: 'swap' })
const dm = DM_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-dm', display: 'swap' })
const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat', display: 'swap' })

// A 17th-century English printing type for headlines, and Garamond for the reading text.
const fell = IM_Fell_Double_Pica({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-fell', display: 'swap' })
const garamond = EB_Garamond({ subsets: ['latin', 'latin-ext'], variable: '--font-garamond', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Rosette Room | Romantic little things to wear', template: '%s | Rosette Room' },
  description: 'Lace, ribbon and soft knits for your everyday wardrobe. A fictional boutique and creative demo.',
}
export const viewport: Viewport = { themeColor: '#F3DDE3' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${bodoni.variable} ${dm.variable} ${caveat.variable} ${fell.variable} ${garamond.variable}`}>
      <body>
        <a href="#main" className="btn fixed left-4 top-3 z-[90] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Providers>
          <TeaParty />
          <AnnouncementBar />
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <BagDrawer />
          <SearchPanel />
        </Providers>
        <BowCursor />
      </body>
    </html>
  )
}
