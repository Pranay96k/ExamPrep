'use client'

import { useActionState } from 'react'
import { startMfa, finishMfa } from './actions'

export function MfaForm() {
  const [setup, begin, starting] = useActionState(startMfa, {})
  const [verified, verify, verifying] = useActionState(finishMfa, {})
  return setup.factorId ? (
    <form action={verify}>
      {setup.secret && <p>Add this setup key in your authenticator app. Keep it private. <code>{setup.secret}</code></p>}
      <input name="factorId" type="hidden" value={setup.factorId} />
      <label>Authenticator code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
      <button disabled={verifying}>{verifying ? 'Verifying…' : 'Verify authenticator'}</button>
      <p role="status">{verified.message}</p>
    </form>
  ) : (
    <form action={begin}><button disabled={starting}>{starting ? 'Preparing authenticator…' : 'Continue with authenticator'}</button><p role="status">{setup.message}</p></form>
  )
}
