'use client'

import { useActionState } from 'react'
import { signInWithDevelopmentPassword } from './actions'

export function DevelopmentSignInForm() {
  const [state, submit, pending] = useActionState(signInWithDevelopmentPassword, {})

  return (
    <details className="development-sign-in">
      <summary>Development sign-in</summary>
      <form action={submit}>
        <label>Username<input name="username" autoComplete="username" maxLength={128} required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={1024} required /></label>
        <p className="field-help">Local development accounts only.</p>
        <button disabled={pending}>{pending ? 'Signing in…' : 'Sign in with password'}</button>
        <p role="status">{state.message}</p>
      </form>
    </details>
  )
}
