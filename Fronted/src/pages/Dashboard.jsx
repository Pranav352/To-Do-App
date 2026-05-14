import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import TaskCard from '../components/TaskCard'
import {
  addTask,
  deleteTask,
  getSession,
  getTasks,
  logout,
  updateTask,
} from '../services/api'

function filterBySection(tasks, sectionId) {
  if (sectionId === 'my-tasks') {
    return tasks.filter((t) => t.status === 'pending')
  }
  if (sectionId === 'completed') {
    return tasks.filter((t) => t.status === 'completed')
  }
  return tasks
}

function dueTime(task) {
  if (!task.dueDate) return Number.POSITIVE_INFINITY
  const s = String(task.dueDate)
  const t = s.length === 10 ? new Date(`${s}T12:00:00`).getTime() : new Date(s).getTime()
  return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t
}

function sortTasksForView(tasks, sectionId) {
  const arr = [...tasks]
  arr.sort((a, b) => {
    const pendingRank = (t) => (t.status === 'pending' ? 0 : 1)
    if (sectionId !== 'completed' && pendingRank(a) !== pendingRank(b)) {
      return pendingRank(a) - pendingRank(b)
    }
    if (a.status === 'pending' && b.status === 'pending') {
      const da = dueTime(a)
      const db = dueTime(b)
      if (da !== db) return da - db
    }
    if (a.status === 'completed' && b.status === 'completed') {
      const ca = a.completedAt ? new Date(a.completedAt).getTime() : 0
      const cb = b.completedAt ? new Date(b.completedAt).getTime() : 0
      return cb - ca
    }
    const cra = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const crb = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return crb - cra
  })
  return arr
}

const SECTION_HEADINGS = {
  dashboard: 'All tasks',
  'my-tasks': 'Active tasks',
  completed: 'Completed tasks',
}

