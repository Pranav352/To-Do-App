const API_URL = 'http://localhost:8000'

function getAuthHeader() {
  const token = localStorage.getItem('todoapp-token')
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

export async function register({ username, email, password }) {
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    })
    const data = await response.json()
    if (!response.ok) return { ok: false, error: data.detail || 'Registration failed' }
    return { ok: true }
  } catch (error) {
    return { ok: false, error: 'Connection error' }
  }
}

export async function login({ email, password }) {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await response.json()
    if (!response.ok) return { ok: false, error: data.detail || 'Login failed' }
    
    localStorage.setItem('todoapp-token', data.access_token)
    
    // Get user info to populate session
    const meResponse = await fetch(`${API_URL}/me`, {
      headers: { 'Authorization': `Bearer ${data.access_token}` }
    })
    const user = await meResponse.json()
    const session = { userId: user.id, username: user.username, email: user.email }
    localStorage.setItem('todoapp-session', JSON.stringify(session))
    
    return { ok: true, session }
  } catch (error) {
    return { ok: false, error: 'Connection error' }
  }
}

export function logout() {
  localStorage.removeItem('todoapp-token')
  localStorage.removeItem('todoapp-session')
}

export function getSession() {
  const raw = localStorage.getItem('todoapp-session')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export async function getTasks() {
  try {
    const response = await fetch(`${API_URL}/tasks`, {
      headers: getAuthHeader(),
    })
    if (!response.ok) return []
    return await response.json()
  } catch (error) {
    return []
  }
}

export async function addTask({
  title,
  priority = 'medium',
  description = '',
  dueDate = null,
}) {
  try {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ title, priority, description, dueDate }),
    })
    const data = await response.json()
    if (!response.ok) return { ok: false, error: data.detail || 'Failed to add task' }
    return { ok: true, task: data }
  } catch (error) {
    return { ok: false, error: 'Connection error' }
  }
}

export async function updateTask(taskId, updates) {
  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    })
    const data = await response.json()
    if (!response.ok) return { ok: false, error: data.detail || 'Failed to update task' }
    return { ok: true, task: data }
  } catch (error) {
    return { ok: false, error: 'Connection error' }
  }
}

export async function deleteTask(taskId) {
  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    })
    if (!response.ok) {
        const data = await response.json()
        return { ok: false, error: data.detail || 'Failed to delete task' }
    }
    return { ok: true }
  } catch (error) {
    return { ok: false, error: 'Connection error' }
  }
}
