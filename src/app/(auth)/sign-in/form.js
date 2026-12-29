'use client'

import { useActionState } from 'react'
import { sendCode, verifyCode } from './actions'

export function SignInForm() {
  const [sent, send, sending] = useActionState(sendCode, {})
  const [verified, verify, verifying] = useActionState(verifyCode, {})
  return sent.email ? (
    <>
      <div className="notice" role="status"><strong>Check your inbox</strong><p>We sent a sign-in email to {sent.email}. Open its link in this browser.</p></div>
      <form action={verify} onReset={event => event.preventDefault()} aria-busy={verifying}>
        <input type="hidden" name="email" value={sent.email} />
        <label>Email code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} aria-describedby="code-help" required /><span className="field-help" id="code-help">If your email includes a six-digit code, enter it here.</span></label>
        <button disabled={verifying}>{verifying ? 'Verifying…' : 'Verify code'}</button>
        <p role="status">{verified.message}</p>
      </form>
      <a href="/sign-in">Use a different email or request another code</a>
    </>
  ) : (
    <form action={send} onReset={event => event.preventDefault()} aria-busy={sending}>
      <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} aria-describedby="email-help" required /><span className="field-help" id="email-help">Use the address linked to your student or admin account.</span></label>
      <button disabled={sending}>{sending ? 'Sending email…' : 'Send sign-in email'}</button>
      <p role="status">{sent.message}</p>
    </form>
  )
}
