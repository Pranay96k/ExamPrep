'use client'

import { useActionState, useState } from 'react'
import { importPaper, publishPaper } from './actions'

export function ImportPaperForm({ exams }) {
  const [state, submit, pending] = useActionState(importPaper, {})
  const [examSlug, setExamSlug] = useState(exams.length === 1 ? exams[0].slug : '')
  const topics = exams.find(exam => exam.slug === examSlug)?.published.topics ?? []
  return <form action={submit} onReset={event => event.preventDefault()} aria-busy={pending}>
    <p className="field-help">Importing creates a private draft. Students cannot see it until a reviewer publishes it.</p>
    <label>Exam<select name="exam" required value={examSlug} onChange={event => setExamSlug(event.target.value)}>
      <option value="" disabled>Choose a published exam</option>
      {exams.map(exam => <option key={exam.slug} value={exam.slug}>{exam.published.name}</option>)}
    </select></label>
    <label>Syllabus topic<select name="topic" key={examSlug} defaultValue="">
      <option value="">Mixed topics / full paper</option>
      {topics.map((topic, index) => <option key={index} value={topic.title}>{topic.title}</option>)}
    </select></label>
    <label>Paper title<input name="title" maxLength={160} required /></label>
    <label>Paper year<input name="paper_year" type="number" min="1900" max="2100" /></label>
    <label>Paper source reference<input name="source_reference" maxLength={500} required /></label>
    <label>Final answer-key reference<input name="key_reference" maxLength={500} required /></label>
    <label>Permission or license reference<textarea name="reuse_basis" maxLength={500} rows={2} required /></label>
    <label>Question CSV<input name="paper" type="file" accept=".csv,text/csv" aria-describedby="csv-help" /><span className="field-help" id="csv-help">UTF-8 CSV, up to 200 questions and 128 KiB. Upload a file or paste the CSV below.</span></label>
    <label>Or paste CSV text<textarea name="csv_text" rows={5} maxLength={131072} /></label>
    <label className="rights-check"><input name="rights" type="checkbox" required />I have permission to use the paper and key.</label>
    <button disabled={pending || !exams.length}>{pending ? 'Importing…' : 'Import for review'}</button>
    {state.error && <p className="notice" role="alert">{state.error}</p>}
  </form>
}

export function PublishPaperForm({ paperId }) {
  const [state, submit, pending] = useActionState(publishPaper, {})
  return <form action={submit}>
    <input type="hidden" name="id" value={paperId} />
    <label className="rights-check"><input type="checkbox" name="verified" required />I checked the questions and answers against the recorded sources.</label>
    <button disabled={pending}>{pending ? 'Publishing…' : 'Publish verified paper'}</button>
    {state.error && <p className="notice" role="alert">{state.error}</p>}
  </form>
}
