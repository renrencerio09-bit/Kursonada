
import { useState } from 'react'
import './Auth.css'

function ForgotPassword() {
  const [email, setEmail] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    alert('Password recovery interface ready! Email functionality will be connected later.')
  }

  return (
    <main className="auth-page">
      <a href="/" className="auth-logo">
        <span className="logo-icon">K</span>
        KURSONADA
      </a>

      <section className="auth-card">
        <div className="auth-heading">
          <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot Password?</h1>
          <p>Enter your registered email address to receive password reset instructions.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
            required
          />

          <button type="submit" className="auth-submit">
            Send Reset Instructions
          </button>
        </form>

        <p className="auth-switch">
          Remember your password? <a href="/login">Log In</a>
        </p>
      </section>
    </main>
  )
}

export default ForgotPassword
