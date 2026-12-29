export function developmentAccount() {
  if (process.env.NODE_ENV !== 'development') return null

  const username = process.env.DEV_LOGIN_USERNAME?.trim()
  const email = process.env.DEV_LOGIN_EMAIL?.trim()
  return username && email ? { username, email } : null
}
