
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (form.password.length < 8) {
      setMessage('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          role: 'student',
        },
        emailRedirectTo: window.location.origin,
      },
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    if (data.session) {
  navigate('/student/profile')
  return
} else {
  setMessage(
    'Registration successful! Please verify your email, then log in to complete your student profile.'
  )
}

    setForm({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    })
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-logo">
        <span className="logo-icon">K</span>
        KURSONADA
      </Link>

      <section className="auth-card">
        <div className="auth-heading">
          <span className="auth-eyebrow">START YOUR JOURNEY</span>
          <h1>Create an account</h1>
          <p>
            Let's help you discover the college course that fits you.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a password"
            minLength="8"
            required
          />

          <label>Confirm Password</label>
          <input
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
            minLength="8"
            required
          />

          {message && (
            <p role="status" className="auth-message">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log In</Link>
        </p>

        <p className="auth-terms">
          By creating an account, you agree to our Terms and Privacy Policy.
        </p>
      </section>
    </main>
  )
}

export default Register
