import { ArrowLeft, Gamepad2, LibraryBig, LockKeyhole, Star, UserRound } from 'lucide-react'

export default function FriendProfile({ username = 'Friend profile', bio, avatarUrl, games, libraryRestricted = false, message, friends = [], onFriendChange, signedIn = true }) {
  const LibraryNoticeIcon = libraryRestricted ? LockKeyhole : LibraryBig
  const selectedFriend = friends.some((friend) => friend.username === username) ? username : ''

  return (
    <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-4xl px-4 py-3.5 sm:px-8">
          <a href="/" className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400">
            <span className="grid size-8 place-items-center rounded-lg bg-violet-500/15 text-violet-300">
              <Gamepad2 className="size-5" aria-hidden="true" />
            </span>
            <span>GamingDB</span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-11">
        {/* Vijayam Gupta: Send guests to account access and keep the signed-in Friends link. */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href={signedIn ? '/?view=friends' : '/'}
            className="inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
          >
            {signedIn && <ArrowLeft className="size-4" aria-hidden="true" />}
            {signedIn ? 'Back to Friends' : 'Sign in or create an account'}
          </a>
          {/* Vijayam Gupta: Select an accepted friend without adding edit controls. */}
          {(friends.length > 1 || (friends.length === 1 && !selectedFriend)) && (
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="friend-select" className="text-sm font-medium text-slate-300">View friend</label>
              <select id="friend-select" value={selectedFriend} onChange={(event) => onFriendChange(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-2 focus-visible:outline-violet-400">
                <option value="" disabled>Choose a friend</option>
                {friends.map((friend) => <option key={friend.id} value={friend.username}>{friend.username}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-violet-300/15 bg-slate-900 bg-linear-to-br from-violet-500/15 to-transparent p-5 sm:p-8">
          <div className="flex items-start gap-4 sm:gap-5">
            <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200 sm:size-16">
              <UserRound className="size-6 sm:size-8" aria-hidden="true" />
              {avatarUrl && <img src={avatarUrl} alt="" onError={(event) => { event.currentTarget.hidden = true }} className="absolute inset-0 size-full object-cover" />}
            </div>
            <div className="min-w-0">
              <h1 className="wrap-break-word text-3xl font-bold tracking-tight text-white sm:text-4xl">{username}</h1>
              {bio && <p className="mt-2 wrap-break-word leading-relaxed text-slate-300">{bio}</p>}
              {message && <p role="status" className="mt-2 leading-relaxed text-slate-300">{message}</p>}
            </div>
          </div>
        </div>

        {(libraryRestricted || games) && (
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900" aria-labelledby="shared-library-heading">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-800 px-4 py-4 sm:px-6">
              <h2 id="shared-library-heading" className="flex items-center gap-2.5 text-base font-semibold text-white sm:text-lg">
                <LibraryBig className="size-4 text-violet-300 sm:size-5" aria-hidden="true" />
                Shared library
              </h2>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300">
                <LockKeyhole className="size-3" aria-hidden="true" />
                {libraryRestricted ? 'Friends-Only' : 'Read-only'}
              </p>
            </div>

            {libraryRestricted || games.length === 0 ? (
              <div className="grid justify-items-center gap-3 px-4 py-10 text-center sm:py-12">
                <LibraryNoticeIcon className="size-6 text-slate-500" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-300">
                  {libraryRestricted ? 'This library is only visible to friends.' : 'No shared games yet.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {games.map((game) => (
                  <li key={game.id} className="grid gap-3 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] lg:items-center lg:gap-6">
                    <h3 className="wrap-break-word text-base font-semibold text-white">{game.title}</h3>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                      <div className="min-w-0">
                        <dt className="text-xs text-slate-400">Platform</dt>
                        <dd className="mt-1 wrap-break-word text-sm text-slate-200">{game.platform}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-xs text-slate-400">Progress</dt>
                        <dd className="mt-1 wrap-break-word text-sm text-slate-200">{game.progress}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-400">Rating</dt>
                        <dd className="mt-1 flex items-center gap-1 text-sm font-semibold whitespace-nowrap text-violet-200 tabular-nums">
                          {game.rating ? (
                            <>
                              <Star className="size-3.5 shrink-0 fill-violet-300 text-violet-300" aria-hidden="true" />
                              {game.rating} / 5
                            </>
                          ) : 'Not rated'}
                        </dd>
                      </div>
                      {/* Vijayam Gupta: Show live Steam achievements when available for this entry. */}
                      {game.achievements !== undefined && (
                        <div className="min-w-0">
                          <dt className="text-xs text-slate-400">Achievements</dt>
                          <dd className="mt-1 wrap-break-word text-sm text-slate-200">
                            {game.achievements
                              ? `${game.achievements.unlocked} / ${game.achievements.total} unlocked`
                              : 'Not available'}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
