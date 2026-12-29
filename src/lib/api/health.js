export async function checkApiHealth() {
  const baseUrl = process.env.API_BASE_URL
  if (!baseUrl) return false

  try {
    const endpoint = new URL('/api/v1/health', baseUrl)
    const response = await fetch(endpoint, {
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(3000),
    })
    return response.ok && (await response.json())?.status === 'ok'
  } catch {
    return false
  }
}
