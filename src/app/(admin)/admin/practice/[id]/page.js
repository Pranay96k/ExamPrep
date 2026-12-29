import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { accountRequest } from '../../../../../lib/api/account'
import { PublishPaperForm } from '../forms'

export default async function ReviewPaperPage({ params }) {
  const { id } = await params
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound()
  const result = await accountRequest(`/api/v1/admin/practice/papers/${id}`)
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) redirect('/admin')
  if (result.status === 404 || result.status === 422) notFound()
  if (result.status !== 200) return <main><h1>Paper review unavailable</h1><Link href="/admin/practice">Back to papers</Link></main>
  const paper = result.data
  return <main className="study-shell">
    <Link className="study-back" href="/admin/practice">← Practice papers</Link>
    <header className="study-hero"><p className="study-kicker">{paper.published_at ? 'Published paper' : 'Review draft'}</p><h1>{paper.title}</h1></header>
    <section className="study-section exam-editor-panel">
      <h2>Source and permissions</h2>
      <dl className="workspace-preferences">
        <div><dt>Syllabus topic</dt><dd>{paper.topic ?? 'Mixed topics / full paper'}</dd></div>
        <div><dt>Paper source</dt><dd>{paper.source_reference}</dd></div>
        <div><dt>Final answer key</dt><dd>{paper.key_reference}</dd></div>
        <div><dt>Reuse permission</dt><dd>{paper.reuse_basis}</dd></div>
      </dl>
    </section>
    <section className="study-section">
      <h2>Questions and imported answers</h2>
      <ol className="practice-questions">{paper.questions.map((question, index) => <li key={index} className="exam-editor-panel">
        <h3>{question.prompt}</h3>
        <ol type="A">{question.options.map(option => <li key={option}>{option}</li>)}</ol>
        <p><strong>Imported key:</strong> {question.answer}</p>
      </li>)}</ol>
    </section>
    {!paper.published_at && <section className="exam-editor-panel exam-publish-panel"><h2>Publish paper</h2><PublishPaperForm paperId={id} /></section>}
  </main>
}
