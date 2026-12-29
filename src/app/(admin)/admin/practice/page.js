import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'
import { ImportPaperForm } from './forms'

export default async function PracticeAdminPage() {
  const [papers, exams] = await Promise.all([
    accountRequest('/api/v1/admin/practice/papers'),
    accountRequest('/api/v1/admin/exams'),
  ])
  if (papers.status === 401) redirect('/sign-in')
  if (papers.status === 403) redirect('/admin')
  if (papers.status !== 200 || exams.status !== 200) return <main><h1>Paper management unavailable</h1><Link href="/admin">Back to admin</Link></main>

  return <main className="study-shell">
    <Link className="study-back" href="/admin">← Administration</Link>
    <header className="study-hero"><p className="study-kicker">Content administration</p><h1>Practice papers</h1><p>Import an authorized paper, verify its key, and publish it for students.</p></header>
    <div className="exam-admin-layout">
      <section className="exam-editor-panel">
        <h2>Imported papers</h2>
        {papers.data.length ? <ul className="workspace-topics">{papers.data.map(paper => <li key={paper.id}>
          <Link href={`/admin/practice/${paper.id}`}>{paper.title} <span className="study-badge">{paper.published_at ? 'Published' : 'Draft'}</span></Link>
        </li>)}</ul> : <p className="intro">No papers imported yet.</p>}
      </section>
      <section className="exam-editor-panel">
        <h2>Import a paper</h2>
        <p className="intro">Use the <Link href="/admin/imports">CSV checker</Link> for the required column format.</p>
        <ImportPaperForm exams={exams.data.filter(exam => exam.published_version)} />
      </section>
    </div>
  </main>
}
