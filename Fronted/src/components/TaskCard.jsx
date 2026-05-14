import { useState } from 'react'

function formatLabel(value) {
  if (!value) return ''
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function formatDateLabel(isoOrYmd) {
  if (!isoOrYmd) return null
  const s = String(isoOrYmd)
  const d = s.length === 10 ? new Date(`${s}T12:00:00`) : new Date(s)
  if (Number.isNaN(d.getTime())) return s
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function isOverdue(task) {
  if (task.status === 'completed' || !task.dueDate) return false
  const s = String(task.dueDate)
  const end = s.length === 10 ? new Date(`${s}T23:59:59`) : new Date(s)
  if (Number.isNaN(end.getTime())) return false
  return end.getTime() < Date.now()
}

function formatWhen(ts) {
  if (ts == null) return null
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({
    title: task.title,
    priority: task.priority,
    status: task.status,
    description: task.description ?? '',
    dueDate: task.dueDate ?? '',
  })

  const overdue = isOverdue(task)

  function syncDraftFromTask() {
    setDraft({
      title: task.title,
      priority: task.priority,
      status: task.status,
      description: task.description ?? '',
      dueDate: task.dueDate ?? '',
    })
  }

  function handleStartEdit() {
    syncDraftFromTask()
    setEditing(true)
  }

  function handleCancelEdit() {
    setEditing(false)
    syncDraftFromTask()
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    const r = await onUpdate(task.id, {
      title: draft.title,
      priority: draft.priority,
      status: draft.status,
      description: draft.description,
      dueDate: draft.dueDate || null,
    })
    if (r?.ok) setEditing(false)
  }

  async function toggleComplete() {
    const next = task.status === 'completed' ? 'pending' : 'completed'
    await onUpdate(task.id, { status: next })
  }

  const created = formatWhen(task.createdAt)
  const completed = formatWhen(task.completedAt)
  const dueLabel = formatDateLabel(task.dueDate)

  return (
    <article className="rounded-lg border border-gray-200 bg-gray-100 p-4 shadow-sm">
      {!editing ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-gray-800">{task.title}</h3>
            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-800">
              {formatLabel(task.status)}
            </span>
          </div>

          <p className="mt-2 text-sm text-gray-800">
            Priority: <span className="font-medium">{formatLabel(task.priority)}</span>
          </p>

          {dueLabel ? (
            <p className={`mt-1 text-sm ${overdue ? 'font-semibold text-gray-800' : 'text-gray-800'}`}>
              Due: <span className="font-medium">{dueLabel}</span>
              {overdue ? <span className="ml-2 text-gray-800">(overdue)</span> : null}
            </p>
          ) : null}

          {created ? (
            <p className="mt-1 text-xs text-gray-800">Created: {created}</p>
          ) : null}
          {task.status === 'completed' && completed ? (
            <p className="mt-1 text-xs text-gray-800">Completed: {completed}</p>
          ) : null}

          {task.description ? (
            <p className="mt-3 whitespace-pre-wrap border-t border-gray-200 pt-3 text-sm text-gray-800">
              {task.description}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={toggleComplete}
              className="rounded-md bg-blue-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              {task.status === 'completed' ? 'Mark pending' : 'Mark complete'}
            </button>
            <button
              type="button"
              onClick={handleStartEdit}
              className="rounded-md border border-gray-300 bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={async () => await onDelete(task.id)}
              className="rounded-md border border-gray-300 bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Delete
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm text-gray-800" htmlFor={`title-${task.id}`}>
              Title
            </label>
            <input
              id={`title-${task.id}`}
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-gray-800" htmlFor={`pri-${task.id}`}>
                Priority
              </label>
              <select
                id={`pri-${task.id}`}
                value={draft.priority}
                onChange={(e) => setDraft((d) => ({ ...d, priority: e.target.value }))}
                className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-800" htmlFor={`st-${task.id}`}>
                Status
              </label>
              <select
                id={`st-${task.id}`}
                value={draft.status}
                onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
                className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm text-gray-800" htmlFor={`due-${task.id}`}>
              Due date
            </label>
            <input
              id={`due-${task.id}`}
              type="date"
              value={draft.dueDate ? String(draft.dueDate).slice(0, 10) : ''}
              onChange={(e) => setDraft((d) => ({ ...d, dueDate: e.target.value }))}
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-gray-800" htmlFor={`desc-${task.id}`}>
              Description
            </label>
            <textarea
              id={`desc-${task.id}`}
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-md bg-blue-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Save
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-md border border-gray-300 bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </article>
  )
}
