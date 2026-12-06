import { ArrowRight, CircleAlert, Flame, Gamepad2, Orbit, Sprout } from 'lucide-react'
import { useState } from 'react'

const sampleGames = [
  {
    title: 'Hades', platform: 'PC', progress: 'Playing', Icon: Flame,
    tile: 'border-orange-300/20 from-orange-500/30 to-rose-950 text-orange-200',
    badge: 'bg-violet-400/15 text-violet-200',
  },
  {
    title: 'Stardew Valley', platform: 'Nintendo Switch', progress: 'Completed', Icon: Sprout,
    tile: 'border-emerald-300/20 from-emerald-500/25 to-teal-950 text-emerald-200',
    badge: 'bg-emerald-400/15 text-emerald-200',
  },
  {
    title: 'Portal 2', platform: 'PC', progress: 'Not started', Icon: Orbit,
    tile: 'border-sky-300/20 from-sky-500/25 to-indigo-950 text-sky-200',
    badge: 'bg-slate-700/60 text-slate-300',
  },
]

const inputClass = 'mt-2 w-full rounded-lg border border-slate-600 bg-slate-950 px-3.5 py-2.5 text-white focus:border-violet-400 focus:outline-2 focus:outline-violet-400 aria-invalid:border-rose-400'
const authModes = [
  { value: 'signup', label: 'Create Account' },
  { value: 'login', label: 'Log In' },
]

function AccountForm({ mode, pending, error, createdUsername, onSubmit }) {
  const signingUp = mode === 'signup'
  const [fieldErrors, setFieldErrors] = useState({})

  function showFieldError(event) {
    event.preventDefault()
    const { name, validationMessage } = event.target
    setFieldErrors((previous) => ({ ...previous, [name]: validationMessage }))
    event.currentTarget.querySelector('input:invalid')?.focus()
  }

  function clearFieldError(event) {
    const { name } = event.target
    setFieldErrors((previous) => previous[name] ? { ...previous, [name]: '' } : previous)
  }

  function describedBy(name) {
    return [signingUp && `${name}-hint`, fieldErrors[name] && `${name}-error`]
      .filter(Boolean).join(' ') || undefined
  }

  return (
    <form method="post" aria-label={signingUp ? 'Create account' : 'Log in'} onSubmit={onSubmit} onInvalid={showFieldError} onInput={clearFieldError} className="space-y-4">
      <p role="status" className="text-sm text-emerald-200 empty:hidden">
        {createdUsername && `Account created for ${createdUsername}.`}
      </p>
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        <div>
          <label htmlFor="username" className="text-sm font-semibold text-slate-100">Username</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            pattern="[A-Za-z0-9_]{3,24}"
            defaultValue={createdUsername}
            required
            aria-invalid={Boolean(fieldErrors.username)}
            aria-describedby={describedBy('username')}
            className={inputClass}
          />
          {signingUp && <p id="username-hint" className="mt-1.5 text-xs text-slate-300">3–24 letters, numbers, or underscores.</p>}
          {fieldErrors.username && <p id="username-error" role="alert" className="mt-1.5 text-sm text-rose-300">{fieldErrors.username}</p>}
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-semibold text-slate-100">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            minLength={signingUp ? 15 : undefined}
            maxLength={128}
            required
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={describedBy('password')}
            className={inputClass}
          />
          {signingUp && <p id="password-hint" className="mt-1.5 text-xs text-slate-300">15–128 characters.</p>}
          {fieldErrors.password && <p id="password-error" role="alert" className="mt-1.5 text-sm text-rose-300">{fieldErrors.password}</p>}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-200">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-300 px-4 py-2.5 font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60">
        {pending ? (signingUp ? 'Creating account…' : 'Logging in…') : (signingUp ? 'Create Account' : 'Log In')}
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </form>
  )
}

export default function SignedOutHome({ mode, checkingSession, pending, error, createdUsername, onModeChange, onSubmit }) {
  return (
    <div className="min-h-svh bg-slate-950 text-slate-100 antialiased [color-scheme:dark]">
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8 lg:px-12">
          <span className="grid size-10 place-items-center rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
            <Gamepad2 className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white">GamingDB</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:px-12 lg:py-16">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Your games,<br />
            <span className="text-violet-300">all in one place.</span>
          </h1>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-300">Track your games, import from Steam, and see what friends are playing.</p>

          <section aria-label="Your GamingDB account" className="mt-7 max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
            {checkingSession ? (
              <p role="status" className="py-3 text-sm text-slate-300">Checking your session…</p>
            ) : (
              <>
                <div role="group" aria-label="Account options" className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                  {authModes.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={mode === value}
                      disabled={pending}
                      onClick={() => onModeChange(value)}
                      className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400 aria-pressed:bg-violet-400/15 aria-pressed:text-violet-100 disabled:opacity-60"
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <AccountForm key={mode} mode={mode} pending={pending} error={error} createdUsername={createdUsername} onSubmit={onSubmit} />
              </>
            )}
          </section>
        </div>

        <section aria-labelledby="sample-library-heading" className="min-w-0 overflow-hidden rounded-3xl border border-violet-300/15 bg-slate-900 bg-linear-to-br from-violet-500/10 via-slate-900 to-slate-900 p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-2.5">
            <Gamepad2 className="size-5 text-violet-300" aria-hidden="true" />
            <h2 id="sample-library-heading" className="text-lg font-bold tracking-tight text-white">Sample library</h2>
          </div>
          <ul className="space-y-2.5">
            {sampleGames.map(({ title, platform, progress, Icon, tile, badge }) => (
              <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-xl border border-slate-700/70 bg-slate-950/60 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-4">
                <span className={`row-span-2 grid size-12 place-items-center rounded-lg border bg-linear-to-br sm:row-span-1 sm:size-14 ${tile}`}>
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="wrap-break-word font-semibold text-white">{title}</h3>
                  <p className="mt-0.5 text-sm text-slate-400">{platform}</p>
                </div>
                <span className={`justify-self-start rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${badge}`}>{progress}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
