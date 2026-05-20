import { useEffect, useState } from 'react'

export default function App() {
  const [serverStatus, setServerStatus] = useState('checking...')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setServerStatus(data.status))
      .catch(() => setServerStatus('unreachable'))
  }, [])

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col">
      <header className="bg-amber-800 text-white py-6 px-8 shadow-md">
        <h1 className="text-3xl font-bold tracking-wide">Friends' Resort</h1>
        <p className="text-amber-200 text-sm mt-1">Your perfect getaway</p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-8 px-4">
        <div className="text-center">
          <h2 className="text-5xl font-extrabold text-amber-900 mb-3">
            Welcome to Friends' Resort
          </h2>
          <p className="text-amber-700 text-lg max-w-xl">
            30 beautiful rooms across 3 floors — AC and non-AC, single to triple
            beds. Book your stay online in minutes.
          </p>
        </div>

        <div className="flex gap-4">
          <button className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-3 rounded-lg font-semibold transition">
            Browse Rooms
          </button>
          <button className="border-2 border-amber-700 text-amber-800 hover:bg-amber-100 px-6 py-3 rounded-lg font-semibold transition">
            Check Availability
          </button>
        </div>

        <div className="text-xs text-gray-400">
          Server: <span className="font-mono">{serverStatus}</span>
        </div>
      </main>

      <footer className="bg-amber-800 text-amber-200 text-center py-4 text-sm">
        © 2025 Friends' Resort. All rights reserved.
      </footer>
    </div>
  )
}
