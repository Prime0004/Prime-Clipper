import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: Index,
})

function Index() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-5xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
        Stream Clipper Dashboard
      </h1>
      <div className="space-x-4">
        <Link 
          to="/login"
          className="px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg font-semibold transition"
        >
          Login
        </Link>
        <Link 
          to="/register"
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-lg font-semibold transition shadow-lg shadow-purple-900/30"
        >
          Create Account
        </Link>
      </div>
    </div>
  )
}
