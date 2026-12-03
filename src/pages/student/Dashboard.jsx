
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

function Dashboard() {
  const [profile, setProfile] = useState(null)
  const [ncae, setNcae] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        navigate('/login')
        return
      }

      const [profileResult, ncaeResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle(),

        supabase
          .from('ncae_submissions')
          .select('status, submitted_at')
          .eq('student_id', user.id)
          .order('submitted_at', { ascending: false })
          .limit(1)
          .maybeSingle()
      ])

      if (profileResult.error) {
        setError(profileResult.error.message)
      } else {
        setProfile(profileResult.data)
      }

      if (ncaeResult.error) {
        setError(ncaeResult.error.message)
      } else {
        setNcae(ncaeResult.data)
      }

      setLoading(false)
    }

    loadDashboard()
  }, [navigate])

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setError(error.message)
      return
    }

    navigate('/login')
  }

  if (loading) {
    return <main className="portal-loading">Getting your space ready...</main>
  }

  if (error) {
    return <main className="portal-loading">Something went wrong: {error}</main>
  }

  const studentName = profile?.full_name || 'Student'
  const firstName = studentName.trim().split(' ')[0]
  const profileComplete = Boolean(profile?.profile_completed)

  const ncaeStatus = {
    pending_review: 'Under review',
    needs_further_review: 'Needs attention',
    approved: 'Reviewed',
    rejected: 'Not approved'
  }

  const ncaeLabel = ncae
    ? ncaeStatus[ncae.status] || 'Submitted'
    : 'Not submitted'

  const nextAction = !profileComplete
    ? {
        eyebrow: 'YOUR FIRST STEP',
        title: 'Let’s get to know you.',
        description: 'Complete your student profile so your academic background can be part of your course recommendations.',
        button: 'Complete my profile',
        to: '/student/profile',
        number: '01'
      }
    : !ncae || ncae.status === 'rejected'
      ? {
          eyebrow: 'YOUR NEXT STEP',
          title: 'Add your NCAE results.',
          description: 'Submit your NCAE certificate to continue preparing your course profile.',
          button: 'Go to NCAE results',
          to: '/student/ncae',
          number: '02'
        }
      : ncae.status === 'needs_further_review'
        ? {
            eyebrow: 'ACTION NEEDED',
            title: 'Check your NCAE submission.',
            description: 'Your submission needs further review. Visit the NCAE page for the next steps.',
            button: 'Review submission',
            to: '/student/ncae',
            number: '02'
          }
        : {
            eyebrow: 'YOU’RE MAKING PROGRESS',
            title: 'Your course journey is taking shape.',
            description: 'Your profile and NCAE submission are in place. The next stage is the student questionnaire.',
            button: 'View my profile',
            to: '/student/profile',
            number: '03'
          }

  return (
    <div className="kursonada-shell">
      <aside className="kursonada-sidebar">
        <Link to="/" className="kursonada-brand">
          <span className="brand-mark">K.</span>
          <span className="brand-name">KURSONADA</span>
        </Link>

        <div className="side-nav">
          <p className="side-caption">YOUR SPACE</p>

          <Link to="/student/dashboard" className="side-link side-link-active">
            <span className="side-link-icon">⌂</span>
            Overview
          </Link>

          <Link to="/student/profile" className="side-link">
            <span className="side-link-icon">◯</span>
            My profile
          </Link>

          <Link to="/student/ncae" className="side-link">
            <span className="side-link-icon">▤</span>
            NCAE results
          </Link>

          <div className="side-link side-link-muted">
            <span className="side-link-icon">✳</span>
            Questionnaire
            <span className="side-soon">Soon</span>
          </div>

          <div className="side-link side-link-muted">
            <span className="side-link-icon">↗</span>
            Recommendations
            <span className="side-soon">Soon</span>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-spark">✳</span>
            <p>Your future is not a race. Take it one step at a time.</p>
          </div>

          <button className="side-link logout-button" onClick={handleLogout}>
            <span className="side-link-icon">↪</span>
            Log out
          </button>
        </div>
      </aside>

      <main className="kursonada-main">
        <header className="kursonada-topbar">
          <span className="topbar-context">STUDENT SPACE <span>/</span> OVERVIEW</span>

          <div className="topbar-user">
            <div className="user-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <span>{studentName}</span>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-section">
            <div className="welcome-copy">
              <p className="welcome-date">A GOOD PLACE TO START</p>
              <h1>Hello, {firstName}<span>.</span></h1>
              <p className="welcome-description">
                Your next chapter starts with understanding what makes you,
                you. Let’s explore where your interests could take you.
              </p>
            </div>

            <div className="welcome-art" aria-hidden="true">
              <div className="art-orbit orbit-one"></div>
              <div className="art-orbit orbit-two"></div>
              <div className="art-sun"></div>
              <div className="art-letter">K</div>
              <span className="art-caption">FIND YOUR<br />DIRECTION</span>
              <span className="art-small-dot"></span>
            </div>
          </section>

          <section className="journey-section">
            <div className="section-intro">
              <div>
                <p className="section-kicker">WHERE YOU ARE NOW</p>
                <h2>Your journey so far</h2>
              </div>
              <span className="section-aside">A few steps at a time</span>
            </div>

            <div className="journey-strip">
              <div className="journey-step">
                <span className={`journey-marker ${profileComplete ? 'is-done' : 'is-current'}`}>
                  {profileComplete ? '✓' : '01'}
                </span>
                <div>
                  <p className="journey-title">Student profile</p>
                  <p className="journey-status">
                    {profileComplete ? 'Completed' : 'In progress'}
                  </p>
                </div>
              </div>

              <div className="journey-connector"></div>

              <div className="journey-step">
                <span className={`journey-marker ${ncae?.status === 'approved' ? 'is-done' : ncae ? 'is-current' : ''}`}>
                  {ncae?.status === 'approved' ? '✓' : '02'}
                </span>
                <div>
                  <p className="journey-title">NCAE results</p>
                  <p className="journey-status">{ncaeLabel}</p>
                </div>
              </div>

              <div className="journey-connector"></div>

              <div className="journey-step journey-upcoming">
                <span className="journey-marker">03</span>
                <div>
                  <p className="journey-title">Questionnaire</p>
                  <p className="journey-status">Coming soon</p>
                </div>
              </div>

              <div className="journey-connector"></div>

              <div className="journey-step journey-upcoming">
                <span className="journey-marker">04</span>
                <div>
                  <p className="journey-title">Course matches</p>
                  <p className="journey-status">Coming soon</p>
                </div>
              </div>
            </div>
          </section>

          <section className="dashboard-lower">
            <article className="next-action">
              <div className="action-topline">
                <span>{nextAction.eyebrow}</span>
                <span className="action-number">{nextAction.number} / 04</span>
              </div>

              <h2>{nextAction.title}</h2>
              <p>{nextAction.description}</p>

              <Link to={nextAction.to} className="action-button">
                {nextAction.button}
                <span>↗</span>
              </Link>

              <div className="action-decoration" aria-hidden="true">01</div>
            </article>

            <div className="quick-details">
              <div className="quick-heading">
                <p className="section-kicker">YOUR DETAILS</p>
                <Link to="/student/profile">Edit profile ↗</Link>
              </div>

              <div className="detail-row">
                <span className="detail-label">School</span>
                <span className="detail-value">{profile?.school_name || 'Not added yet'}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">Grade level</span>
                <span className="detail-value">{profile?.grade_level || 'Not added yet'}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">SHS strand</span>
                <span className="detail-value">{profile?.shs_strand || 'Not added yet'}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">NCAE status</span>
                <span className="detail-value">{ncaeLabel}</span>
              </div>
            </div>
          </section>

          <footer className="kursonada-footer">
            <span>KURSONADA</span>
            <span>Discover a direction that feels like yours.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
