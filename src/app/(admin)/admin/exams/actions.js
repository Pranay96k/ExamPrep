'use server'

import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'

function problem(result) {
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) return 'Administrator access and MFA are required.'
  if (result.status === 409) return 'The exam already exists or was updated. Reload the page and try again.'
  if (result.status === 422) return 'Check the draft fields and topic references. For a new pathway or reviewed material, add the official source, family, stage, cycle, source date and reuse basis, then confirm the review before publishing.'
  return 'The exam could not be saved. Try again.'
}

function readEntries(form, field, keys) {
  return form.getAll(field).map(id =>
    Object.fromEntries(keys.map(key => [key, String(form.get(`${field}_${id}_${key}`) ?? '').trim()]))
  )
}

function validationFields(issues, form) {
  const messages = {
    missing: 'This field is required.',
    string_too_short: 'Enter a value.',
    string_too_long: 'Shorten this value.',
    url_parsing: 'Enter a valid HTTPS URL.',
    string_pattern_mismatch: 'Check the required format.',
    date_from_datetime_parsing: 'Enter a valid date.',
    too_long: 'Remove extra entries.',
  }
  return (issues ?? []).map(({ path, type }) => {
    const [, group, field, index, key] = path
    const arrayFields = { topics: 'topic', study_sources: 'source', stage_exercises: 'exercise' }
    const prefix = arrayFields[field]
    let input = field
    if (prefix === 'topic' && key) input = `topic_${key}:${index}`
    if (prefix && prefix !== 'topic' && key) input = `${prefix}_${form.getAll(prefix)[index]}_${key}`
    if (!field && group === 'slug') input = 'slug'
    const label = [field, Number.isInteger(index) ? index + 1 : null, key]
      .filter(Boolean).join(' ').replaceAll('_', ' ')
    return {
      input,
      label: label || 'Exam draft',
      message: messages[type] || 'Check this value and its relationship to the syllabus topics.',
    }
  })
}

export async function saveExam(_previous, form) {
  const slug = String(form.get('slug') ?? '')
  const revision = form.get('revision')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return { message: 'Use a lowercase exam ID with letters, numbers, and hyphens.' }
  }
  const topicFields = ['description', 'title_en', 'title_mr', 'description_en', 'description_mr']
  const topicValues = topicFields.map(field => form.getAll(`topic_${field}`))
  const studySources = readEntries(form, 'source', ['topic', 'title', 'url', 'source_date', 'language', 'locator', 'reuse_basis', 'excerpt'])
  const exercises = readEntries(form, 'exercise', ['kind', 'language', 'title', 'prompt', 'checklist'])
  const draft = {
    name: form.get('name'),
    family: form.get('family'),
    stage: form.get('stage'),
    description: form.get('description'),
    source_title: form.get('source_title'),
    source_url: form.get('source_url'),
    effective_cycle: form.get('effective_cycle') ?? '',
    source_date: form.get('source_date') || null,
    reuse_basis: form.get('reuse_basis') ?? '',
    topics: form.getAll('topic_title').map((title, index) => ({
      title,
      ...Object.fromEntries(topicFields.map((field, column) => [field, topicValues[column][index] ?? ''])),
    })),
    study_sources: studySources,
    stage_exercises: exercises.map(exercise => ({
      ...exercise,
      checklist: exercise.checklist.split(/\r?\n/).map(item => item.trim()).filter(Boolean),
    })),
  }
  const result = await accountRequest(revision ? `/api/v1/admin/exams/${slug}` : '/api/v1/admin/exams', {
    method: revision ? 'PUT' : 'POST',
    body: JSON.stringify(revision ? { revision: Number(revision), draft } : { slug, draft }),
    validationDetails: true,
  })
  if (result.status !== (revision ? 200 : 201)) {
    return { message: problem(result), fields: validationFields(result.validation, form) }
  }
  redirect(`/admin/exams?edited=${slug}`)
}

export async function publishExam(_previous, form) {
  const slug = String(form.get('slug') ?? '')
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return { message: 'Invalid exam ID.' }
  const result = await accountRequest(`/api/v1/admin/exams/${slug}/publish`, {
    method: 'POST',
    body: JSON.stringify({ revision: Number(form.get('revision')), review_confirmed: form.has('review_confirmed') }),
  })
  if (result.status !== 200) return { message: problem(result) }
  redirect(`/admin/exams?published=${slug}`)
}
