import { redirect } from 'next/navigation'
import { accountRequest } from '../api/account'

export async function loadStudent() {
  const result = await accountRequest('/api/v1/students/me')
  if (result.status === 401) redirect('/sign-in')
  return result
}
