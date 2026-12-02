import { ArrowLeft, Gamepad2, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'

const inputClass = 'mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-white focus:border-violet-400 focus:outline-2 focus:outline-violet-400'

export default function ProfileSettings({ onCancel, onSignOut }) {
  const [profile, setProfile] = useState({ username: '', bio: '', avatarUrl: '', profileVisibility: 'Friends-Only' })
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfile() {
      try {
        const response = await fetch('/api/profile', { signal: controller.signal })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not load your profile.')
        if (!controller.signal.aborted) setProfile(result)
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setLoadFailed(true)
          setError(loadError.message || 'Could not load your profile. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadProfile()
    return () => controller.abort()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bio: profile.bio,
          avatarUrl: profile.avatarUrl,
          profileVisibility: profile.profileVisibility,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not save your profile.')

      setProfile(result)
      setNotice('Profile saved.')
    } catch (saveError) {
      setError(saveError.message || 'Could not save your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <a href="/" className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400">
            <span className="grid size-8 place-items-center rounded-lg bg-violet-500/15 text-violet-300">
              <Gamepad2 className="size-5" aria-hidden="true" />
            </span>
            GamingDB
          </a>
          <button type="button" onClick={onSignOut} className="text-sm font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400">
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-7 sm:px-8 sm:py-11">
        <button type="button" onClick={onCancel} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Library
        </button>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Edit profile</h1>
          {loading ? (
            <p role="status" className="mt-6 text-sm text-slate-300">Loading your profile…</p>
          ) : loadFailed ? (
            <div className="mt-5 space-y-4">
              <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>
              <button type="button" onClick={onCancel} className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300">
                Back to My Library
              </button>
            </div>
          ) : (
            <>
              {error && <p role="alert" className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
              <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                <div>
                  <label htmlFor="profile-username" className="font-medium">Username</label>
                  <p id="profile-username" className="mt-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-300">{profile.username}</p>
                </div>

                <div>
                  <label htmlFor="profile-bio" className="font-medium">Bio</label>
                  <textarea
                    id="profile-bio"
                    value={profile.bio}
                    maxLength={1000}
                    rows={5}
                    onChange={(event) => setProfile({ ...profile, bio: event.target.value })}
                    className={inputClass}
                    aria-describedby="profile-bio-count"
                  />
                  <p id="profile-bio-count" className="mt-1 text-right text-xs text-slate-400">{profile.bio.length}/1000</p>
                </div>

                <div>
                  <label htmlFor="profile-avatar" className="font-medium">Avatar URL</label>
                  <input
                    id="profile-avatar"
                    type="url"
                    inputMode="url"
                    autoCapitalize="none"
                    maxLength={2048}
                    pattern="https://.+"
                    placeholder="https://example.com/avatar.png"
                    value={profile.avatarUrl}
                    onChange={(event) => setProfile({ ...profile, avatarUrl: event.target.value })}
                    className={inputClass}
                    aria-describedby="profile-avatar-hint"
                  />
                  <p id="profile-avatar-hint" className="mt-1 text-sm text-slate-400">Use a secure HTTPS image URL. Leave blank to remove your avatar.</p>
                </div>

                <div>
                  <label htmlFor="profile-visibility" className="font-medium">Profile visibility</label>
                  <select
                    id="profile-visibility"
                    value={profile.profileVisibility}
                    onChange={(event) => setProfile({ ...profile, profileVisibility: event.target.value })}
                    className={inputClass}
                    aria-describedby="profile-visibility-hint"
                  >
                    <option value="Friends-Only">Friends only</option>
                    <option value="Public">Public</option>
                  </select>
                  <p id="profile-visibility-hint" className="mt-1 text-sm text-slate-400">
                    {profile.profileVisibility === 'Public'
                      ? 'Anyone can view your profile and game library.'
                      : 'Only accepted friends can view your profile and game library.'}
                  </p>
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
                    <UserRound className="size-7" aria-hidden="true" />
                    {profile.avatarUrl && <img key={profile.avatarUrl} src={profile.avatarUrl} alt="Avatar preview" onError={(event) => { event.currentTarget.hidden = true }} className="absolute inset-0 size-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-white">{profile.username}</p>
                    <p className="text-sm text-slate-400">Profile preview</p>
                  </div>
                </div>

                {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
                <button type="submit" disabled={saving} className="rounded-lg bg-violet-300 px-4 py-2.5 font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60">
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
