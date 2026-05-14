import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getSession, register } from '../services/api'

export default function Register() {
  const navigate = useNavigate()

  useEffect(() => {
    if (getSession()) navigate('/', { replace: true })
  }, [navigate])
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const result = await register({ username, email, password })
    if (!result.ok) {
      setError(result.error)
      return
    }
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-gray-100 px-4 py-10">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-gray-100 p-6 shadow-sm">
        <h1 className="text-center text-xl font-semibold text-gray-800">Register</h1>
        <hr className="my-4 border-gray-200" />
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <p className="rounded-md bg-gray-200 px-3 py-2 text-sm text-gray-800">
              {error}
            </p>
          ) : null}
          <div>
            <label htmlFor="reg-username" className="mb-1 block text-sm text-gray-800">
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              required
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="mb-1 block text-sm text-gray-800">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              required
            />
          </div>
          <div>
            <label htmlFor="reg-password" className="mb-1 block text-sm text-gray-800">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              required
            />
          </div>
          <button
            type="submit"
            className="mt-2 w-full rounded-md bg-blue-500 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Register
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-800">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}
