import { redirect } from 'next/navigation'
import { authClient } from '../../../../lib/auth/supabase'
import { signOut } from '../../../(auth)/sign-in/actions'
import { MfaForm } from './form'

export default async function MfaPage() {
  const supabase = await authClient()
  if (!supabase) return <main><h1>Sign-in is unavailable</h1></main>
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/sign-in')
  if (data.claims.app_metadata?.app_role !== 'admin') redirect('/account')
  if (data.claims.aal === 'aal2') redirect('/admin')
  return <main><h1>Administrator verification</h1><MfaForm /><form action={signOut}><button>Sign out</button></form></main>
}
