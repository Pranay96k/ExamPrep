'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'

function errorFor(status) {
  if (status === 401) redirect('/sign-in')
  if (status === 403) redirect('/admin')
  if (status === 409) return 'This exam already has a paper with the same questions.'
  if (status === 413 || status === 422) return 'Check the paper details and validate the CSV before importing.'
  return 'The request could not be completed. Try again.'
}

export async function importPaper(_previous, form) {
  const file = form.get('paper')
  const pasted = String(form.get('csv_text') ?? '').trim()
  const hasFile = file instanceof File && file.size > 0
  if (hasFile && pasted) return { error: 'Choose a file or paste CSV text.' }
  if (hasFile && (!file.name.toLowerCase().endsWith('.csv') || file.size > 128 * 1024)) {
    return { error: 'Choose a UTF-8 CSV file up to 128 KiB.' }
  }
  if (form.get('rights') !== 'on') return { error: 'Confirm permission to use both documents.' }
  let csv
  try {
    csv = hasFile ? new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()) : pasted
  } catch {
    return { error: 'Save the question file as UTF-8 CSV.' }
  }
  if (!csv || Buffer.byteLength(csv, 'utf8') > 128 * 1024) return { error: 'Provide CSV content up to 128 KiB.' }
  const inputs = ['exam', 'title', 'source_reference', 'key_reference', 'reuse_basis']
  const data = Object.fromEntries(inputs.map(name => [name, String(form.get(name) ?? '').trim()]))
  const year = form.get('paper_year')
  const result = await accountRequest('/api/v1/admin/practice/papers', {
    method: 'POST',
    body: JSON.stringify({ ...data, topic: form.get('topic') || null, paper_year: year ? Number(year) : null, csv_text: csv, rights_confirmed: true }),
  })
  if (result.status !== 201) return { error: errorFor(result.status) }
  redirect(`/admin/practice/${result.data.id}`)
}

export async function publishPaper(_previous, form) {
  const id = String(form.get('id') ?? '')
  if (!/^[a-f0-9-]{36}$/i.test(id) || form.get('verified') !== 'on') {
    return { error: 'Confirm that each answer was checked against the verified key.' }
  }
  const result = await accountRequest(`/api/v1/admin/practice/papers/${id}/publish`, {
    method: 'POST',
    body: JSON.stringify({ key_verified: true }),
  })
  if (result.status === 409) return { error: 'The syllabus topic changed. Check the current syllabus before publishing.' }
  if (result.status !== 200) return { error: errorFor(result.status) }
  redirect(`/admin/practice/${id}?published=1`)
}
