import Link from 'next/link'
import { redirect } from 'next/navigation'
import { accountRequest } from '../../../../lib/api/account'
import { ImportForm } from './form'

const header = 'question,option_a,option_b,option_c,option_d,answer'

export default async function ImportPage() {
  const result = await accountRequest('/api/v1/admin/me')
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 403) redirect('/admin')
  if (result.status !== 200) return <main><h1>Import check unavailable</h1><Link href="/admin">Back to admin</Link></main>
  return <main className="study-shell">
    <Link className="study-back" href="/admin">← Administration</Link>
    <header className="study-hero">
      <p className="study-kicker">Content administration</p>
      <h1>Check a question file</h1>
      <p>Validate previous-year questions before review. The check reports row issues. Files are processed in memory.</p>
    </header>
    <section className="study-section exam-editor-panel">
      <h2>CSV format</h2>
      <p className="intro">Use UTF-8 and include up to 200 questions in a file of 128 KiB or less. Enter A, B, C, or D in the answer column.</p>
      <p><code>{header}</code></p>
      <ImportForm />
    </section>
  </main>
}
