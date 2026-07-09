import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'

export const Route = createFileRoute('/login')({
  component: Login,
})

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const response = await axios.post('http://localhost:8000/api/auth/login', credentials, {
        withCredentials: true,
      })
      return response.data
    },
    onSuccess: (data) => {
      setMessage(data.message || 'Login successful!')
      setTimeout(() => navigate({ to: '/' }), 1000)
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('')
    loginMutation.mutate({ email, password })
  }

  const errorData = loginMutation.error?.response?.data
  const error = errorData?.message || errorData?.error || loginMutation.error?.message
  const issues = errorData?.issues || []

  return (
    <div className="flex flex-col justify-center items-center p-4 min-h-screen">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
        <h2 className="text-3xl font-extrabold text-center mb-6 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
          Welcome Back Streamer 🎮
        </h2>

        {message && <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-400 p-3 rounded-lg mb-4 text-sm text-center">{message}</div>}
        {error && (
          <div className="bg-rose-500/20 border border-rose-500 text-rose-400 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
            {issues.length > 0 && (
              <ul className="mt-2 text-left list-disc list-inside text-xs text-rose-300">
                {issues.map((issue, idx) => (
                  <li key={idx}>
                    <span className="font-semibold capitalize">{issue.field}:</span> {issue.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-400">EMAIL ADDRESS</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 bg-slate-900 rounded-lg border border-slate-700 focus:outline-none focus:border-purple-500 text-sm"
              placeholder="streamer@gaming.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 text-slate-400">PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-slate-900 rounded-lg border border-slate-700 focus:outline-none focus:border-purple-500 text-sm"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full p-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-lg font-bold text-sm tracking-wide transition duration-200 shadow-lg shadow-purple-900/30 disabled:opacity-50"
          >
            {loginMutation.isPending ? 'SIGNING IN...' : 'SIGN IN'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Naya account banana hai?{' '}
          <Link to="/register" className="text-purple-400 hover:underline font-semibold">
            Register Here
          </Link>
        </p>
      </div>
    </div>
  )
}
