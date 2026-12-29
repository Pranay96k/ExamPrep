import { authClient } from '../auth/supabase'

export async function accountRequest(path, options = {}, client = null) {
  const { validationDetails, ...requestOptions } = options
  const supabase = client ?? await authClient()
  if (!supabase || !process.env.API_BASE_URL) return { status: 503 }
  try {
    const { data } = await supabase.auth.getSession()
    if (!data.session) return { status: 401 }

    // The API verifies the token and authorizes the request.
    const response = await fetch(new URL(path, process.env.API_BASE_URL), {
      ...requestOptions,
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(path === '/api/v1/mentor/messages' ? 45000 : 7000),
    })
    if (validationDetails && response.status === 422) {
      const { detail } = await response.json().catch(() => ({}))
      const validation = Array.isArray(detail)
        ? detail.map(({ loc, type }) => ({ path: loc, type }))
        : []
      return { status: 422, validation }
    }
    return { status: response.status, data: response.ok ? await response.json() : null }
  } catch {
    return { status: 503 }
  }
}
