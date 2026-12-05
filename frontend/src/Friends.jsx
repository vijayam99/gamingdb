import { Gamepad2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const navButton = 'cursor-pointer hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-violet-400'

export default function Friends({ onLibrary, onEditProfile, onSignOut }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the friends list once when the page opens
  useEffect(() => {
    const controller = new AbortController();

    async function loadFriends() {
      try {
        const response = await fetch("/api/friends", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Could not load friends");
        const data = await response.json();
        if (!controller.signal.aborted) setFriends(data);
      } catch {
        if (!controller.signal.aborted)
          setError("Could not load your friends. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadFriends();
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
      {/* Same header as My Library, with Friends as the active tab */}
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-6">
            <a
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-violet-500/15 text-violet-300">
                <Gamepad2 className="size-5" aria-hidden="true" />
              </span>
              <span>GamingDB</span>
            </a>

            <nav
              aria-label="Primary"
              className="flex items-center gap-5 text-sm font-medium text-slate-300"
            >
              <button type="button" onClick={onLibrary} className={navButton}>
                My Library
              </button>
              <button
                type="button"
                aria-current="page"
                className="cursor-default text-white"
              >
                Friends
              </button>
              <button
                type="button"
                onClick={onEditProfile}
                className={navButton}
              >
                Profile
              </button>
            </nav>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="cursor-pointer rounded-md text-sm font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-11">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Friends
        </h1>
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">My Friends</h2>

          {loading ? (
            <p role="status" className="text-slate-400">
              Loading friends…
            </p>
          ) : error ? (
            <p role="alert" className="text-rose-300">
              {error}
            </p>
          ) : friends.length === 0 ? (
            <p className="text-slate-400">
              No friends yet. Find players to add some.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {friends.map((friend) => (
                <li
                  key={friend.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="font-medium text-slate-100">
                    {friend.username}
                  </span>
                  <a
                    href={`/friend-profile.html?friend=${encodeURIComponent(friend.username)}`}
                    className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
                  >
                    View Profile
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
