import Link from 'next/link'

const tools = [
  {
    number: '01',
    title: 'A plan that fits your day',
    copy: 'Set a target date and the time you can study. Your plan starts with that reality, then gives you room to adjust.',
    tag: 'Study plan',
  },
  {
    number: '02',
    title: 'Practice with a purpose',
    copy: 'Work through published MPSC questions, review your answers, and see your score after you submit.',
    tag: 'Daily practice',
  },
  {
    number: '03',
    title: 'Ask, then check the source',
    copy: 'Talk through syllabus questions in English or Marathi. Mentor replies show the approved material they draw from.',
    tag: 'AI mentor',
  },
]

const steps = [
  ['Choose your MPSC exam', 'Select the exam and stage you are preparing for, then use its published syllabus.'],
  ['Make it yours', 'Pick English or Marathi, a target date, and daily study time.'],
  ['Take the next step', 'Open your plan, practise, and return to see your progress.'],
]

export default function Home() {
  return (
    <main className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <p className="landing-kicker"><span aria-hidden="true" /> Made for your MPSC preparation</p>
          <h1 id="landing-title">A little more clarity for <span>the work ahead.</span></h1>
          <p className="landing-lede">Preparing for an exam takes time, patience, and a plan you can actually live with. ExamPrep helps you decide what to study today, practise with care, and keep moving at your own pace.</p>
          <div className="landing-actions">
            <Link className="button landing-primary" href="/sign-in">Sign in or create an account <span aria-hidden="true">↗</span></Link>
            <Link className="landing-text-link" href="/sign-in">Already have an account? Sign in <span aria-hidden="true">→</span></Link>
          </div>
          <p className="landing-note">MPSC exams · English or मराठी · Verified coverage is added exam by exam</p>
        </div>
        <aside className="landing-plan" aria-label="A glimpse of your study space">
          <div className="landing-plan-top"><span className="landing-plan-mark" aria-hidden="true">E</span><span>YOUR STUDY SPACE</span><span className="landing-live-dot" aria-hidden="true" /></div>
          <div className="landing-plan-heading"><p>A steady start</p><h2>Today, one step at a time.</h2></div>
          <div className="landing-today-row"><span className="landing-today-icon" aria-hidden="true">01</span><div><strong>Pick up where you are</strong><p>Your plan begins with your time and target.</p></div><span className="landing-arrow" aria-hidden="true">↗</span></div>
          <div className="landing-plan-divider" />
          <div className="landing-week"><span>YOUR WEEK</span><div aria-label="Monday through Sunday"><i /><i /><i /><i /><i /><i /><i /></div></div>
          <p className="landing-card-foot"><span aria-hidden="true">✳</span> Progress comes from showing up again.</p>
        </aside>
        <div className="landing-hero-foot"><span>FOR THE DAYS YOU HAVE</span><span>AND THE GOAL YOU’RE WORKING TOWARD</span></div>
      </section>

      <section className="landing-intro" aria-labelledby="intro-title">
        <div><p className="landing-eyebrow">A calmer way to prepare</p><h2 id="intro-title">Less guessing about what comes next.</h2></div>
        <p>Preparation is already a big undertaking. Your study space should make the next decision feel smaller: what to work on, how long you have, and where to pick up tomorrow.</p>
      </section>

      <section className="landing-tools" aria-label="What you can do with ExamPrep">
        {tools.map(item => <article className="landing-tool" key={item.number}><div className="landing-tool-top"><span>{item.number}</span><span>{item.tag}</span></div><h3>{item.title}</h3><p>{item.copy}</p></article>)}
      </section>

      <section className="landing-start" aria-labelledby="start-title">
        <div className="landing-start-heading"><p className="landing-eyebrow">Start where you are</p><h2 id="start-title">Your setup takes three small steps.</h2><p>No perfect routine required. Begin with what you know today and update it as life changes.</p></div>
        <ol className="landing-steps">{steps.map(([title, copy], index) => <li key={title}><span className="landing-step-number">0{index + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol>
      </section>

      <section className="landing-close" aria-labelledby="close-title"><div><p className="landing-eyebrow">Your preparation, at your pace</p><h2 id="close-title">Make a little space for your next step.</h2></div><Link className="button landing-close-button" href="/sign-in">Sign in to get started <span aria-hidden="true">↗</span></Link></section>
      <p className="landing-disclaimer">ExamPrep is a study tool. It does not guarantee exam results. Question availability depends on approved and published content.</p>
    </main>
  )
}
