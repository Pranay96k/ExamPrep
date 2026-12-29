'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'

function problem(result) {
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) return 'Administrator access and MFA are required.'
  if (result.status === 409) return 'The exam already exists or was updated. Reload the page and try again.'
  if (result.status === 422) return 'Check the exam fields and add at least one topic before publishing.'
  return 'The exam could not be saved. Try again.'
}

export async function saveExam(_previous, form) {
  const slug = String(form.get('slug') ?? '')
  const revision = form.get('revision')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return { message: 'Use a lowercase exam ID with letters, numbers, and hyphens.' }
  }
  const descriptions = form.getAll('topic_description')
  const draft = {
    name: form.get('name'),
    family: form.get('family'),
    stage: form.get('stage'),
    description: form.get('description'),
    source_title: form.get('source_title'),
    source_url: form.get('source_url'),
    topics: form.getAll('topic_title').map((title, index) => ({ title, description: descriptions[index] ?? '' })),
  }
  const result = await accountRequest(revision ? `/api/v1/admin/exams/${slug}` : '/api/v1/admin/exams', {
    method: revision ? 'PUT' : 'POST',
    body: JSON.stringify(revision ? { revision: Number(revision), draft } : { slug, draft }),
  })
  if (result.status !== (revision ? 200 : 201)) return { message: problem(result) }
  redirect(`/admin/exams?edited=${slug}`)
}

export async function publishExam(_previous, form) {
  const slug = String(form.get('slug') ?? '')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return { message: 'Invalid exam ID.' }
  const result = await accountRequest(`/api/v1/admin/exams/${slug}/publish`, {
    method: 'POST',
    body: JSON.stringify({ revision: Number(form.get('revision')) }),
  })
  if (result.status !== 200) return { message: problem(result) }
  redirect(`/admin/exams?published=${slug}`)
}
