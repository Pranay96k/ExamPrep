import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'
import { ExamForm, PublishForm } from './form'

export default async function AdminExamsPage({ searchParams }) {
  const result = await accountRequest('/api/v1/admin/exams')
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) redirect('/admin')
  if (result.status !== 200) return <main><h1>Exam management unavailable</h1><Link href="/admin">Back to admin</Link></main>

  const { edited, published, exam: requested, new: newExam } = await searchParams
  const exams = result.data
  const selected = exams.find(exam => exam.slug === (edited ?? published ?? requested)) ?? exams[0]
  const creating = newExam === '1' || !selected
  return <main className="study-shell">
    <header className="study-hero syllabus-hero">
      <div>
      <p className="study-kicker">MPSC exam catalog</p>
        <h1>Manage exam pathways</h1>
        <p>Maintain each MPSC exam and stage separately. Add its official syllabus source, review topics, then publish the verified version for students.</p>
      </div>
      <Link className="button study-hero-action" href="/admin/exams?new=1">+ New exam</Link>
    </header>
    {(edited || published) && <p className="notice" role="status">{published ? 'Exam and syllabus published.' : 'Draft saved.'}</p>}
    <div className="exam-admin-layout">
      <nav className="exam-admin-nav" aria-label="Exam drafts">
        <h2>Exams</h2>
        {exams.length === 0 ? <p className="intro">No exams created yet.</p> : <ul>
          {exams.map(exam => <li key={exam.slug}>
            <Link href={`/admin/exams?exam=${exam.slug}`} aria-current={!creating && selected.slug === exam.slug ? 'page' : undefined}>
              <strong>{exam.draft.name}</strong>
              <span>{[exam.draft.family, exam.draft.stage].filter(Boolean).join(' · ') || (exam.published_version ? `Published v${exam.published_version}` : 'Draft only')}</span>
            </Link>
          </li>)}
        </ul>}
      </nav>
      <div className="exam-admin-content">
        {creating ? <section className="exam-editor-panel">
          <h2>Create an exam</h2>
          <ExamForm key="new-exam" />
        </section> : <>
          <section className="exam-editor-panel" aria-labelledby="edit-draft">
            <h2 id="edit-draft">{selected.draft.name}</h2>
            <p className="intro">Draft · {selected.draft.topics.length} {selected.draft.topics.length === 1 ? 'topic' : 'topics'}</p>
            <ExamForm key={`${selected.slug}-${selected.draft_revision}`} exam={selected} />
          </section>
          <section className="exam-editor-panel exam-publish-panel" aria-labelledby="publish-draft">
            <h2 id="publish-draft">Publish pathway content</h2>
            <p className="intro">{selected.published_version ? `Students currently see version ${selected.published_version}.` : 'This exam is currently hidden from students.'} Publishing uses the last saved draft.</p>
            <PublishForm key={`publish-${selected.slug}-${selected.draft_revision}`} exam={selected} />
          </section>
        </>}
      </div>
    </div>
  </main>
}
