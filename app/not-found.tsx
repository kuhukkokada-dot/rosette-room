import Link from 'next/link'
import { Ornament } from '@/components/ui/Ornament'
export default function NotFound() {
  return <div className="wrap grid min-h-[70svh] place-content-center justify-items-center text-center"><Ornament kind="doves" className="!static w-72" /><h1 className="mt-5 text-[clamp(3rem,8vw,6rem)] text-cherry">An empty hanger.</h1><p className="mt-3 prose-old">This page has been moved or never existed.</p><Link href="/shop" className="btn mt-7">Back to the shop</Link></div>
}
