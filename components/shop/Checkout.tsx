'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { estimate, inr, SHIPPING, totals, useStore, validPin, type ShippingId } from '@/lib/store'
import { Ornament } from '@/components/ui/Ornament'
import { BagLine, CouponField, Summary } from './BagDrawer'

const STEPS = ['Your details', 'Delivery address', 'Shipping', 'Review', 'Payment']
const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal']
const blank = { name: '', email: '', phone: '', line1: '', line2: '', city: '', state: '', pin: '' }
type Form = typeof blank
const sample: Form = { name: 'Rosie Sample', email: 'rosie@example.com', phone: '9000000000', line1: '14 Ribbon Lane', line2: '', city: 'Bengaluru', state: 'Karnataka', pin: '560001' }
const checks: [keyof Form, number, (v: string) => boolean, string][] = [
  ['name', 0, (v) => v.trim().length > 1, 'Enter your name.'],
  ['email', 0, (v) => /^\S+@\S+\.\S{2,}$/.test(v), 'Enter a full email address, like you@example.com.'],
  ['phone', 0, (v) => /^[6-9]\d{9}$/.test(v), 'Enter a 10-digit Indian mobile number.'],
  ['line1', 1, (v) => v.trim().length > 3, 'Enter your house number and street.'],
  ['city', 1, (v) => v.trim().length > 1, 'Enter your city.'],
  ['state', 1, (v) => !!v, 'Choose your state.'],
  ['pin', 1, validPin, 'Enter a 6-digit PIN code, like 560001.'],
]
const PAY = [['upi', 'Pretend UPI'], ['card', 'Pretend card'], ['cod', 'Pretend cash on delivery']] as const

