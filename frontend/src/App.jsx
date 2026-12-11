import { useEffect, useState } from 'react'
import GameLibrary from './GameLibrary'
import ManualEntry from './ManualEntry'
import ProfileSettings from './ProfileSettings'
import SteamImport from './SteamImport'
import ViewRateGame from './ViewRateGame'
import Friends from './Friends'
import SignedOutHome from './SignedOutHome'

export default function App() {
  const [mode, setMode] = useState('signup')
  const [checkingSession, setCheckingSession] = useState(true)
  const [signedInUsername, setSignedInUsername] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [createdUsername, setCreatedUsername] = useState('')
  const [view, setView] = useState(() =>
    new URLSearchParams(window.location.search).get('view') === 'friends' ? 'friends' : 'library'
  )
  const [selectedGame, setSelectedGame] = useState(null)
  const signingUp = mode === 'signup'

  useEffect(() => {
    const controller = new AbortController()

    async function restoreSession() {
      try {
        const response = await fetch('/api/session', { signal: controller.signal })
        if (response.status === 401) return
        if (!response.ok) throw new Error('Session check failed')

        const { username } = await response.json()
        if (!controller.signal.aborted) setSignedInUsername(username)
      } catch {
        if (!controller.signal.aborted) setError('Could not check your session. Please try again.')
      } finally {
        if (!controller.signal.aborted) setCheckingSession(false)
      }
    }

    restoreSession()
    return () => controller.abort()
  }, [])

  function switchMode(nextMode) {
    setError('')
    setCreatedUsername('')
    setMode(nextMode)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    setPending(true)
    setError('')

    try {
      const response = await fetch(signingUp ? '/api/signup' : '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fields.get('username'), password: fields.get('password') }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error || 'Could not complete the request. Please try again.')
        return
      }

      form.reset()
      if (signingUp) {
        setCreatedUsername(result.username)
        setMode('login')
      } else {
        setSignedInUsername(result.username)
        setCreatedUsername('')
      }
    } catch {
      setError('Could not reach the account service. Please try again.')
    } finally {
      setPending(false)
    }
  }

  async function handleSignOut() {
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/session', { method: 'DELETE' })
      if (!response.ok) throw new Error('Sign-out failed')

      setSignedInUsername('')
      setMode('login')
      // Vijayam Gupta: Start the next sign-in at My Library.
      setView('library')
    } catch {
      setError('Could not sign you out. Please try again.')
    } finally {
      setPending(false)
    }
  }

  // Vijayam Gupta: Keep the library as the signed-in home and open Steam import from it.
  if (signedInUsername) {
    if (view === 'profile-edit') {
      return (
        <ProfileSettings
          onCancel={() => setView('library')}
          onSignOut={handleSignOut}
        />
      )
    }

    if (view === 'add-game')
    {
      return (
        <ManualEntry
          onCancel={() => setView('library')}
          onSignOut={handleSignOut}
        />
      )
    }

    if (view === 'steam-import')
    {
      return (
        <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
          <main className="mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-11">
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-8">
              <button
                type="button"
                onClick={() => setView('library')}
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
              >
                ← Back to My Library
              </button>

              <SteamImport />
            </section>
          </main>
        </div>
      )
    }

    if (view === 'friends') {
      return (
        <Friends
          onLibrary={() => setView('library')}
          onEditProfile={() => setView('profile-edit')}
          onSignOut={handleSignOut}
        />
      )
    }
    if (view === 'view-game' && selectedGame) {
      return (
        <ViewRateGame
          game={selectedGame}
          onBack={() =>
          {
            setSelectedGame(null)
            setView('library')
          }}
          onSignOut={handleSignOut}
        />
      )
    }

    return (
      <GameLibrary
        onAddManual={() => setView('add-game')}
        onImportSteam={() => setView('steam-import')}
        onEditProfile={() => setView('profile-edit')}
        onFriends={() => setView('friends')}
        onViewGame={(game) =>
        {
          setSelectedGame(game)
          setView('view-game')
        }}
        onSignOut={handleSignOut}
      />
    )
  }

  return (
    <SignedOutHome
      mode={mode}
      checkingSession={checkingSession}
      pending={pending}
      error={error}
      createdUsername={createdUsername}
      onModeChange={switchMode}
      onSubmit={handleSubmit}
    />
  )
}
