import { Gamepad2 } from 'lucide-react'
import { useState } from 'react'

const inputClass =
    'mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-2 focus:outline-violet-400'

export default function ViewRateGame({ game, onBack, onSignOut })
{
    const [savedRating, setSavedRating] = useState(game.rating || 0)
    const [savedStatus, setSavedStatus] = useState(game.completionStatus || 'Not started')
    const [savedHours, setSavedHours] = useState(game.hours ?? 0)

    const [ratingInput, setRatingInput] = useState(game.rating > 0 ? String(game.rating) : '')
    const [completionStatus, setCompletionStatus] = useState(game.completionStatus || 'Not started')
    const [hoursInput, setHoursInput] = useState(String(game.hours ?? 0))

    const [pending, setPending] = useState(false)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    const sourceLabel = game.source === 'steam' ? 'Imported from Steam' : 'Manual entry'
    const isManual = game.source !== 'steam'
    const hasAchievements = game.achievements && typeof game.achievements.unlocked === 'number'

    async function handleSaveChanges(event)
    {
        event.preventDefault()
        setError('')
        setSuccess('')

        const payload = { completionStatus }

        // Validate hours
        const trimmedHours = hoursInput.trim()
        const numericHours = trimmedHours === '' ? 0 : Number(trimmedHours)
        if (Number.isNaN(numericHours) || numericHours < 0)
        {
            setError('Hours played must be 0 or greater.')
            return
        }
        payload.hours = numericHours

        // Validate rating only if the user typed something
        const trimmedRating = ratingInput.trim()
        if (trimmedRating !== '')
        {
            const numericRating = Number(trimmedRating)
            if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5)
            {
                setError('Rating must be a whole number between 1 and 5.')
                return
            }
            payload.rating = numericRating
        }

        setPending(true)
        try
        {
            const response = await fetch(`/api/library/${game._id}`,
            {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            const data = await response.json()

            if (!response.ok)
            {
                setError(data.error || 'Could not save changes.')
                return
            }

            if (payload.rating !== undefined)
            {
                setSavedRating(payload.rating)
            }
            setSavedStatus(payload.completionStatus)
            setSavedHours(payload.hours)
            setSuccess('Your progress and rating were saved and shown in your library.')
        }
        catch
        {
            setError('Could not reach the server. Please try again.')
        }
        finally
        {
            setPending(false)
        }
    }

    async function handleRemoveRating()
    {
        setError('')
        setSuccess('')
        setPending(true)

        try
        {
            const response = await fetch(`/api/library/${game._id}`,
            {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating: 0 }),
            })

            const data = await response.json()

            if (!response.ok)
            {
                setError(data.error || 'Could not remove rating.')
                return
            }

            setSavedRating(0)
            setRatingInput('')
            setSuccess('Your rating was removed.')
        }
        catch
        {
            setError('Could not reach the server. Please try again.')
        }
        finally
        {
            setPending(false)
        }
    }

    async function handleDeleteGame()
    {
        if (!window.confirm(`Delete "${game.gameName}" from your library?`))
        {
            return
        }

        setError('')
        setSuccess('')
        setPending(true)

        try
        {
            const response = await fetch(`/api/library/${game._id}`,
            {
                method: 'DELETE',
            })

            const data = await response.json()

            if (!response.ok)
            {
                setError(data.error || 'Could not delete game.')
                return
            }

            onBack()
        }
        catch
        {
            setError('Could not reach the server. Please try again.')
        }
        finally
        {
            setPending(false)
        }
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
                            <button type="button" onClick={onBack} className="text-white hover:text-violet-200">
                                My Library
                            </button>
                            <a href="/friend-profile.html" className="hover:text-violet-200">Friends</a>
                            <a href="/" className="hover:text-violet-200">Profile</a>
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

            <main className="mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-11">
                <section
                    className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-8"
                    aria-labelledby="game-details-heading"
                >
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                        {game.gameImage ? (
                            <img
                                src={game.gameImage}
                                alt=""
                                onError={(e) =>
                                {
                                    e.currentTarget.style.display = 'none'
                                }}
                                className="size-32 shrink-0 rounded-xl border border-slate-700 object-cover sm:size-36"
                            />
                        ) : (
                            <div className="grid size-32 shrink-0 place-items-center rounded-xl border border-slate-700 bg-slate-950 text-sm text-slate-500 sm:size-36">
                                Game cover
                            </div>
                        )}

                        <div className="min-w-0 space-y-2.5 pt-1">
                            <h1 id="game-details-heading" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                {game.gameName}
                            </h1>

                            <p className="text-sm text-slate-300">
                                {game.platform} &nbsp;|&nbsp; {savedStatus} &nbsp;|&nbsp; {sourceLabel}
                            </p>

                            <p className="text-sm text-slate-400">
                                Playtime: {savedHours} hours
                                {hasAchievements && (
                                    <> &nbsp;|&nbsp; Achievements: {game.achievements.unlocked} unlocked</>
                                )}
                            </p>

                            {savedRating > 0 && (
                                <p className="text-sm font-medium text-violet-300">
                                    Current rating: {savedRating} / 5
                                </p>
                            )}
                        </div>
                    </div>

                    <form noValidate onSubmit={handleSaveChanges} className="mt-8 space-y-5">
                        <div className="grid gap-5 sm:grid-cols-3">
                            <div>
                                <label htmlFor="ratingInput" className="text-sm font-medium text-slate-200">
                                    Your rating (1-5)
                                </label>
                                <input
                                    id="ratingInput"
                                    type="number"
                                    min="1"
                                    max="5"
                                    step="1"
                                    placeholder="1 - 5"
                                    value={ratingInput}
                                    onChange={(e) => setRatingInput(e.target.value)}
                                    disabled={pending}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label htmlFor="statusSelect" className="text-sm font-medium text-slate-200">
                                    Completion status
                                </label>
                                <select
                                    id="statusSelect"
                                    value={completionStatus}
                                    onChange={(e) => setCompletionStatus(e.target.value)}
                                    disabled={pending}
                                    className={inputClass}
                                >
                                    <option value="Not started">Not started</option>
                                    <option value="Backlog">Backlog</option>
                                    <option value="Playing">Playing</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="hoursInput" className="text-sm font-medium text-slate-200">
                                    Hours played
                                </label>
                                <input
                                    id="hoursInput"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={hoursInput}
                                    onChange={(e) => setHoursInput(e.target.value)}
                                    disabled={pending}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="submit"
                                disabled={pending}
                                className="rounded-lg bg-violet-300 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60"
                            >
                                {pending ? 'Saving…' : 'Save Changes'}
                            </button>

                            <button
                                type="button"
                                disabled={pending || savedRating === 0}
                                onClick={handleRemoveRating}
                                className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300 disabled:opacity-50"
                            >
                                Remove Rating
                            </button>
                        </div>

                        {isManual && (
                            <button
                                type="button"
                                disabled={pending}
                                onClick={handleDeleteGame}
                                className="ml-auto rounded-lg border border-rose-500/40 bg-rose-500/10 px-5 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-rose-400 disabled:opacity-50"
                            >
                                Delete Game
                            </button>
                        )}

                        {success && (
                            <div
                                role="status"
                                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
                            >
                                Success: {success}
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                            >
                                Error: {error}
                            </div>
                        )}
                    </form>
                </section>
            </main>
        </div>
    )
}