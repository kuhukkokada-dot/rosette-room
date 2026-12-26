import type { Metadata } from 'next'
import { Confirmation } from '@/components/shop/Confirmation'
export const metadata: Metadata = { title: 'Order confirmed' }
export default function Page() { return <Confirmation /> }
