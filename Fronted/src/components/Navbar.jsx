export default function Navbar({ appName = 'TodoApp', username, onLogout }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-gray-100 px-4 md:px-6">
      <span className="text-lg font-semibold text-gray-800">{appName}</span>
      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-gray-800 sm:inline">
          {username}
        </span>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-md bg-blue-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Logout
        </button>
      </div>
    </header>
  )
}
