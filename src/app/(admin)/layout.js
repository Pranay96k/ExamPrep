import { redirect } from 'next/navigation'
import { authClient } from '../../lib/auth/supabase'
import { AppShell } from '../../components/app-shell'
import { signOut } from '../(auth)/sign-in/actions'

export default async function AdminLayout({ children }) {
  const supabase = await authClient()
  if (!supabase) redirect('/sign-in')
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/sign-in')
  if (data.claims.app_metadata?.app_role !== 'admin') return children
  return <AppShell role="admin" email={typeof data.claims.email === 'string' ? data.claims.email : null} signOutAction={signOut}>{children}</AppShell>
}
