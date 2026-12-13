import { ArrowLeft, Gamepad2, Plus } from 'lucide-react'
import { useState } from 'react'

const inputClass =
    'mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-2 focus:outline-violet-400'

export default function ManualEntry({ onCancel, onSignOut })
{
    const [gameName, setGameName] = useState('')
    const [platform, setPlatform] = useState('')
    const [hours, setHours] = useState('')
    const [completionStatus, setCompletionStatus] = useState('Not started')
    const [gameImage, setGameImage] = useState('')

    const [pending, setPending] = useState(false)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})

    function getInputClass(field)
    {
        if (fieldErrors[field])
        {
            return 'mt-2 w-full rounded-lg border border-rose-400 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-2 focus:outline-rose-400'
        }

        return inputClass
    }

    function handleCancel()
    {
        setGameName('')
        setPlatform('')
        setHours('')
        setCompletionStatus('Not started')
        setGameImage('')
        setError('')
        setSuccess('')
        setFieldErrors({})

        if (onCancel)
        {
            onCancel()
        }
    }

    async function handleSubmit(event)
    {
        event.preventDefault()
        setError('')
        setSuccess('')

        const nextErrors = {}

        if (!gameName.trim())
        {
            nextErrors.gameName = 'Game title is required.'
        }

        if (!platform)
        {
            nextErrors.platform = 'Platform is required.'
        }

        if (Object.keys(nextErrors).length > 0)
        {
            setFieldErrors(nextErrors)
            setError('Please fill in the highlighted required fields.')
            return
        }

        setFieldErrors({})
        setPending(true)
        try
        {
            const response = await fetch('/api/library',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(
                {
                    gameName: gameName.trim(),
                    platform,
                    hours: hours === '' ? 0 : Number(hours),
                    completionStatus,
                    gameImage: gameImage.trim(),
                }),
            })

            const data = await response.json()

            if (!response.ok)
            {
                setError(data.error || 'Could not save game.')
                return
            }

            setSuccess('Game added to My Library.')
            setGameName('')
            setPlatform('')
            setHours('')
            setCompletionStatus('Not started')
            setGameImage('')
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
                <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8 md:grid-cols-[auto_minmax(0,1fr)_auto] lg:px-12">
                    <a
                        href="/"
                        className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
                    >
                        <span className="grid size-10 place-items-center rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
                            <Gamepad2 className="size-5" aria-hidden="true" />
                        </span>
                        <span>GamingDB</span>
                    </a>

                    <nav aria-label="Primary" className="col-span-2 row-start-2 flex flex-wrap items-center gap-1 text-sm font-medium text-slate-300 md:col-span-1 md:col-start-2 md:row-start-1 md:ml-3">
                        <a href="/" className="rounded-md bg-violet-400/15 px-3 py-2 text-violet-100 focus-visible:outline-2 focus-visible:outline-violet-400">My Library</a>
                        <a href="/" className="rounded-md px-3 py-2 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-400">Friends</a>
                        <a href="/" className="rounded-md px-3 py-2 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-400">Profile</a>
                    </nav>

                    <button
                        type="button"
                        onClick={onSignOut}
                        className="col-start-2 row-start-1 rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 md:col-start-3"
                    >
                        Log out
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-5xl space-y-4 px-5 py-8 sm:px-8 sm:py-11 lg:px-12">
                <button type="button" onClick={handleCancel} disabled={pending} className="inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400 disabled:opacity-60">
                    <ArrowLeft className="size-4" aria-hidden="true" /> Back to My Library
                </button>
                <section
                    className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900"
                    aria-labelledby="add-game-heading"
                >
                    <div className="flex items-center gap-4 border-b border-slate-800 bg-linear-to-br from-violet-500/15 to-transparent p-5 sm:px-8">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-400/15 text-violet-200">
                            <Plus className="size-5" aria-hidden="true" />
                        </span>
                        <h1 id="add-game-heading" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Add a Game</h1>
                    </div>

                    <form noValidate onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-8">
                        <fieldset disabled={pending} className="min-w-0 space-y-6">
                            <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
                                <legend className="mb-3 text-sm font-semibold text-violet-200">Game details</legend>
                                <div>
                                    <label htmlFor="gameName" className="text-sm font-medium text-slate-200">
                                        Game title *
                                    </label>
                                    <input
                                        id="gameName"
                                        type="text"
                                        maxLength={120}
                                        placeholder="Enter title"
                                        value={gameName}
                                        onChange={(e) =>
                                        {
                                            setGameName(e.target.value)
                                            if (fieldErrors.gameName)
                                            {
                                                setFieldErrors((prev) => ({ ...prev, gameName: '' }))
                                            }
                                        }}
                                        aria-invalid={Boolean(fieldErrors.gameName)}
                                        className={getInputClass('gameName')}
                                    />
                                    {fieldErrors.gameName && (
                                        <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.gameName}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="platform" className="text-sm font-medium text-slate-200">
                                        Platform *
                                    </label>
                                    <select
                                        id="platform"
                                        value={platform}
                                        onChange={(e) =>
                                        {
                                            setPlatform(e.target.value)
                                            if (fieldErrors.platform)
                                            {
                                                setFieldErrors((prev) => ({ ...prev, platform: '' }))
                                            }
                                        }}
                                        aria-invalid={Boolean(fieldErrors.platform)}
                                        className={getInputClass('platform')}
                                    >
                                        <option value="">Choose platform</option>
                                        <option value="PC">PC</option>
                                        <option value="PlayStation">PlayStation</option>
                                        <option value="Xbox">Xbox</option>
                                        <option value="Nintendo Switch">Nintendo Switch</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    {fieldErrors.platform && (
                                        <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.platform}</p>
                                    )}
                                </div>
                            </fieldset>

                            <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
                                <legend className="mb-3 text-sm font-semibold text-violet-200">Optional details</legend>
                                <div>
                                    <label htmlFor="hours" className="text-sm font-medium text-slate-200">
                                        Hours played
                                    </label>
                                    <input
                                        id="hours"
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        placeholder="0"
                                        value={hours}
                                        onChange={(e) => setHours(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="completionStatus" className="text-sm font-medium text-slate-200">
                                        Completion status
                                    </label>
                                    <select
                                        id="completionStatus"
                                        value={completionStatus}
                                        onChange={(e) => setCompletionStatus(e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="Not started">Not started</option>
                                        <option value="Playing">Playing</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <label htmlFor="gameImage" className="text-sm font-medium text-slate-200">
                                        Cover image
                                    </label>
                                    <input
                                        id="gameImage"
                                        type="url"
                                        placeholder="Image URL (.jpg or .png)"
                                        value={gameImage}
                                        onChange={(e) => setGameImage(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </fieldset>
                        </fieldset>

                        <div className="flex flex-col gap-3 border-t border-slate-800 pt-4">
                            <div className="order-2 flex flex-wrap items-center gap-3">
                                <button
                                    type="submit"
                                    disabled={pending}
                                    className="rounded-lg bg-violet-300 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60"
                                >
                                    {pending ? 'Saving…' : 'Save Game'}
                                </button>
                                <button
                                    type="button"
                                    disabled={pending}
                                    onClick={handleCancel}
                                    className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300 disabled:opacity-60"
                                >
                                    Cancel
                                </button>
                            </div>

                            <div className="space-y-2 empty:hidden">
                                {success && (
                                    <div
                                        role="status"
                                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300"
                                    >
                                        Success: {success}
                                    </div>
                                )}
                                {error && (
                                    <div
                                        role="alert"
                                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300"
                                    >
                                        Error: {error}
                                    </div>
                                )}
                            </div>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    )
}