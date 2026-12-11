import { ArrowLeft, Gamepad2, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function FriendsView({ onBack }) {
  const [friends, setFriends] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadFriends() {
      try {
        const response = await fetch('/api/friends', { signal: controller.signal, cache: 'no-store' })
        if (!response.ok) {
          throw new Error(response.status === 401 ? 'Sign in to view your friends.' : 'Could not load your friends.')
        }

        const result = await response.json()
        if (!controller.signal.aborted) setFriends(result)
      } catch (loadError) {
        if (!controller.signal.aborted) setError(loadError.message || 'Could not load your friends.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadFriends()
    return () => controller.abort()
  }, [])

  return (
    <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-4xl items-center px-4 py-3.5 sm:px-8">
          <a href="/" className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400">
            <span className="grid size-8 place-items-center rounded-lg bg-violet-500/15 text-violet-300">
              <Gamepad2 className="size-5" aria-hidden="true" />
            </span>
            GamingDB
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-11">
        <button type="button" onClick={onBack} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Library
        </button>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-8" aria-labelledby="friends-heading">
          <h1 id="friends-heading" className="flex items-center gap-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            <UsersRound className="size-6 text-violet-300" aria-hidden="true" />
            Friends
          </h1>

          {loading ? (
            <p role="status" className="mt-5 text-sm text-slate-300">Loading your friends…</p>
          ) : error ? (
            <p role="alert" className="mt-5 text-sm text-rose-300">{error}</p>
          ) : friends.length === 0 ? (
            <p className="mt-5 text-sm text-slate-300">You don’t have any accepted friends yet.</p>
          ) : (
            <ul className="mt-5 divide-y divide-slate-800">
              {friends.map((friend) => (
                <li key={friend.id}>
                  <a
                    href={`/?friend=${encodeURIComponent(friend.username)}`}
                    className="block rounded-lg px-4 py-4 font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
                  >
                    {friend.username}
                    <span className="mt-1 block text-sm font-normal text-slate-400">View profile</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
