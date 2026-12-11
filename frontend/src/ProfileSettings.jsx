import { ArrowLeft, Gamepad2, Globe, LockKeyhole, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'

const inputClass = 'mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-white focus:border-violet-400 focus:outline-2 focus:outline-violet-400'
const maxAvatarBytes = 1024 * 1024
const acceptedAvatarTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

export default function ProfileSettings({ onCancel, onSignOut }) {
  const [profile, setProfile] = useState({ username: '', bio: '', avatarUrl: '', profileVisibility: 'Friends-Only' })
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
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

  function handleAvatarUpload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    setNotice('')
    if (!acceptedAvatarTypes.includes(file.type)) {
      setError('Choose a PNG, JPEG, WebP, or GIF image.')
      return
    }
    if (file.size > maxAvatarBytes) {
      setError('Choose an image no larger than 1 MB.')
      return
    }

    setAvatarUploading(true)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError('Could not read that image. Please try another file.')
      } else {
        setProfile((current) => ({ ...current, avatarUrl: reader.result }))
      }
      setAvatarUploading(false)
    }
    reader.onerror = () => {
      setError('Could not read that image. Please try another file.')
      setAvatarUploading(false)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <a href="/" className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400">
            <span className="grid size-10 place-items-center rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
              <Gamepad2 className="size-5" aria-hidden="true" />
            </span>
            GamingDB
          </a>
          <button type="button" onClick={onSignOut} className="rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400">
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-5 py-8 sm:px-8 sm:py-11 lg:px-12">
        <button type="button" onClick={onCancel} className="inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Library
        </button>

        <div className="rounded-3xl border border-violet-300/15 bg-slate-900 bg-linear-to-br from-violet-500/15 to-slate-900 p-5 sm:p-7">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Edit profile</h1>
        </div>
        {loading ? (
          <p role="status" className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-300">Loading your profile…</p>
        ) : loadFailed ? (
          <div className="mt-5 space-y-4">
            <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>
            <button type="button" onClick={onCancel} className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300">
              Back to My Library
            </button>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <form onSubmit={handleSubmit} className="min-w-0 space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
              <div>
                <p className="text-sm font-semibold text-slate-200">Username</p>
                <p id="profile-username" className="mt-2 wrap-break-word rounded-lg border border-slate-800 bg-slate-950/45 px-3 py-2.5 text-slate-300">{profile.username}</p>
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
                <label htmlFor="profile-avatar-upload" className="font-medium">Upload avatar</label>
                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleAvatarUpload}
                  disabled={avatarUploading || saving}
                  className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-violet-300 file:px-3 file:py-1.5 file:font-semibold file:text-slate-950`}
                  aria-describedby="profile-avatar-hint"
                />
                <p id="profile-avatar-hint" className="mt-1 text-sm text-slate-400">PNG, JPEG, WebP, or GIF up to 1 MB. The image is saved with your profile.</p>
                <label htmlFor="profile-avatar-url" className="mt-3 block text-sm font-medium text-slate-300">Or use an image URL</label>
                <input
                  id="profile-avatar-url"
                  type="url"
                  inputMode="url"
                  autoCapitalize="none"
                  maxLength={2048}
                  pattern="https://.+"
                  placeholder="https://example.com/avatar.png"
                  value={profile.avatarUrl.startsWith('data:') ? '' : profile.avatarUrl}
                  onChange={(event) => setProfile({ ...profile, avatarUrl: event.target.value })}
                  className={inputClass}
                />
                {profile.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setProfile({ ...profile, avatarUrl: '' })}
                    className="mt-2 rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                  >
                    Remove avatar
                  </button>
                )}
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

              <div className="space-y-3 border-t border-slate-800 pt-4">
                {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}
                {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
                <button type="submit" disabled={saving || avatarUploading} className="rounded-lg bg-violet-300 px-4 py-2.5 font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60">
                  {avatarUploading ? 'Reading image…' : saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>

            <aside aria-labelledby="profile-preview-heading" className="min-w-0 space-y-4 rounded-2xl border border-violet-300/15 bg-slate-900 bg-linear-to-br from-violet-500/10 to-slate-900 p-5 sm:p-6">
              <h2 id="profile-preview-heading" className="text-lg font-semibold text-white">Profile preview</h2>
              <div className="flex items-center gap-3">
                <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
                  <UserRound className="size-8" aria-hidden="true" />
                  {profile.avatarUrl && <img key={profile.avatarUrl} src={profile.avatarUrl} alt="Avatar preview" onError={(event) => { event.currentTarget.hidden = true }} className="absolute inset-0 size-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <p className="wrap-break-word font-semibold text-white">{profile.username}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-slate-950/65 px-2.5 py-1 text-xs text-slate-300">
                    {profile.profileVisibility === 'Public' ? (
                      <><Globe className="size-3.5" aria-hidden="true" /> Public</>
                    ) : (
                      <><LockKeyhole className="size-3.5" aria-hidden="true" /> Friends only</>
                    )}
                  </p>
                </div>
              </div>
              {profile.bio && <p className="wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{profile.bio}</p>}
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
