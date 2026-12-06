import { ArrowRight, Download, Gamepad2, LibraryBig, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'

const progressStyles = {
    Playing: 'border-violet-400/40 bg-violet-950 text-violet-200',
    Completed: 'border-emerald-400/40 bg-emerald-950 text-emerald-200',
}

const navClass = 'rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400'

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
                <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8 md:grid-cols-[auto_minmax(0,1fr)_auto] lg:px-12">
                    <a
                        href="/"
                        className="inline-flex w-fit items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
                    >
                        <span className="grid size-10 place-items-center rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
                            <Gamepad2 className="size-5" aria-hidden="true" />
                        </span>
                        <span>GamingDB</span>
                    </a>

                    <nav aria-label="Primary" className="col-span-2 row-start-2 flex flex-wrap items-center gap-1 text-slate-300 md:col-span-1 md:col-start-2 md:row-start-1 md:ml-3">
                        <a href="/" aria-current="page" className={`${navClass} bg-violet-400/15 text-violet-100`}>My Library</a>
                        <button type="button" onClick={onFriends} className={`${navClass} hover:bg-slate-800 hover:text-white`}>Friends</button>
                        <button type="button" onClick={onEditProfile} className={`${navClass} hover:bg-slate-800 hover:text-white`}>Profile</button>
                    </nav>

                    <button
                        type="button"
                        onClick={onSignOut}
                        className={`${navClass} col-start-2 row-start-1 border border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white md:col-start-3`}
                    >
                        Log out
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-11 lg:px-12">
                <div className="flex flex-wrap items-end justify-between gap-5 rounded-3xl border border-violet-300/15 bg-slate-900 bg-linear-to-br from-violet-500/15 via-slate-900 to-slate-900 p-5 sm:p-8">
                    <div className="min-w-0">
                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">My Game Library</h1>
                        {!loading && !error && (
                            <p className="mt-2 text-sm text-slate-300">{entries.length} {entries.length === 1 ? 'game' : 'games'}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={onImportSteam}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-950/50 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
                        >
                            <Download className="size-4" aria-hidden="true" />
                            Import from Steam
                        </button>
                        <button
                            type="button"
                            onClick={onAddManual}
                            className="inline-flex items-center gap-2 rounded-lg bg-violet-300 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
                        >
                            <Plus className="size-4" aria-hidden="true" />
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
                    <div role="status" className="rounded-2xl border border-slate-800 bg-slate-900 px-6 py-12 text-center text-sm text-slate-400">
                        Loading your library…
                    </div>
                ) : entries.length === 0 ? (
                    !error && <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-12 text-center">
                        <LibraryBig className="size-6 text-slate-500" aria-hidden="true" />
                        <p className="text-sm font-medium text-slate-300">
                            No games in your library yet. Click &ldquo;Add Game Manually&rdquo; to get started.
                        </p>
                    </div>
                ) : (
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {entries.map((game) => (
                            <li
                                key={game._id}
                                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
                            >
                                <div className="relative isolate aspect-video overflow-hidden border-b border-slate-800 bg-slate-950">
                                    <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_60%_15%,rgb(124_58_237_/_0.20),transparent_70%)]">
                                        <Gamepad2 className="size-10 text-violet-300/60" />
                                    </div>
                                    {game.gameImage && (
                                        <img
                                            src={game.gameImage}
                                            alt=""
                                            loading="lazy"
                                            onError={(e) =>
                                            {
                                                e.currentTarget.style.display = 'none'
                                            }}
                                            className="absolute inset-0 size-full object-cover"
                                        />
                                    )}
                                    {game.completionStatus && (
                                        <span className={`absolute top-3 left-3 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm ${progressStyles[game.completionStatus] ?? 'border-slate-600 bg-slate-950 text-slate-200'}`}>
                                            <span className="sr-only">Status: </span>{game.completionStatus}
                                        </span>
                                    )}
                                </div>

                                <div className="grow p-4">
                                    <h2 className="wrap-break-word text-lg leading-snug font-semibold text-white">{game.gameName}</h2>
                                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-slate-400">
                                        <span className="wrap-break-word">{game.platform}</span>
                                        <span className="size-1 rounded-full bg-slate-600" aria-hidden="true" />
                                        <span className="wrap-break-word">{formatSource(game.source)}</span>
                                    </p>
                                </div>

                                <div className="border-t border-slate-800 px-4 py-3">
                                    <button
                                        type="button"
                                        onClick={() => onViewGame && onViewGame(game)}
                                        className="flex w-full items-center justify-between gap-2 rounded-md py-1 text-sm font-semibold text-violet-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
                                    >
                                        View / Rate
                                        <ArrowRight className="size-4" aria-hidden="true" />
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
