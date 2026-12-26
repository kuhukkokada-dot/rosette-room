import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Catalogue } from '@/components/shop/Catalogue'
export const metadata: Metadata = { title: 'Shop all' }
export default function Shop() { return <Suspense fallback={<div className="min-h-svh" />}><Catalogue /></Suspense> }
