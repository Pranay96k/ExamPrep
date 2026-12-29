import { redirect } from 'next/navigation'
import { authClient } from '../../lib/auth/supabase'

export default async function AccountPage() {
  const supabase = await authClient()
  if (!supabase) redirect('/sign-in')
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/sign-in')
  redirect(data.claims.app_metadata?.app_role === 'admin' ? '/admin' : '/student')
}
