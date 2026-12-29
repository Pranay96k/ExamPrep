'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'

export async function previewImport(_previous, form) {
  const file = form.get('paper')
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith('.csv') || !file.size || file.size > 128 * 1024) {
    return { error: 'Choose a CSV file up to 128 KiB.' }
  }
  if (form.get('rights') !== 'on') return { error: 'Confirm that you have permission to use the material.' }

  let csvText
  try {
    csvText = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
  } catch {
    return { error: 'Save the file as UTF-8 CSV and try again.' }
  }
  const result = await accountRequest('/api/v1/admin/imports/preflight', {
    method: 'POST',
    body: JSON.stringify({ csv_text: csvText, rights_confirmed: true }),
  })
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) redirect('/admin')
  if (result.status === 413 || result.status === 422) return { error: 'Check the file size, format, and permission confirmation.' }
  if (result.status !== 200) return { error: 'The import check is unavailable. Try again.' }
  return { report: result.data }
}
