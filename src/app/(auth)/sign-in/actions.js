'use server'

import { redirect } from 'next/navigation'
import { authClient } from '../../../lib/auth/supabase'
import { developmentAccount } from '../../../lib/auth/development'

export async function sendCode(_previous, form) {
  const email = String(form.get('email') ?? '').trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { message: 'Enter a valid email address.' }
  }
  const supabase = await authClient(true)
  if (!supabase) return { message: 'Sign-in is temporarily unavailable.' }
  const callbackUrl = process.env.AUTH_CALLBACK_URL
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: callbackUrl ? { emailRedirectTo: callbackUrl } : undefined,
  })
  return error ? { message: 'Unable to send a code. Try again shortly.' } : { email }
}

export async function verifyCode(_previous, form) {
  const email = String(form.get('email') ?? '').trim()
  const token = String(form.get('code') ?? '').trim()
  const supabase = await authClient(true)
  if (!supabase) return { message: 'Sign-in is temporarily unavailable.' }
  if (!/^\d{6}$/.test(token) || email.length > 254) return { message: 'Enter the six-digit code.' }
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
  if (error) return { message: 'That code could not be verified. Check it or request a new code.' }
  redirect('/account')
}

export async function signInWithDevelopmentPassword(_previous, form) {
  const account = developmentAccount()
  if (!account) return { message: 'Development sign-in is unavailable.' }

  const username = String(form.get('username') ?? '').trim()
  const password = String(form.get('password') ?? '')
  const invalid = { message: 'Invalid username or password.' }
  if (username !== account.username || !password || password.length > 1024) return invalid

  const supabase = await authClient(true)
  if (!supabase) return { message: 'Sign-in is temporarily unavailable.' }

  const { error } = await supabase.auth.signInWithPassword({ email: account.email, password })
  if (error) return invalid
  redirect('/account')
}

export async function signOut() {
  const supabase = await authClient(true)
  if (supabase) {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) redirect('/sign-in?signout=failed')
  }
  redirect('/sign-in')
}