export function Checkout() {
  const { lines, coupon, hydrated, placeOrder } = useStore()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [f, setF] = useState<Form>(blank)
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({})
  const [method, setMethod] = useState<ShippingId>('standard')
  const [pay, setPay] = useState('upi')
  const [busy, setBusy] = useState(false)
  const placed = useRef(false)
  const head = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  useEffect(() => { if (moved.current) head.current?.focus() }, [step])
  const t = totals(lines, coupon, method)

  const go = (n: number) => { moved.current = true; setStep(n) }
  const next = (e: React.FormEvent) => {
    e.preventDefault()
    const bad = checks.filter(([k, s, ok]) => s === step && !ok(f[k]))
    setErr(Object.fromEntries(bad.map(([k, , , m]) => [k, m])))
    if (bad.length) { document.getElementById(`c-${bad[0][0]}`)?.focus(); return }
    if (step < 4) return go(step + 1)
    if (busy) return
    setBusy(true)
    setTimeout(() => {
      placed.current = true
      const est = estimate(f.pin, method)!
      placeOrder({ id: 'RR-' + Math.floor(100000 + Math.random() * 900000), lines, total: t.total, subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, method: SHIPPING[method].label, eta: `${est.from} to ${est.to}`, name: f.name.trim().split(' ')[0], city: f.city.trim() })
      router.push('/checkout/confirmation')
    }, 1600)
  }
  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, wide = true) => (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={`c-${k}`} className="mb-1 block">{label}</label>
      <input id={`c-${k}`} className="field" value={f[k]} aria-invalid={!!err[k]} aria-describedby={`e-${k}`} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setErr({ ...err, [k]: undefined }) }} {...props} />
      <p id={`e-${k}`} className="text-sm text-cherry">{err[k]}</p>
    </div>
  )

  if (!hydrated) return <div className="min-h-[70svh]" />
  if (!lines.length && !placed.current) return (
    <div className="wrap min-h-[70svh] pt-16"><h1 className="text-6xl text-cherry">Nothing to check out yet.</h1><p className="mt-4 text-lg">Add a piece to your bag and come back.</p><Link href="/shop" className="btn mt-7">Shop the collection</Link></div>
  )
  const radio = 'flex min-h-16 cursor-pointer items-center gap-4 border border-blush bg-[#fffdfa] px-5 py-3 has-checked:border-cherry has-checked:bg-powder/50 has-focus-visible:outline-2 has-focus-visible:outline-cherry'
  const est = estimate(f.pin, method)

  return (
    <div className="relative isolate overflow-x-clip">
    <Ornament kind="spray" sway className="-bottom-32 -right-[5vw] w-[clamp(10rem,17vw,17rem)] -scale-x-100 max-lg:hidden" />
    <div className="wrap pb-24 pt-10">
      <h1 className="text-[clamp(2.8rem,6vw,5rem)] text-cherry">Checkout</h1>
      <p className="mt-3 inline-block bg-butter px-4 py-2">This is a demo. Please don’t enter real details. No payment is taken and nothing is shipped.</p>
      <ol className="mt-8 flex flex-wrap gap-x-6 gap-y-1" aria-label="Checkout steps">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined}>
            <button type="button" disabled={i >= step || busy} onClick={() => go(i)} className={`min-h-11 border-b-2 ${i === step ? 'border-cherry font-medium text-cherry' : i < step ? 'border-rose' : 'border-transparent opacity-75'}`}>{i + 1}. {s}</button>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <form noValidate onSubmit={next}>
          <h2 ref={head} tabIndex={-1} className="mb-6 text-4xl outline-none">{STEPS[step]}</h2>
          {step === 0 && (<>
            <button type="button" className="link mb-5 min-h-11 text-cherry" onClick={() => { setF(sample); setErr({}) }}>Fill in sample details for me</button>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              {field('name', 'Full name', { autoComplete: 'off' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'off' }, false)}
              {field('phone', 'Mobile number', { type: 'tel', inputMode: 'numeric', maxLength: 10, autoComplete: 'off' }, false)}
            </div></>)}
          {step === 1 && (
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              {field('line1', 'House number and street', { autoComplete: 'off' })}
              {field('line2', 'Landmark (optional)', { autoComplete: 'off' })}
              {field('city', 'City', { autoComplete: 'off' }, false)}
              {field('pin', 'PIN code', { inputMode: 'numeric', maxLength: 6, autoComplete: 'off' }, false)}
              <div className="sm:col-span-2">
                <label htmlFor="c-state" className="mb-1 block">State</label>
                <select id="c-state" className="field" value={f.state} aria-invalid={!!err.state} onChange={(e) => { setF({ ...f, state: e.target.value }); setErr({ ...err, state: undefined }) }}><option value="">Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
                <p className="text-sm text-cherry">{err.state}</p>
              </div>
            </div>)}
          {step === 2 && (
            <fieldset className="grid gap-3"><legend className="sr-only">Shipping method</legend>
              {(Object.keys(SHIPPING) as ShippingId[]).map((id) => {
                const e = estimate(f.pin, id), cost = totals(lines, coupon, id).shipping
                return <label key={id} className={radio}><input type="radio" name="ship" className="accent-cherry" checked={method === id} onChange={() => setMethod(id)} /><span className="grow"><b className="font-medium">{SHIPPING[id].label}</b><br />{e && `${e.from} to ${e.to}`}</span><span>{cost ? inr(cost) : 'Free'}</span></label>
              })}
              <p className="text-sm">Dates are simulated from your PIN code.</p>
            </fieldset>)}
          {step === 3 && (
            <div>
              <ul>{lines.map((l) => <BagLine key={l.key} l={l} plain />)}</ul>
              <dl className="mt-4 grid gap-4 bg-ivory p-5 sm:grid-cols-2">
                <div><dt className="font-medium">Deliver to</dt><dd>{f.name}<br />{f.line1}{f.line2 && `, ${f.line2}`}<br />{f.city}, {f.state} {f.pin}</dd></div>
                <div><dt className="font-medium">{SHIPPING[method].label} shipping</dt><dd>{est && `${est.from} to ${est.to}`}<br />{f.email}<br />{f.phone}</dd></div>
              </dl>
            </div>)}
          {step === 4 && (
            <fieldset className="grid gap-3" disabled={busy}><legend className="mb-3">Choose how you’d like to pretend to pay. We never ask for card or UPI details.</legend>
              {PAY.map(([id, l]) => <label key={id} className={radio}><input type="radio" name="pay" className="accent-cherry" checked={pay === id} onChange={() => setPay(id)} />{l}</label>)}
            </fieldset>)}
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button className="btn min-w-56" disabled={busy} aria-live="polite">{busy ? 'Tying the ribbon…' : step === 4 ? `Place demo order, ${inr(t.total)}` : step === 3 ? 'Continue to payment' : 'Continue'}</button>
            {step > 0 && !busy && <button type="button" className="link min-h-11" onClick={() => go(step - 1)}>Back</button>}
          </div>
        </form>
        <aside className="self-start bg-ivory p-6 lg:sticky lg:top-24" aria-label="Order summary">
          <h2 className="text-3xl text-cherry">In your bag</h2>
          {step !== 3 && <ul className="mt-2">{lines.map((l) => <BagLine key={l.key} l={l} plain />)}</ul>}
          <div className="mt-4"><CouponField /></div>
          <Summary method={method} />
        </aside>
      </div>
    </div>
    </div>
  )
}
