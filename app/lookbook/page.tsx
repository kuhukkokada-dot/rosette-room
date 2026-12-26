import type { Metadata } from 'next'
import { Pinyon_Script } from 'next/font/google'
import { LookbookPage } from '@/components/shop/LookbookPage'

const script = Pinyon_Script({ subsets: ['latin'], weight: '400', variable: '--font-script', display: 'swap' })
export const metadata: Metadata = { title: 'Lookbook', description: 'Eight complete outfits to shop, and one lady clutching her pearls over all of them.' }
export default function Page() { return <div className={script.variable}><LookbookPage /></div> }
