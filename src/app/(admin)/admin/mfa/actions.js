'use server'

import { redirect } from 'next/navigation'
import { authClient } from '../../../../lib/auth/supabase'

async function adminAuth() {
  const supabase = await authClient(true)
  if (!supabase) return null
  const { data } = await supabase.auth.getClaims()
  return data?.claims?.app_metadata?.app_role === 'admin' ? supabase : null
}

export async function startMfa(_previous, _form) {
  const supabase = await adminAuth()
  if (!supabase) redirect('/account')
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors()
  if (listError) return { message: 'Unable to read authenticator setup.' }
  const enrolled = factors.totp.find(factor => factor.status === 'verified')
  if (enrolled) return { factorId: enrolled.id }

  // Remove abandoned TOTP enrollments before creating a fresh one.
  for (const factor of factors.all) {
    if (factor.factor_type === 'totp' && factor.status === 'unverified') {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: factor.id })
      if (error) return { message: 'Unable to reset the previous setup.' }
    }
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'ExamPrep' })
  if (error) return { message: 'Unable to start authenticator setup.' }
  return { factorId: data.id, secret: data.totp.secret }
}

export async function finishMfa(_previous, form) {
  const supabase = await adminAuth()
  if (!supabase) redirect('/account')
  const code = String(form.get('code') ?? '').trim()
  const factorId = String(form.get('factorId') ?? '')
  if (!/^\d{6}$/.test(code) || !/^[0-9a-f-]{36}$/i.test(factorId)) {
    return { message: 'Enter a valid authenticator code.' }
  }
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
  if (error) return { message: 'That authenticator code could not be verified.' }
  redirect('/admin')
}
