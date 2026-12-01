import { useState } from 'react'

const inputClass = 'mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-white focus:border-violet-400 focus:outline-2 focus:outline-violet-400'
const linkButtonClass = 'text-violet-300 underline underline-offset-4 hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-violet-300 disabled:opacity-60'

function formatHours(hours) {
  return hours === 0 ? 'Never played' : `${hours} hrs`
}

export default function SteamTester() {
  const [steamId, setSteamId] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [library, setLibrary] = useState(null)
  const [reviews, setReviews] = useState({}) // appId -> { loading, review, error }
  const [selected, setSelected] = useState(() => new Set())
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  async function handleImport(event) {
    event.preventDefault()
    const id = steamId.trim()

    setPending(true)
    setError('')
    setLibrary(null)
    setReviews({})
    setSelected(new Set())
    setSaveError('')
    setSaveMessage('')

    try {
      const response = await fetch(`/api/steam/library/${encodeURIComponent(id)}`)
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || 'Could not import the library.')
        return
      }
      setLibrary({ ...result, importedFor: id })
    } catch {
      setError('Could not reach the Steam route. Is the backend running and mounted at /api/steam?')
    } finally {
      setPending(false)
    }
  }

  async function loadReview(appId) {
    setReviews((current) => ({ ...current, [appId]: { loading: true } }))

    try {
      const response = await fetch(`/api/steam/game/${library.importedFor}/${appId}`)
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Request failed')
      setReviews((current) => ({ ...current, [appId]: { review: result.game.review } }))
    } catch (err) {
      setReviews((current) => ({ ...current, [appId]: { error: err.message } }))
    }
  }

  function toggleGame(appId) {
    setSaveMessage('')
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(appId)) next.delete(appId)
      else next.add(appId)
      return next
    })
  }

  function selectAll() {
    setSaveMessage('')
    setSelected(new Set(library.games.map((game) => game.appId)))
  }

  function clearSelection() {
    setSelected(new Set())
  }

  async function handleSave() {
    setSaving(true)
    setSaveError('')
    setSaveMessage('')

    try {
      const response = await fetch('/api/steam/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ steamId: library.importedFor, appIds: [...selected] }),
      })
      const result = await response.json()
      if (!response.ok) {
        setSaveError(result.error || 'Could not add the games. Please try again.')
        return
      }

      const skipped = result.skipped
        ? ` ${result.skipped} ${result.skipped === 1 ? 'was' : 'were'} already on your profile.`
        : ''
      setSaveMessage(`Added ${result.added} ${result.added === 1 ? 'game' : 'games'} to your profile.${skipped}`)
      setSelected(new Set())
    } catch {
      setSaveError('Could not reach the server. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-8 border-t border-slate-800 pt-6">
      <h2 className="mb-1 text-xl font-bold">Import your Steam library</h2>
      <p className="mb-5 text-sm text-slate-300">
        Your Steam profile and game details must be public. Large libraries can take a minute.
      </p>

      <form onSubmit={handleImport} className="space-y-5">
        <div>
          <label htmlFor="steamId" className="font-medium">SteamID64</label>
          <input
            id="steamId"
            name="steamId"
            inputMode="numeric"
            pattern="\d{17}"
            placeholder="76561198000000000"
            spellCheck={false}
            value={steamId}
            onChange={(event) => setSteamId(event.target.value)}
            disabled={pending}
            required
            className={inputClass}
          />
          <p className="mt-1.5 text-sm text-slate-300">17 digits.</p>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-violet-300 px-4 py-2.5 font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60"
        >
          {pending ? 'Importing games…' : 'Import all games'}
        </button>
      </form>

      {error && <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>}

      {library && (
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-3">
            {library.avatar && <img src={library.avatar} alt="" className="size-10 rounded-lg" />}
            <p className="min-w-0 break-words text-sm">
              Found <strong>{library.gameCount}</strong> games for{' '}
              <a href={library.profileUrl} target="_blank" rel="noreferrer" className="text-violet-300 underline underline-offset-4">
                {library.username}
              </a>
              . Check the ones you want on your profile.
            </p>
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <button type="button" onClick={selectAll} disabled={saving} className={linkButtonClass}>Select all</button>
            <button type="button" onClick={clearSelection} disabled={saving || selected.size === 0} className={linkButtonClass}>Clear</button>
            <span className="text-slate-300" aria-live="polite">{selected.size} selected</span>
          </div>

          <ul className="max-h-[32rem] divide-y divide-slate-800 overflow-y-auto rounded-lg border border-slate-700 bg-slate-950">
            {library.games.map((game) => {
              const entry = reviews[game.appId]
              const achievements = game.achievements
              const checkboxId = `game-${game.appId}`
              return (
                <li key={game.appId} className="flex gap-3 p-3">
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={selected.has(game.appId)}
                    onChange={() => toggleGame(game.appId)}
                    disabled={saving}
                    className="mt-1 size-5 shrink-0 accent-violet-400"
                  />
                  {game.iconUrl
                    ? <img src={game.iconUrl} alt="" loading="lazy" className="size-10 shrink-0 rounded" />
                    : <div className="size-10 shrink-0 rounded bg-slate-800" aria-hidden="true" />}
                  <div className="min-w-0 flex-1 text-sm">
                    <label htmlFor={checkboxId} className="block cursor-pointer break-words font-semibold">{game.name}</label>
                    <p className="text-slate-300">
                      {formatHours(game.playtimeHours)} · AppID {game.appId}
                    </p>
                    <p className="text-slate-300">
                      {achievements
                        ? `Achievements: ${achievements.unlocked}/${achievements.total} (${achievements.percentage ?? 0}%)`
                        : `Achievements: ${game.achievementsError || 'unavailable'}`}
                    </p>

                    {entry?.loading && <p className="mt-1 text-slate-300">Looking for review…</p>}
                    {entry?.error && <p className="mt-1 text-rose-300">{entry.error}</p>}
                    {entry && !entry.loading && !entry.error && (
                      entry.review ? (
                        <div className="mt-1">
                          <p className={entry.review.recommended ? 'text-emerald-300' : 'text-rose-300'}>
                            {entry.review.rating} review
                          </p>
                          <p className="line-clamp-3 text-slate-300">{entry.review.text}</p>
                        </div>
                      ) : (
                        <p className="mt-1 text-slate-300">No review found.</p>
                      )
                    )}
                    {!entry && (
                      <button type="button" onClick={() => loadReview(game.appId)} className={`mt-1 ${linkButtonClass}`}>
                        Check for review
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || selected.size === 0}
            className="mt-4 rounded-lg bg-violet-300 px-4 py-2.5 font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60"
          >
            {saving
              ? 'Adding games…'
              : selected.size === 0
                ? 'Select games to add'
                : `Add ${selected.size} ${selected.size === 1 ? 'game' : 'games'} to my profile`}
          </button>

          {saveError && <p role="alert" className="mt-3 text-sm text-rose-300">{saveError}</p>}
          {saveMessage && <p role="status" className="mt-3 text-sm text-emerald-300">{saveMessage}</p>}
        </div>
      )}
    </div>
  )
}
