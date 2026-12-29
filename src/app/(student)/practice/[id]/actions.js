'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'

export async function submitPractice(_previous, form) {
  const id = String(form.get('id') ?? '')
  const count = Number(form.get('count'))
  if (!/^[a-f0-9-]{36}$/i.test(id) || !Number.isInteger(count) || count < 1 || count > 200) {
    return { error: 'The paper could not be identified. Reload and try again.' }
  }
  const answers = Array.from({ length: count }, (_, index) => form.get(`answer_${index}`) || null)
  const result = await accountRequest(`/api/v1/practice/papers/${id}/submit`, {
    method: 'POST', body: JSON.stringify({ answers }),
  })
  if (result.status === 401) redirect('/sign-in')
  if (result.status !== 200) return { error: 'Unable to score this submission. Try again.' }
  redirect(`/practice/${id}?submitted=1`)
}
