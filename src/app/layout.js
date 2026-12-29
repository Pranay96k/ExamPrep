import Link from 'next/link'
import './globals.css'

export const metadata = {
  title: 'ExamPrep | State exam preparation',
  description: 'Set up your study workspace for Indian state competitive exams.',
}

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <div className="site-header-inner">
            <Link className="wordmark" href="/">
              <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
              ExamPrep
            </Link>
            <nav aria-label="Main navigation">
              <Link href="/account">My workspace</Link>
              <Link className="button button-small" href="/sign-in">Sign in</Link>
            </nav>
          </div>
        </header>
        <div className="site-content" id="main-content" tabIndex={-1}>{children}</div>
        <footer className="site-footer">
          <span>ExamPrep</span>
          <Link href="/status">System status</Link>
        </footer>
      </body>
    </html>
  )
}
