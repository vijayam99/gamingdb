import { Gamepad2, LibraryBig } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function GameLibrary({ onAddManual, onImportSteam, onEditProfile, onFriends, onViewGame, onSignOut })
{
    const [entries, setEntries] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() =>
    {
        const controller = new AbortController()

        async function loadLibrary()
        {
            try
            {
                const response = await fetch('/api/library', { signal: controller.signal })
                if (!response.ok)
                {
                    throw new Error('Failed to load library')
                }

                const data = await response.json()
                if (!controller.signal.aborted)
                {
                    setEntries(data.entries || [])
                }
            }
            catch
            {
                if (!controller.signal.aborted)
                {
                    setError('Could not load your game library.')
                }
            }
            finally
            {
                if (!controller.signal.aborted)
                {
                    setLoading(false)
                }
            }
        }

        loadLibrary()
        return () => controller.abort()
    }, [])

    function formatSource(source)
    {
        if (!source) return 'Manual'
        return source.charAt(0).toUpperCase() + source.slice(1)
    }

    return (
        <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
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

                        <nav aria-label="Primary" className="flex items-center gap-5 text-sm font-medium text-slate-300">
                            <a href="/" className="text-white hover:text-violet-200">My Library</a>
                            {/* Vijayam Gupta: The friend profile preview is served by Vite in development. */}
                            <button type="button" onClick={onFriends} className="cursor-pointer hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-violet-400">Friends</button>
                            <button type="button" onClick={onEditProfile} className="hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-violet-400">Profile</button>
                        </nav>
                    </div>

                    <button
                        type="button"
                        onClick={onSignOut}
                        className="rounded-md text-sm font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
                    >
                        Log out
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-11">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        My Game Library
                    </h1>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={onImportSteam}
                            className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
                        >
                            Import from Steam
                        </button>
                        <button
                            type="button"
                            onClick={onAddManual}
                            className="rounded-lg bg-violet-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
                        >
                            Add Game Manually
                        </button>
                    </div>
                </div>

                {error && (
                    <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                        {error}
                    </p>
                )}

                {loading ? (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 px-6 py-12 text-center text-sm text-slate-400">
                        Loading your library…
                    </div>
                ) : entries.length === 0 ? (
                    <div className="grid justify-items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-6 py-12 text-center">
                        <LibraryBig className="size-6 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-medium text-slate-300">
                            No games in your library yet. Click &ldquo;Add Game Manually&rdquo; to get started.
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {entries.map((game) => (
                            <li
                                key={game._id}
                                className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                            >
                                <div className="flex min-w-0 items-center gap-4">
                                    {game.gameImage ? (
                                        <img
                                            src={game.gameImage}
                                            alt=""
                                            onError={(e) =>
                                            {
                                                e.currentTarget.style.display = 'none'
                                            }}
                                            className="h-14 w-11 shrink-0 rounded-lg border border-slate-700 object-cover"
                                        />
                                    ) : (
                                        <div className="grid h-14 w-11 shrink-0 place-items-center rounded-lg border border-slate-700 bg-slate-950 text-xs text-slate-500">
                                            Cover
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <h2 className="truncate text-base font-semibold text-white">
                                            {game.gameName}
                                        </h2>
                                        <p className="mt-0.5 text-xs text-slate-400">
                                            {game.platform} | {formatSource(game.source)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-6 sm:justify-end">
                                    <p className="text-sm text-slate-300">
                                        Status: <span className="font-medium text-white">{game.completionStatus}</span>
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => onViewGame && onViewGame(game)}
                                        className="shrink-0 rounded-lg border border-slate-600 px-3.5 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
                                    >
                                        View / Rate
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    )
}
