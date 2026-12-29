import { useState, type FormEvent } from 'react'
import { BrandMark } from '../components/SiteHeader'
import useAuth from '../auth/useAuth'
import {
  isSupabaseConfigured,
  supabaseConfigurationError,
  testSupabaseConnection,
} from '../lib/supabase'

export type TherapistAccessMode = 'login' | 'register' | 'recover'

function SupabaseConnectionCheck() {
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  const checkConnection = async () => {
    setChecking(true)
    setResult('')
    setError('')
    try {
      setResult(await testSupabaseConnection())
    } catch (connectionError) {
      setError(
        connectionError instanceof Error
          ? connectionError.message
          : 'The Supabase connection check failed.',
      )
    } finally {
      setChecking(false)
    }
  }

  return (
    <details className="supabase-diagnostics">
      <summary>Connection diagnostics</summary>
      <section
        aria-labelledby="supabase-check-title"
        className="supabase-connection-check"
      >
        <h2 id="supabase-check-title">Supabase connection</h2>
        <p>
          {isSupabaseConfigured
            ? 'Configuration values are present.'
            : supabaseConfigurationError}
        </p>
        <button
          className="portal-secondary-button"
          disabled={!isSupabaseConfigured || checking}
          onClick={() => void checkConnection()}
          type="button"
        >
          {checking ? 'Checking…' : 'Test Supabase connection'}
        </button>
        {result && (
          <p aria-live="polite" className="supabase-check-success" role="status">
            {result}
          </p>
        )}
        {error && (
          <p aria-live="polite" className="supabase-check-error" role="alert">
            {error}
          </p>
        )}
        <small>
          This only checks whether Supabase Auth responds. It does not test
          database policies or make the application production-secure.
        </small>
      </section>
    </details>
  )
}

function currentHashParams() {
  return new URLSearchParams(window.location.hash.split('?')[1] ?? '')
}

export default function TherapistAccessPage({
  mode,
}: {
  mode: TherapistAccessMode
}) {
  const {
    passwordRecovery,
    requestPasswordReset,
    signIn,
    signUp,
    updatePassword,
  } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const params = currentHashParams()
  const isPasswordRecovery =
    mode === 'recover' &&
    (passwordRecovery || params.get('reset') === '1')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (mode === 'register') {
        if (password !== confirmPassword) {
          throw new Error('The passwords do not match.')
        }
        const signedIn = await signUp(email, password, displayName)
        if (signedIn) {
          window.location.hash = '#therapist/overview'
        } else {
          setNotice(
            'Your account was created. Check your email to confirm the address before signing in.',
          )
        }
      } else if (mode === 'login') {
        await signIn(email, password)
        window.location.hash =
          params.get('next') === 'admin'
            ? '#admin/overview'
            : '#therapist/overview'
      } else if (isPasswordRecovery) {
        if (password !== confirmPassword) {
          throw new Error('The passwords do not match.')
        }
        await updatePassword(password)
        window.location.hash = '#therapist/login?updated=1'
      } else {
        await requestPasswordReset(email)
        setNotice(
          'If an account exists for that email, a password reset link will be sent.',
        )
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'The request could not be completed. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  const title = isPasswordRecovery
    ? 'Choose a new password'
    : mode === 'login'
      ? 'Welcome back'
      : mode === 'register'
        ? 'Create an account'
        : 'Recover account access'
  const description = isPasswordRecovery
    ? 'Choose a new password for your account.'
    : mode === 'login'
      ? 'Sign in to continue to your account workspace.'
      : mode === 'register'
        ? 'Create an account with your email and a password.'
        : 'We’ll email you a reset link. Open it in this same browser profile.'
  const action = isPasswordRecovery
    ? 'Update password'
    : mode === 'login'
      ? 'Sign in'
      : mode === 'register'
        ? 'Create account'
        : 'Send reset link'

  return (
    <section className="therapist-access-page">
      <a className="brand therapist-access-brand" href="#home">
        <BrandMark />
        <span>Playful Pathways</span>
      </a>
      <div className="therapist-access-card">
        <p className="eyebrow">Therapist workspace</p>
        <h1>{title}</h1>
        <p className="access-description">{description}</p>

        {!isSupabaseConfigured && (
          <div className="auth-form-message auth-form-error" role="alert">
            {import.meta.env.DEV
              ? supabaseConfigurationError
              : 'Accounts aren’t switched on for this site yet.'}{' '}
            You don’t need one to use the activities or run a session.{' '}
            <a href="#library">Go to the library</a>
          </div>
        )}
        {params.get('confirmed') === '1' && mode === 'login' && (
          <div className="auth-form-message" role="status">
            Email confirmed. You can now sign in.
          </div>
        )}
        {params.get('updated') === '1' && mode === 'login' && (
          <div className="auth-form-message" role="status">
            Your password has been updated. Sign in with the new password.
          </div>
        )}
        {notice && (
          <div className="auth-form-message" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div className="auth-form-message auth-form-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={(event) => void handleSubmit(event)}>
          {mode === 'register' && (
            <label>
              Name
              <input
                autoComplete="name"
                maxLength={120}
                onChange={(event) => setDisplayName(event.target.value)}
                required
                type="text"
                value={displayName}
              />
            </label>
          )}
          {!(isPasswordRecovery) && (
            <label>
              Email
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
          )}
          {mode !== 'recover' && !isPasswordRecovery && (
            <label>
              Password
              <input
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
          )}
          {(mode === 'register' || isPasswordRecovery) && (
            <>
              {isPasswordRecovery && (
                <label>
                  New password
                  <input
                    autoComplete="new-password"
                    minLength={8}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    type="password"
                    value={password}
                  />
                </label>
              )}
              <label>
                Confirm password
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  type="password"
                  value={confirmPassword}
                />
              </label>
            </>
          )}
          {mode === 'register' && (
            <p className="auth-role-note">
              New accounts receive standard user access. Administrator
              permissions are assigned only by the platform owner.
            </p>
          )}
          <button
            className="access-submit-button"
            disabled={busy || !isSupabaseConfigured}
            type="submit"
          >
            {busy ? 'Please wait…' : action}
          </button>
        </form>

        {!isPasswordRecovery && (
          <div className="access-mode-links">
            {mode !== 'login' && <a href="#therapist/login">Sign in</a>}
            {mode !== 'register' && (
              <a href="#therapist/register">Create account</a>
            )}
            {mode !== 'recover' && (
              <a href="#therapist/recover">Forgot password?</a>
            )}
          </div>
        )}
        {import.meta.env.DEV && <SupabaseConnectionCheck />}
      </div>
    </section>
  )
}
