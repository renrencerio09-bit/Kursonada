
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    const user = data.user

    if (!user.email_confirmed_at) {
      await supabase.auth.signOut()
      setMessage('Please verify your email before logging in.')
      setLoading(false)
      return
    }

    // Check student profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('profile_completed')
      .eq('id', user.id)
      .maybeSingle()

    if (profileError) {
      setMessage(profileError.message)
      setLoading(false)
      return
    }

    if (!profile || !profile.profile_completed) {
      setLoading(false)
      navigate('/student/profile')
      return
    }

    // Check four onboarding sections
    const { data: preferences, error: preferencesError } = await supabase
      .from('student_preferences')
      .select('onboarding_completed')
      .eq('student_id', user.id)
      .maybeSingle()

    if (preferencesError) {
      setMessage(preferencesError.message)
      setLoading(false)
      return
    }

    setLoading(false)

    if (!preferences || !preferences.onboarding_completed) {
      navigate('/student/onboarding')
    } else {
      navigate('/student/dashboard')
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-logo">
        <span className="logo-icon">K</span>
        KURSONADA
      </Link>

      <section className="auth-card">
        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Log in to your account</h1>
          <p>Continue your journey toward finding the right college course.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <div className="forgot-link">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          {message && <p role="alert">{message}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Checking Account...' : 'Log In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create Account</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
