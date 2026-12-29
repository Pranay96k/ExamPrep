'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../lib/api/account'

export async function adjustPlan(_previous, form) {
  const reset = form.get('intent') === 'reset'
  const minutes = String(form.get('daily_minutes') ?? '').trim()
  const result = await accountRequest('/api/v1/study-plans/today', {
    method: 'PUT',
    body: JSON.stringify({
      study_day: form.get('study_day'),
      daily_minutes: reset || !minutes ? null : Number(minutes),
      focus_topic: reset ? null : form.get('focus_topic') || null,
    }),
  })
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 409) return { error: 'The study day changed or your exam profile needs attention. Reload Today and try again.' }
  if (result.status === 422) return { error: 'Choose a syllabus topic and enter a study time between 15 and 480 minutes.' }
  if (result.status !== 200) return { error: 'Could not save the study plan. Try again.' }
  revalidatePath('/student')
  redirect('/student?plan=saved#study-plan')
}
