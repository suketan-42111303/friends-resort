export const API_BASE = import.meta.env.VITE_API_URL || ''

const TOKEN_KEY = 'ownerToken'

export const getToken  = ()      => localStorage.getItem(TOKEN_KEY)
export const setToken  = (t)     => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = ()     => localStorage.removeItem(TOKEN_KEY)

export async function ownerFetch(url, options = {}) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-owner-token': token || '',
      ...(options.headers || {}),
    },
  })
  if (res.status === 401) {
    clearToken()
    window.location.replace('/owner/login')
    return null
  }
  return res
}
