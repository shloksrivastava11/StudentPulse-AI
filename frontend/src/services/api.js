// export async function request(path, method = 'GET', body) {
//   const token = localStorage.getItem('token')
//   const isForm = body instanceof FormData
//   const res = await fetch(`/api${path}`, {
//     method,
//     headers: {
//       ...(!isForm && { 'Content-Type': 'application/json' }),
//       ...(token && { Authorization: `Bearer ${token}` }),
//     },
//     body: isForm ? body : body && JSON.stringify(body),
//     signal: AbortSignal.timeout(path.startsWith('/assessment/') || path.startsWith('/career-chat') || path.startsWith('/interview') ? 90000 : 30000),
//   })
//   const data = await res.json().catch(() => ({}))
//   if (!res.ok) throw Object.assign(new Error(data.error || 'Server is not reachable'), { status: res.status })
//   return data
// }

// export const getHealth = () => request('/health')

// export async function openFile(path) {
//   const res = await fetch(`/api${path}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
//   if (!res.ok) throw new Error('File not found')
//   window.open(URL.createObjectURL(await res.blob()), '_blank')
// }
// const API_BASE_URL = (
//   import.meta.env.VITE_API_URL || ''
// ).replace(/\/$/, '')

// export async function request(path, method = 'GET', body) {
//   const token = localStorage.getItem('token')
//   const isForm = body instanceof FormData

//   const res = await fetch(`${API_BASE_URL}/api${path}`, {
//     method,
//     headers: {
//       ...(!isForm && { 'Content-Type': 'application/json' }),
//       ...(token && { Authorization: `Bearer ${token}` }),
//     },
//     body: isForm ? body : body && JSON.stringify(body),
//     signal: AbortSignal.timeout(
//       path.startsWith('/assessment/') ||
//       path.startsWith('/career-chat') ||
//       path.startsWith('/interview')
//         ? 90000
//         : 30000
//     ),
//   })

//   const data = await res.json().catch(() => ({}))

//   if (!res.ok) {
//     throw Object.assign(
//       new Error(data.error || 'Server is not reachable'),
//       { status: res.status }
//     )
//   }

//   return data
// }

// export const getHealth = () => request('/health')

// export async function openFile(path) {
//   const res = await fetch(`${API_BASE_URL}/api${path}`, {
//     headers: {
//       Authorization: `Bearer ${localStorage.getItem('token')}`,
//     },
//   })


const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/$/, '')

// JSON, file downloads and exam events must all use the configured backend.
export function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return fetch(`${API_BASE_URL}/api${path}`, { ...options, headers })
}

export async function request(path, method = 'GET', body) {
  const isForm = body instanceof FormData
  const res = await apiFetch(path, {
    method,
    headers: isForm ? {} : { 'Content-Type': 'application/json' },
    body: isForm ? body : body && JSON.stringify(body),
    signal: AbortSignal.timeout(
      path.endsWith('/mcq-draft') || path.startsWith('/assessment/') ||
      path.startsWith('/career-chat') ||
      path.startsWith('/interview')
        ? 90000
        : 30000
    ),
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw Object.assign(
      new Error(data.error || 'Server is not reachable'),
      { status: res.status }
    )
  }

  return data
}

export const getHealth = () => request('/health')

export async function openFile(path) {
  const res = await apiFetch(path)
  if (!res.ok) throw new Error('File not found')

  window.open(URL.createObjectURL(await res.blob()), '_blank')
}


//   if (!res.ok) throw new Error('File not found')

//   window.open(URL.createObjectURL(await res.blob()), '_blank')
// }
