const NAV = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'my-tasks', label: 'My Tasks' },
  { id: 'completed', label: 'Completed' },
  { id: 'settings', label: 'Settings' },
]

export default function Sidebar({ activeId, onSelect }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-gray-200 bg-gray-100 md:w-52 md:border-b-0 md:border-r">
      <nav className="flex flex-row gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`whitespace-nowrap rounded-md px-3 py-2 text-left text-sm font-medium text-gray-800 md:w-full ${
              activeId === item.id
                ? 'bg-blue-500 text-white'
                : 'hover:bg-gray-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  )
}
