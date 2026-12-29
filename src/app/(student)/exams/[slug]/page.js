import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { loadStudent } from '../../../../lib/auth/student'
import { accountRequest } from '../../../../lib/api/account'
import { StagePreparation } from './stage-preparation'

export default async function SyllabusPage({ params, searchParams }) {
  const { slug } = await params
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) notFound()
  const result = await accountRequest(`/api/v1/exams/${slug}/syllabus`)
  if (result.status === 401) redirect('/sign-in')
  if (result.status === 404) notFound()
  if (result.status !== 200) {
    return <main className="account-card"><h1>{result.status === 403 ? 'Student access required' : 'Syllabus unavailable'}</h1><Link href="/exams">Back to exams</Link></main>
  }

  const { content, version } = result.data
  const student = await loadStudent()
  const practicingThisExam = student.status === 200 && student.data.profile?.exam === slug
  const { lang } = await searchParams
  const language = lang === 'mr' || lang === 'en' ? lang : student.data?.profile?.language || 'en'
  const { topics } = content
  const exercises = content.stage_exercises ?? []
  const hasTranslations = topics.some(topic => topic.title_mr || topic.title_en || topic.description_mr || topic.description_en)
  const displayTitle = topic => topic[`title_${language}`] || topic.title
  const displayDescription = topic => topic[`description_${language}`] || topic.description
  return <main className="study-shell">
    <header className="study-hero syllabus-hero">
      <div>
        <p className="study-kicker">{[content.family, content.stage, `Syllabus · Version ${version}`].filter(Boolean).join(' · ')}</p>
        <h1>{content.name}</h1>
        {content.effective_cycle && <p>Exam cycle {content.effective_cycle}</p>}
        {content.description && <p className="topic-description">{content.description}</p>}
        {content.source_url && <p className="topic-description">Source: <a href={content.source_url} target="_blank" rel="noopener noreferrer">{content.source_title || 'Official syllabus reference'} ↗</a></p>}
      </div>
      {!practicingThisExam && <Link className="button study-hero-action" href={`/onboarding?exam=${slug}`}>Select exam <span aria-hidden="true">↗</span></Link>}
    </header>
    <div className="account-actions">
      {hasTranslations && <nav className="account-actions" aria-label="Syllabus language">
        <Link className="button button-secondary" href="?lang=en" aria-current={language === 'en' ? 'true' : undefined}>English</Link>
        <Link className="button button-secondary" href="?lang=mr" lang="mr" aria-current={language === 'mr' ? 'true' : undefined}>मराठी</Link>
      </nav>}
      {exercises.length > 0 && <a className="text-link" href="#stage-preparation">Open stage preparation</a>}
    </div>
    <div className={topics.length ? 'syllabus-layout' : 'study-section'}>
      <section aria-labelledby="syllabus-topics">
        <div className="study-section-title">
          <h2 id="syllabus-topics">Syllabus topics</h2>
          {topics.length > 0 && <span className="study-badge">{topics.length} {topics.length === 1 ? 'topic' : 'topics'}</span>}
        </div>
        {topics.length ? <ol className="syllabus-topics">
          {topics.map((topic, index) => <li id={`topic-${index + 1}`} key={index}>
            <span className="syllabus-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h3 lang={topic[`title_${language}`] ? language : undefined}>{displayTitle(topic)}</h3>
              {displayDescription(topic) && <p className="topic-description" lang={topic[`description_${language}`] ? language : undefined}>{displayDescription(topic)}</p>}
              {practicingThisExam && <Link className="text-link topic-practice-link" href={`/practice?topic=${encodeURIComponent(topic.title)}`}>Practice this topic</Link>}
            </div>
          </li>)}
        </ol> : <p className="study-empty">Syllabus topics have yet to be published for this exam.</p>}
      </section>
      {topics.length > 0 && <nav className="syllabus-index" aria-label="On this page">
        <h2>On this page</h2>
        <ol>
          {topics.map((topic, index) => <li key={index}><a href={`#topic-${index + 1}`} lang={topic[`title_${language}`] ? language : undefined}>{displayTitle(topic)}</a></li>)}
        </ol>
      </nav>}
    </div>
    {exercises.length > 0 && <StagePreparation key={`${slug}-${version}-${language}`} exercises={exercises} language={language} />}
  </main>
}
