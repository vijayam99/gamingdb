import { Gamepad2 } from 'lucide-react'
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

    function handleCancel()
    {
        setGameName('')
        setPlatform('')
        setHours('')
        setCompletionStatus('Not started')
        setGameImage('')
        setError('')
        setSuccess('')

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

        if (!gameName.trim() || !platform)
        {
            setError('Enter title and platform.')
            return
        }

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
                            <a href="/" className="hover:text-violet-200">Friends</a>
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
                    aria-labelledby="add-game-heading"
                >
                    <h1 id="add-game-heading" className="mb-6 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Add a Game
                    </h1>

                    <form noValidate onSubmit={handleSubmit} className="space-y-5">
                        <fieldset disabled={pending} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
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
                                        onChange={(e) => setGameName(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="platform" className="text-sm font-medium text-slate-200">
                                        Platform *
                                    </label>
                                    <select
                                        id="platform"
                                        value={platform}
                                        onChange={(e) => setPlatform(e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Choose platform</option>
                                        <option value="PC">PC</option>
                                        <option value="PlayStation">PlayStation</option>
                                        <option value="Xbox">Xbox</option>
                                        <option value="Nintendo Switch">Nintendo Switch</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="hours" className="text-sm font-medium text-slate-200">
                                        Hours played (optional)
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
                                        Completion status (optional)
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
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="gameImage" className="text-sm font-medium text-slate-200">
                                        Cover image (optional)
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
                            </div>
                        </fieldset>

                        <div className="grid items-start gap-5 pt-2 sm:grid-cols-2">
                            <div className="flex flex-wrap items-center gap-3">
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

                            <div className="space-y-2">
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