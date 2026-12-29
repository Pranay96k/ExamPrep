import { NextResponse } from 'next/server'
import { authClient } from '../../../lib/auth/supabase'

export async function GET(request) {
  const code = request.nextUrl.searchParams.get('code')
  const supabase = await authClient(true)

  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL('/account', request.url))
  }

  return NextResponse.redirect(new URL('/sign-in?link=failed', request.url))
}
