import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createAuthClient(cookieAdapter) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  return createServerClient(url, key, {
    cookies: cookieAdapter,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    },
  })
}

export async function authClient(writable = false) {
  const store = await cookies()
  return createAuthClient({
    getAll: () => store.getAll(),
    setAll: (values) => {
      if (writable) {
        for (const { name, value, options } of values) store.set(name, value, options)
      }
    },
  })
}
