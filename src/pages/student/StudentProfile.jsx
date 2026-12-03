
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

function StudentProfile() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    school_name: '',
    grade_level: '',
    shs_strand: '',
    academic_background: '',
  })

  useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        setMessage('Please log in before completing your profile.')
        setMessageType('error')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (error) {
        setMessage(error.message)
        setMessageType('error')
      } else if (data) {
        setForm({
          full_name: data.full_name || '',
          school_name: data.school_name || '',
          grade_level: data.grade_level || '',
          shs_strand: data.shs_strand || '',
          academic_background: data.academic_background || '',
        })
      }

      setLoading(false)
    }

    loadProfile()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }))
  }

  const completedFields = [
    form.full_name,
    form.school_name,
    form.grade_level,
    form.shs_strand,
    form.academic_background,
  ].filter((value) => value.trim() !== '').length

  const progress = Math.round((completedFields / 5) * 100)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setMessageType('')

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Your session has expired. Please log in again.')
      setMessageType('error')
      setSaving(false)
      return
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        ...form,
        profile_completed: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    setSaving(false)

    if (error) {
      setMessage(error.message)
      setMessageType('error')
    } else {
    navigate('/student/onboarding')
  }
  }

  if (loading) {
    return (
      <main className="student-profile-page">
        <div className="profile-loading">
          <div className="profile-loader"></div>
          <p>Loading your profile...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="student-profile-page">
      <header className="profile-topbar">
        <Link to="/" className="profile-brand">
          <span className="profile-brand-icon">K</span>
          <span>KURSONADA</span>
        </Link>

        <Link to="/" className="profile-back-link">
          Back to Dashboard
        </Link>
      </header>

      <div className="profile-content">
        <section className="profile-intro">
          <span className="profile-eyebrow">YOUR STUDENT PROFILE</span>
          <h1>Let's get to know you.</h1>
          <p>
            Your academic background helps KURSONADA understand your
            educational journey and prepare your college course matches.
          </p>
        </section>

        <section className="profile-progress-card">
          <div className="profile-progress-top">
            <div>
              <span className="profile-section-label">PROFILE COMPLETION</span>
              <h2>Your profile progress</h2>
            </div>

            <strong>{progress}%</strong>
          </div>

          <div
            className="profile-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Profile completion"
          >
            <div
              className="profile-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <p>
            {completedFields} out of 5 profile fields filled in.
            You can update your information anytime.
          </p>
        </section>

        <form className="student-profile-form" onSubmit={handleSubmit}>
          <section className="profile-form-section">
            <div className="profile-form-heading">
              <span className="profile-step-number">01</span>
              <div>
                <h2>Personal Information</h2>
                <p>Start with the basic information about yourself.</p>
              </div>
            </div>

            <div className="profile-form-grid">
              <div className="profile-field profile-field-full">
                <label htmlFor="full_name">Full Name <span>*</span></label>
                <input
                  id="full_name"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </div>
            </div>
          </section>

          <section className="profile-form-section">
            <div className="profile-form-heading">
              <span className="profile-step-number">02</span>
              <div>
                <h2>Academic Background</h2>
                <p>Tell us about your current or most recent school experience.</p>
              </div>
            </div>

            <div className="profile-form-grid">
              <div className="profile-field profile-field-full">
                <label htmlFor="school_name">School Name</label>
                <input
                  id="school_name"
                  name="school_name"
                  value={form.school_name}
                  onChange={handleChange}
                  placeholder="Enter your school name"
                  autoComplete="organization"
                />
              </div>

              <div className="profile-field">
                <label htmlFor="grade_level">
                  Current Grade Level <span>*</span>
                </label>
                <select
                  id="grade_level"
                  name="grade_level"
                  value={form.grade_level}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select grade level</option>
                  <option value="Grade 10">Grade 10</option>
                  <option value="Grade 11">Grade 11</option>
                  <option value="Grade 12">Grade 12</option>
                  <option value="Graduate">Senior High School Graduate</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="profile-field">
                <label htmlFor="shs_strand">Senior High School Strand</label>
                <select
                  id="shs_strand"
                  name="shs_strand"
                  value={form.shs_strand}
                  onChange={handleChange}
                >
                  <option value="">Select your strand</option>
                  <option value="STEM">STEM</option>
                  <option value="ABM">ABM</option>
                  <option value="HUMSS">HUMSS</option>
                  <option value="GAS">GAS</option>
                  <option value="TVL">TVL</option>
                  <option value="Arts and Design">Arts and Design</option>
                  <option value="Sports">Sports</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="profile-field profile-field-full">
                <label htmlFor="academic_background">
                  Additional Academic Background
                </label>
                <textarea
                  id="academic_background"
                  name="academic_background"
                  value={form.academic_background}
                  onChange={handleChange}
                  placeholder="Share relevant academic experiences, achievements, or other information you would like us to know..."
                  rows={5}
                />
                <small>
                  This information is self-reported and can be updated later.
                </small>
              </div>
            </div>
          </section>

          {message && (
            <div
              className={`profile-feedback ${messageType}`}
              role="status"
            >
              {message}
            </div>
          )}

          <div className="profile-form-actions">
            <Link to="/" className="profile-cancel-button">
              Cancel
            </Link>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? 'Saving Profile...' : 'Save My Profile'}
            </button>
          </div>
        </form>

        <p className="profile-privacy-note">
          Your information is used to support your college course matching
          experience.
        </p>
      </div>
    </main>
  )
}

export default StudentProfile
