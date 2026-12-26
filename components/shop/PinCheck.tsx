'use client'
import { useId, useState } from 'react'
import { estimate } from '@/lib/store'
export function PinCheck() {
  const id = useId()
  const [pin, setPin] = useState('')
  const [res, setRes] = useState<ReturnType<typeof estimate> | 'bad' | undefined>()
  return (
    <form className="max-w-md" noValidate onSubmit={(e) => { e.preventDefault(); setRes(estimate(pin) ?? 'bad') }}>
      <label htmlFor={id} className="font-medium">When could it arrive?</label>
      <div className="mt-2 flex">
        <input id={id} className="field min-w-0 border-r-0" inputMode="numeric" maxLength={6} placeholder="6-digit PIN code" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setRes(undefined) }} aria-invalid={res === 'bad'} />
        <button className="btn btn-soft shrink-0">Check</button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-[0.95rem]">{res === 'bad' ? 'Enter a 6-digit Indian PIN code, like 560001.' : res ? <>Delivery to {res.zone}: <b>{res.from} to {res.to}</b>.</> : null}</p>
      <p className="text-sm opacity-85">Demo estimate only. Nothing will actually be shipped.</p>
    </form>
  )
}
