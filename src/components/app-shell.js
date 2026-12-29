'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { AccountMenu } from './account-menu'

const studentLinks = [
  ['/student', 'Today', 'home'],
  ['/student#plan', 'Study plan', 'plan'],
  ['/exams', 'Exams & syllabus', 'book'],
  ['/practice', 'Practice', 'practice'],
  ['/mentor', 'AI mentor', 'mentor'],
  ['/student#practice-progress', 'Progress', 'progress'],
]
const adminLinks = [
  ['/admin', 'Overview', 'home'],
  ['/admin/exams', 'Exams & syllabus', 'book'],
  ['/admin/practice', 'Practice papers', 'practice'],
  ['/admin/imports', 'Import validation', 'plan'],
  ['/admin/mfa', 'Security & MFA', 'shield'],
]
const paths = {
  home: 'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
  plan: 'M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1M8 14h3m-3 3h7',
  book: 'M12 5v16M3 4h5l4 2 4-2h5v15h-5l-4 2-4-2H3V4Z',
  practice: 'M8 4h12v17H4V4h4m0-2h8v4H8V2Zm0 9 2 2 5-5m-7 9h8',
  mentor: 'M4 4h16v12H9l-5 5V4Zm4 5h8m-8 3h5',
  progress: 'M4 21V11m8 10V4m8 17v-7',
  shield: 'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6l-9-4Zm-4 10 3 3 5-6',
}
function Icon({ name }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function AppShell({ children, role, email, signOutAction }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [hash, setHash] = useState('')
  useEffect(() => {
    const update = () => setHash(window.location.hash)
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [pathname])
  const menu = useRef(null)
  const admin = role === 'admin'
  const links = admin ? adminLinks : studentLinks
  const current = links.find(([href]) => href === `${pathname}${hash}`) || links.find(([href]) => !href.includes('#') && (pathname === href || (href !== '/admin' && href !== '/student' && pathname.startsWith(`${href}/`))))
  const closeMenu = () => { setOpen(false); if (open) menu.current?.focus() }
  const navigate = href => { setHash(href.includes('#') ? `#${href.split('#')[1]}` : ''); closeMenu() }

  return <div className={`app-shell ${admin ? 'admin-shell' : ''}`}>
    <aside className="app-sidebar" aria-label={admin ? 'Admin workspace' : 'Student workspace'} onKeyDown={event => {
      if (event.key === 'Escape' && open) { closeMenu(); menu.current?.focus() }
    }}>
      <div className="app-brand-row">
        <Link className="wordmark" href={admin ? '/admin' : '/student'} onClick={closeMenu}><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>ExamPrep</Link>
        <button className="app-menu-toggle button-secondary" ref={menu} aria-expanded={open} aria-controls="workspace-navigation" onClick={() => setOpen(!open)}>{open ? 'Close menu' : 'Menu'}</button>
      </div>
      <div id="workspace-navigation" className={`app-sidebar-body ${open ? 'is-open' : ''}`}>
        <p className="app-nav-label">{admin ? 'Content administration' : 'Your study workspace'}</p>
        <nav aria-label={admin ? 'Admin navigation' : 'Student navigation'} className="app-navigation">
          {links.map(([href, label, icon]) => <Link key={href} href={href} aria-current={current?.[0] === href ? (href.includes('#') ? 'location' : 'page') : undefined} onClick={() => navigate(href)}><Icon name={icon} /><span>{label}</span>{icon === 'mentor' && <span className="app-ai-label">AI</span>}</Link>)}
        </nav>
        {!admin && <div className="app-sidebar-note"><span className="study-badge">MPSC · मराठी / English</span><p>A little practice, every day.<br />Build your preparation with approved content.</p></div>}
        <div className="app-sidebar-bottom">
          {!admin && <Link className="app-preferences" href="/onboarding" aria-current={pathname === '/onboarding' ? 'page' : undefined} onClick={closeMenu}>Study preferences <span aria-hidden="true">↗</span></Link>}
          <Link className="app-preferences" href="/status" onClick={closeMenu}>System status <span aria-hidden="true">↗</span></Link>
          <form action={signOutAction}><button className="button-secondary">Sign out</button></form>
        </div>
      </div>
    </aside>
    <div className="app-workspace">
      <header className="app-topbar"><div><span className="app-topbar-caption">{admin ? 'ExamPrep administration' : 'Your preparation, one step at a time'}</span><p>{current?.[1] || (pathname === '/onboarding' ? 'Study preferences' : 'Workspace')}</p></div><AccountMenu email={email} role={role} signOutAction={signOutAction} /></header>
      <div className="app-page-content">{children}</div>
      <footer className="app-footer">ExamPrep · Independent exam preparation</footer>
    </div>
  </div>
}
