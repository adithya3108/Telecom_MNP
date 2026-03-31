const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

function buildHeaders(token, extraHeaders = {}) {
  const headers = { ...extraHeaders }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options)
  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch (error) {
      data = { detail: text }
    }
  }

  if (!response.ok) {
    throw new Error(data?.detail || data?.message || 'Request failed')
  }

  return data
}

export const api = {
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  me: (token) =>
    request('/auth/me', {
      headers: buildHeaders(token),
    }),
  getOperators: () => request('/operators/'),
  createOperator: (token, payload) =>
    request('/operators/', {
      method: 'POST',
      headers: buildHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  sendOtp: (payload) =>
    request('/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  verifyOtp: (payload) =>
    request('/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  createPortRequest: (token, payload) =>
    request('/port/', {
      method: 'POST',
      headers: buildHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  getMyRequests: (token) =>
    request('/port/my', {
      headers: buildHeaders(token),
    }),
  getReviewRequests: (token) =>
    request('/port/review', {
      headers: buildHeaders(token),
    }),
  getAllRequests: (token) =>
    request('/port/', {
      headers: buildHeaders(token),
    }),
  verifyRequest: (token, requestId) =>
    request(`/port/${requestId}/verify`, {
      method: 'PUT',
      headers: buildHeaders(token),
    }),
  approveRequest: (token, requestId) =>
    request(`/port/${requestId}/approve`, {
      method: 'PUT',
      headers: buildHeaders(token),
    }),
  rejectRequest: (token, requestId) =>
    request(`/port/${requestId}/reject`, {
      method: 'PUT',
      headers: buildHeaders(token),
    }),
  uploadDocument: (token, payload) =>
    request('/documents/', {
      method: 'POST',
      headers: buildHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  getMyDocuments: (token) =>
    request('/documents/my', {
      headers: buildHeaders(token),
    }),
  getUserDocuments: (token, userId) =>
    request(`/documents/${userId}`, {
      headers: buildHeaders(token),
    }),
  getReports: (token) =>
    request('/admin/reports', {
      headers: buildHeaders(token),
    }),
}
