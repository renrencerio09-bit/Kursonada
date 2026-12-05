
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from 'react-router-dom'

import Onboarding from './pages/student/Onboarding'
import Dashboard from './pages/student/Dashboard'
import NCAE from './pages/student/NCAE'
import StudentProfile from './pages/student/StudentProfile'
import Register from './pages/student/Register'
import Login from './pages/student/Login'
import ForgotPassword from './pages/student/ForgotPassword'
import NCAEReview from './pages/admin/NCAEReview'
import { supabase } from './services/supabase'

import './App.css'


function HomePage() {
  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="logo">
          <span className="logo-icon">K</span>
          <span>KURSONADA</span>
        </Link>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <div className="nav-actions">
          <Link to="/login">
            <button className="login-btn">Log In</button>
          </Link>
          <Link to="/register">
            <button className="signup-btn">Get Started</button>
          </Link>
        </div>
      </header>

      <main id="home" className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            YOUR FUTURE STARTS WITH THE RIGHT CHOICE
          </span>

          <h1>
            Find the college course
            <span> that fits you.</span>
          </h1>

          <p>
            Discover college programs that match your interests, skills,
            academic strengths, and career goals with KURSONADA.
          </p>

          <div className="hero-actions">
            <Link to="/register">
              <button className="primary-btn">
                Get Started <span>→</span>
              </button>
            </Link>
            <a href="#about">
              <button className="secondary-btn">Learn More</button>
            </a>
          </div>

          <div className="hero-note">
            <span className="note-dot"></span>
            Helping students make informed college decisions
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle circle-one"></div>
          <div className="visual-circle circle-two"></div>

          <div className="main-card">
            <div className="card-icon">✦</div>
            <span className="card-label">YOUR ACADEMIC JOURNEY</span>
            <h2>Explore your possibilities.</h2>
            <p>
              Your interests and strengths can lead to the right course.
            </p>

            <div className="course-preview">
              <div className="course-symbol">✧</div>
              <div>
                <strong>Discover your path</strong>
                <small>Personalized course recommendations</small>
              </div>
              <span className="arrow">→</span>
            </div>
          </div>

          <div className="floating-tag tag-top">
            Your interests matter ✨
          </div>
          <div className="floating-tag tag-bottom">
            Explore. Discover. Decide.
          </div>
        </div>
      </main>

      <section id="about" className="intro-section">
        <span>ABOUT KURSONADA</span>
        <h2>A clearer direction for your college journey.</h2>
        <p>
          KURSONADA helps Filipino students explore college programs
          based on their academic background, abilities, interests,
          and future career preferences.
        </p>
      </section>
    </div>
  )
}


function HomeRoute() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!active) return

      if (error) {
        setErrorMessage(error.message)
        setChecking(false)
        return
      }

      const user = data.session?.user

      if (!user) {
        setChecking(false)
        return
      }

      const role = user.app_metadata?.role

      if (role === 'admin') {
        navigate('/admin/ncae-review', { replace: true })
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('profile_completed')
        .eq('id', user.id)
        .maybeSingle()

      if (!active) return

      if (profileError) {
        setErrorMessage(profileError.message)
        setChecking(false)
        return
      }

      if (!profile || !profile.profile_completed) {
        navigate('/student/profile', { replace: true })
        return
      }

      const { data: preferences, error: preferencesError } = await supabase
        .from('student_preferences')
        .select('onboarding_completed')
        .eq('student_id', user.id)
        .maybeSingle()

      if (!active) return

      if (preferencesError) {
        setErrorMessage(preferencesError.message)
        setChecking(false)
        return
      }

      if (!preferences || !preferences.onboarding_completed) {
        navigate('/student/onboarding', { replace: true })
      } else {
        navigate('/student/dashboard', { replace: true })
      }
    }

    checkSession()

    return () => {
      active = false
    }
  }, [navigate])

  if (checking) {
    return (
      <div className="app">
        <main className="hero">
          <div className="hero-content">
            <h2>Welcome to KURSONADA</h2>
            <p>Checking your account...</p>
          </div>
        </main>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="app">
        <main className="hero">
          <div className="hero-content">
            <h2>Unable to open your account</h2>
            <p>{errorMessage}</p>
            <button
              className="primary-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </main>
      </div>
    )
  }

  return <HomePage />
}


function AdminRoute() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let active = true

    const checkAdmin = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (!active) return

      if (error || !data.user) {
        setStatus('unauthorized')
        return
      }

      if (data.user.app_metadata?.role !== 'admin') {
        setStatus('unauthorized')
        return
      }

      setStatus('allowed')
    }

    checkAdmin()

    return () => {
      active = false
    }
  }, [])

  if (status === 'checking') {
    return <p>Checking administrator access...</p>
  }

  if (status === 'unauthorized') {
    return (
      <div className="app">
        <main className="hero">
          <div className="hero-content">
            <h2>Access denied</h2>
            <p>This page is only available to authorized administrators.</p>
            <Link to="/login">
              <button className="primary-btn">Go to Login</button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return <NCAEReview />
}


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/student/ncae" element={<NCAE />} />
        <Route path="/student/dashboard" element={<Dashboard />} />
        <Route path="/student/onboarding" element={<Onboarding />} />

        <Route path="/admin/ncae-review" element={<AdminRoute />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
