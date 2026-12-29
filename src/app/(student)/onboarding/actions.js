'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'

export async function saveProfile(_previous, form) {
  const result = await accountRequest('/api/v1/students/me', {
    method: 'PUT',
    body: JSON.stringify({
      exam: form.get('exam'),
      language: form.get('language'),
      target_date: form.get('target_date'),
      daily_minutes: Number(form.get('daily_minutes')),
    }),
  })
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) return { message: 'This account does not have student access.' }
  if (result.status === 422) return { message: 'Check your exam, language, date and daily study time.' }
  if (result.status !== 200) return { message: 'Your profile could not be saved. Try again.' }
  redirect('/student')
}
