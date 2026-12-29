'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'

export async function askMentor(_previous, form) {
  const question = String(form.get('question') ?? '').trim()
  if (question.length < 3 || question.length > 1000) return { error: 'Enter a question between 3 and 1,000 characters.' }
  const result = await accountRequest('/api/v1/mentor/messages', {
    method: 'POST',
    body: JSON.stringify({ question, language: form.get('language'), topic: form.get('topic') }),
  })
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) redirect('/onboarding')
  if (result.status !== 200) return { error: result.status === 429 ? 'The mentor is busy. Try again shortly.' : 'The mentor is temporarily unavailable. Please try again.' }
  return { response: result.data }
}
