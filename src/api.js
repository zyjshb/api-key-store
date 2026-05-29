const BASE = '/api'

async function request(path, options = {}) {
  const token = localStorage.getItem('apikey_token')
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(BASE + path, { ...options, headers })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '请求失败')
  return data
}

export const api = {
  auth: {
    login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (name, email, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
    me: () => request('/auth/me'),
  },
  products: {
    list: () => request('/products'),
    create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  },
  orders: {
    create: (items) => request('/orders', { method: 'POST', body: JSON.stringify({ items }) }),
    list: () => request('/orders'),
    all: () => request('/orders/all'),
    updateStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    keys: () => request('/orders/keys'),
  },
  admin: {
    dashboard: () => request('/admin/dashboard'),
    channels: {
      list: () => request('/admin/channels'),
      create: (data) => request('/admin/channels', { method: 'POST', body: JSON.stringify(data) }),
      update: (id, data) => request(`/admin/channels/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      remove: (id) => request(`/admin/channels/${id}`, { method: 'DELETE' }),
      routes: (id) => request(`/admin/channels/${id}/routes`),
      addRoute: (id, data) => request(`/admin/channels/${id}/routes`, { method: 'POST', body: JSON.stringify(data) }),
      updateRoute: (id, rid, data) => request(`/admin/channels/${id}/routes/${rid}`, { method: 'PUT', body: JSON.stringify(data) }),
      removeRoute: (id, rid) => request(`/admin/channels/${id}/routes/${rid}`, { method: 'DELETE' }),
    },
    pricing: {
      list: () => request('/admin/pricing'),
      create: (data) => request('/admin/pricing', { method: 'POST', body: JSON.stringify(data) }),
      update: (id, data) => request(`/admin/pricing/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      remove: (id) => request(`/admin/pricing/${id}`, { method: 'DELETE' }),
    },
    users: {
      list: (params) => request(`/admin/users${params ? '?' + new URLSearchParams(params) : ''}`),
      get: (id) => request(`/admin/users/${id}`),
      remove: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
      quota: (id) => request(`/admin/users/${id}/quota`),
      updateQuota: (id, data) => request(`/admin/users/${id}/quota`, { method: 'PUT', body: JSON.stringify(data) }),
      keys: (id) => request(`/admin/users/${id}/keys`),
      createKey: (id, data) => request(`/admin/users/${id}/keys`, { method: 'POST', body: JSON.stringify(data) }),
    },
    orders: {
      list: (params) => request(`/admin/orders${params ? '?' + new URLSearchParams(params) : ''}`),
      updateStatus: (id, status) => request(`/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
    },
    cards: {
      list: (params) => request(`/admin/cards${params ? '?' + new URLSearchParams(params) : ''}`),
      create: (data) => request('/admin/cards', { method: 'POST', body: JSON.stringify(data) }),
      batch: (data) => request('/admin/cards/batch', { method: 'POST', body: JSON.stringify(data) }),
      update: (id, data) => request(`/admin/cards/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      remove: (id) => request(`/admin/cards/${id}`, { method: 'DELETE' }),
      batches: () => request('/admin/cards/batches/list'),
      stats: () => request('/admin/cards/stats/summary'),
    },
    logs: {
      list: (params) => request(`/admin/logs${params ? '?' + new URLSearchParams(params) : ''}`),
      stats: () => request('/admin/logs/stats'),
      purge: (before) => request('/admin/logs', { method: 'DELETE', body: JSON.stringify({ before }) }),
    },
    ratelimit: {
      list: () => request('/admin/ratelimit'),
      create: (data) => request('/admin/ratelimit', { method: 'POST', body: JSON.stringify(data) }),
      update: (id, data) => request(`/admin/ratelimit/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
      toggle: (id) => request(`/admin/ratelimit/${id}/toggle`, { method: 'PUT' }),
      remove: (id) => request(`/admin/ratelimit/${id}`, { method: 'DELETE' }),
    },
    settings: {
      get: () => request('/admin/settings'),
      update: (data) => request('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
    },
    balance: {
      adjust: (data) => request('/admin/balance/adjust', { method: 'POST', body: JSON.stringify(data) }),
    },
    recharges: {
      list: (status) => request(`/admin/recharges${status ? '?status=' + status : ''}`),
      approve: (id) => request(`/admin/recharges/${id}/approve`, { method: 'PUT' }),
      reject: (id) => request(`/admin/recharges/${id}/reject`, { method: 'PUT' }),
    },
  },
  balance: {
    get: () => request('/balance'),
    redeem: (code) => request('/balance/redeem', { method: 'POST', body: JSON.stringify({ code }) }),
    submitRequest: (data) => request('/balance/request', { method: 'POST', body: JSON.stringify(data) }),
    requests: () => request('/balance/requests'),
    transactions: () => request('/balance/transactions'),
  },
}
