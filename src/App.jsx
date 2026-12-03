
import Onboarding from './pages/student/Onboarding'
import Dashboard from './pages/student/Dashboard'
import NCAE from './pages/student/NCAE'
import StudentProfile from './pages/student/StudentProfile'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Register from './pages/student/Register'
import Login from './pages/student/Login'
import ForgotPassword from './pages/student/ForgotPassword'
import './App.css'


function Home() {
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/student/ncae" element={<NCAE />} />
        <Route path="/student/dashboard" element={<Dashboard />} />
        <Route path="/student/onboarding" element={<Onboarding />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