export default function Dashboard() {
  const navigate = useNavigate()
  const session = getSession()
  const [sectionId, setSectionId] = useState('dashboard')
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState('high')
  const [newDescription, setNewDescription] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  const refreshTasks = async () => {
    const fetchedTasks = await getTasks()
    setTasks(fetchedTasks)
  }

  useEffect(() => {
    refreshTasks()
  }, [])

  function handleSelectSection(id) {
    setSectionId(id)
    if (id === 'completed') setAddOpen(false)
  }

  const stats = useMemo(() => {
    const total = tasks.length
    const active = tasks.filter((t) => t.status === 'pending').length
    const done = tasks.filter((t) => t.status === 'completed').length
    return { total, active, done }
  }, [tasks])

  const filtered = useMemo(() => {
    const bySection = filterBySection(tasks, sectionId)
    const q = search.trim().toLowerCase()
    if (!q) return bySection
    return bySection.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q),
    )
  }, [tasks, sectionId, search])

  const displayTasks = useMemo(
    () => sortTasksForView(filtered, sectionId),
    [filtered, sectionId],
  )

  const emptyMessage = useMemo(() => {
    const bySection = filterBySection(tasks, sectionId)
    const q = search.trim().toLowerCase()
    if (q && bySection.length > 0) {
      return 'No tasks match your search.'
    }
    if (bySection.length === 0) {
      if (sectionId === 'completed') {
        return 'No completed tasks yet. Mark a task complete to see it here.'
      }
      return 'No tasks yet. Use + Add Task to create one.'
    }
    return 'No tasks match your filters.'
  }, [sectionId, search, tasks])


  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  async function handleAddTask(e) {
    e.preventDefault()
    const result = await addTask({
      title: newTitle,
      priority: newPriority,
      description: newDescription,
      dueDate: newDueDate || null,
    })
    if (result.ok) {
      setNewTitle('')
      setNewPriority('high')
      setNewDescription('')
      setNewDueDate('')
      setAddOpen(false)
      await refreshTasks()
    }
  }

  async function handleUpdateTask(id, updates) {
    const result = await updateTask(id, updates)
    if (result.ok) await refreshTasks()
    return result
  }

  async function handleDelete(id) {
    await deleteTask(id)
    await refreshTasks()
  }

  if (!session) {
    return null
  }

  return (
    <div className="flex min-h-svh flex-col bg-gray-100 text-gray-800">
      <Navbar username={session.username} onLogout={handleLogout} />
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar activeId={sectionId} onSelect={handleSelectSection} />
        <main className="flex flex-1 flex-col overflow-auto p-4 md:p-6">
          {sectionId === 'settings' ? (
            <div className="max-w-lg rounded-lg border border-gray-200 bg-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-800">Settings</h2>
              <p className="mt-2 text-sm text-gray-800">
                Signed in as <span className="font-medium">{session.username}</span> (
                {session.email})
              </p>
              <p className="mt-4 text-sm text-gray-800">
                More settings can be added later. For now, use Logout in the header when you are
                done.
              </p>
            </div>
          ) : (
            <>
              {sectionId === 'dashboard' ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-gray-200 bg-gray-100 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-800">
                      Total
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-gray-800">{stats.total}</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-gray-100 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-800">
                      Active
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-gray-800">{stats.active}</p>
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-gray-100 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-800">
                      Completed
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-gray-800">{stats.done}</p>
                  </div>
                </div>
              ) : null}

              <div
                className={`flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between ${sectionId === 'dashboard' ? 'mt-6' : 'mt-0'}`}
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {SECTION_HEADINGS[sectionId] ?? 'Tasks'}
                  </h2>
                  <p className="text-sm text-gray-800">
                    {sectionId === 'dashboard'
                      ? 'Pending tasks are listed first, sorted by due date.'
                      : sectionId === 'my-tasks'
                        ? 'Only tasks that are still pending.'
                        : 'Tasks you have marked complete.'}
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 flex flex-col gap-3 sm:flex-row sm:items-center ${
                  sectionId === 'completed' ? 'sm:justify-start' : 'sm:justify-between'
                }`}
              >
                {sectionId !== 'completed' ? (
                  <button
                    type="button"
                    onClick={() => setAddOpen((o) => !o)}
                    className="inline-flex items-center justify-center rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    {addOpen ? 'Close' : '+ Add Task'}
                  </button>
                ) : null}
                <label
                  className={`block w-full ${sectionId === 'completed' ? 'sm:max-w-md' : 'sm:max-w-xs'}`}
                >
                  <span className="sr-only">Search tasks</span>
                  <input
                    type="search"
                    placeholder="Search title or description…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                  />
                </label>
              </div>

              {addOpen && sectionId !== 'completed' ? (
                <form
                  onSubmit={handleAddTask}
                  className="mt-4 max-w-lg space-y-3 rounded-lg border border-gray-200 bg-gray-100 p-4"
                >
                  <div>
                    <label htmlFor="task-title" className="mb-1 block text-sm text-gray-800">
                      Title
                    </label>
                    <input
                      id="task-title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Learn FastAPI"
                      className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="task-priority" className="mb-1 block text-sm text-gray-800">
                      Priority
                    </label>
                    <select
                      id="task-priority"
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value)}
                      className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="task-due" className="mb-1 block text-sm text-gray-800">
                      Due date (optional)
                    </label>
                    <input
                      id="task-due"
                      type="date"
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <div>
                    <label htmlFor="task-desc" className="mb-1 block text-sm text-gray-800">
                      Description (optional)
                    </label>
                    <textarea
                      id="task-desc"
                      rows={3}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Notes, checklist, links…"
                      className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Save task
                  </button>
                </form>
              ) : null}

              <div className="mt-6 space-y-4">
                {displayTasks.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-gray-300 bg-gray-100 px-4 py-8 text-center text-sm text-gray-800">
                    {emptyMessage}
                  </p>
                ) : (
                  displayTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onUpdate={handleUpdateTask}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
