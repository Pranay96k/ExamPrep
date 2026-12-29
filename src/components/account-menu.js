'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

export function AccountMenu({ email, role, signOutAction }) {
  const [open, setOpen] = useState(false)
  const container = useRef(null)
  const trigger = useRef(null)
  const admin = role === 'admin'
  useEffect(() => {
    if (!open) return
    const dismiss = event => {
      if (!container.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return <div className="account-menu" ref={container} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) { setOpen(false); trigger.current?.focus() }
  }}>
    <button type="button" className="account-menu-trigger" ref={trigger} aria-label="My account" aria-expanded={open} aria-controls="account-details" onClick={() => setOpen(!open)}>
      <span className="account-avatar" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg></span>
      <span className="account-trigger-copy"><strong>My account</strong><span>{admin ? 'Administrator' : 'Student'}</span></span>
      <svg className="account-chevron" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m5 7 5 5 5-5" /></svg>
    </button>
    {open && <section className="account-dropdown" id="account-details" aria-label="Account details">
      <div className="account-identity"><p className="field-help">Signed in as</p><p className="account-email">{email || 'Account email unavailable'}</p><span className="study-badge">{admin ? 'Administrator' : 'Student'}</span></div>
      <Link href={admin ? '/admin/mfa' : '/onboarding'} onClick={() => setOpen(false)}>{admin ? 'Security & MFA' : 'Study preferences'}<span aria-hidden="true">↗</span></Link>
      <form action={signOutAction}><button className="account-sign-out">Sign out</button></form>
    </section>}
  </div>
}
