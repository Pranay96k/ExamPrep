import Link from 'next/link'
import { developmentAccount } from '../../../lib/auth/development'
import { DevelopmentSignInForm } from './development-form'
import { SignInForm } from './form'

export default async function SignInPage({ searchParams }) {
  const { signout, link } = await searchParams
  const available = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY)

  return (
    <main className="account-card">
      <p className="eyebrow">Your ExamPrep account</p>
      <h1>Sign in</h1>
      {signout === 'failed' && <p className="notice" role="alert">Sign-out could not be completed. <Link href="/account">Return to your account</Link> to retry.</p>}
      {link === 'failed' && <p className="notice" role="alert">That link could not be verified. Request a new email and open the link in this browser.</p>}
      {available ? (
        <>
          <p className="intro">Enter your email to get a one-time sign-in link or code.</p>
          <SignInForm />
          {developmentAccount() && <DevelopmentSignInForm />}
        </>
      ) : (
        <p className="notice" role="status">Email sign-in is unavailable until this environment connects to Supabase Auth.</p>
      )}
      <Link className="text-link" href="/">Back to ExamPrep</Link>
    </main>
  )
}
