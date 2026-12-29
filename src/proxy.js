import { NextResponse } from 'next/server'
import { createAuthClient } from './lib/auth/supabase'

export async function proxy(request) {
  let response = NextResponse.next({ request })
  const supabase = createAuthClient({
    getAll: () => request.cookies.getAll(),
    setAll: (values) => {
      for (const { name, value } of values) request.cookies.set(name, value)
      response = NextResponse.next({ request })
      for (const { name, value, options } of values) response.cookies.set(name, value, options)
    },
  })
  if (supabase) await supabase.auth.getClaims()
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = { matcher: ['/sign-in', '/account', '/onboarding', '/exams/:path*', '/student', '/mentor', '/practice/:path*', '/admin/:path*'] }
