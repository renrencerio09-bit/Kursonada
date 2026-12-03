
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

const sections = [
  {
    key: 'interests',
    title: 'Your Interests',
    description: 'Which subjects or activities do you enjoy?',
    options: [
      'Technology and Computers',
      'Science and Research',
      'Business and Entrepreneurship',
      'Arts and Creativity',
      'Communication and Writing',
      'Helping Other People',
      'Sports and Physical Activities',
      'Nature and Environment',
      'Mathematics and Problem Solving',
      'Leadership and Community Activities',
    ],
  },
  {
    key: 'skills_and_abilities',
    title: 'Your Skills and Abilities',
    description: 'Which abilities do you consider your strengths?',
    options: [
      'Critical Thinking',
      'Problem Solving',
      'Communication',
      'Creativity',
      'Leadership',
      'Teamwork',
      'Numerical and Mathematical Skills',
      'Technical Skills',
      'Research and Analysis',
      'Organization and Time Management',
    ],
  },
  {
    key: 'favorite_subjects',
    title: 'Favorite Academic Subjects',
    description: 'Which academic subjects do you enjoy studying?',
    options: [
      'Mathematics',
      'Science',
      'English',
      'Filipino',
      'Social Studies',
      'Computer and Information Technology',
      'Business and Accountancy',
      'Arts and Design',
      'Physical Education',
      'Technical-Vocational Subjects',
    ],
  },
  {
    key: 'career_preferences',
    title: 'Your Career Preferences',
    description: 'Which career fields interest you?',
    options: [
      'Information Technology',
      'Engineering and Architecture',
      'Business and Finance',
      'Education',
      'Healthcare and Medical Services',
      'Arts, Media and Communication',
      'Law and Public Service',
      'Science and Research',
      'Agriculture and Environmental Work',
      'Hospitality and Tourism',
      'Criminology and Public Safety',
    ],
  },
]

function Onboarding() {
  const navigate = useNavigate()

  const [userId, setUserId] = useState(null)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({
    interests: [],
    skills_and_abilities: [],
    favorite_subjects: [],
    career_preferences: [],
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadPreferences() {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        setMessage('Please log in to continue.')
        setLoading(false)
        return
      }

      setUserId(user.id)

      const { data, error } = await supabase
        .from('student_preferences')
        .select('*')
        .eq('student_id', user.id)
        .maybeSingle()

      if (error) {
        setMessage(error.message)
        setLoading(false)
        return
      }

      if (data) {
        const savedAnswers = {
          interests: data.interests || [],
          skills_and_abilities: data.skills_and_abilities || [],
          favorite_subjects: data.favorite_subjects || [],
          career_preferences: data.career_preferences || [],
        }

        setAnswers(savedAnswers)

        if (data.onboarding_completed) {
          navigate('/student/dashboard', { replace: true })
          return
        }

        const firstIncomplete = sections.findIndex(
          (section) => savedAnswers[section.key].length === 0
        )

        setStep(firstIncomplete === -1 ? 0 : firstIncomplete)
      }

      setLoading(false)
    }

    loadPreferences()
  }, [navigate])

  const toggleOption = (option) => {
    const key = sections[step].key

    setAnswers((previous) => {
      const current = previous[key]

      return {
        ...previous,
        [key]: current.includes(option)
          ? current.filter((item) => item !== option)
          : [...current, option],
      }
    })

    setMessage('')
  }

  const saveAnswers = async (completed) => {
    if (!userId) return

    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('student_preferences')
      .upsert(
        {
          student_id: userId,
          ...answers,
          onboarding_completed: completed,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'student_id' }
      )

    setSaving(false)

    if (error) {
      setMessage(error.message)
      return false
    }

    return true
  }

  const handleNext = async () => {
    const currentKey = sections[step].key

    if (answers[currentKey].length === 0) {
      setMessage('Please select at least one option to continue.')
      return
    }

    const isLastStep = step === sections.length - 1

    if (isLastStep) {
      const allCompleted = sections.every(
        (section) => answers[section.key].length > 0
      )

      if (!allCompleted) {
        setMessage('Please complete all four sections.')
        return
      }

      const saved = await saveAnswers(true)

      if (saved) {
        navigate('/student/dashboard')
      }

      return
    }

    const saved = await saveAnswers(false)

    if (saved) {
      setStep((previous) => previous + 1)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep((previous) => previous - 1)
      setMessage('')
    }
  }

  if (loading) {
    return (
      <main className="student-profile-page">
        <div className="profile-loading">
          <div className="profile-loader"></div>
          <p>Loading your onboarding...</p>
        </div>
      </main>
    )
  }

  if (!userId) {
    return (
      <main className="student-profile-page">
        <div className="profile-content">
          <div className="profile-feedback error">
            {message || 'Please log in to continue.'}
          </div>
          <button
            className="profile-save-button"
            onClick={() => navigate('/login')}
          >
            Go to Login
          </button>
        </div>
      </main>
    )
  }

  const currentSection = sections[step]
  const progress = Math.round(((step + 1) / sections.length) * 100)

  return (
    <main className="student-profile-page">
      <header className="profile-topbar">
        <div className="profile-brand">
          <span className="profile-brand-icon">K</span>
          <span>KURSONADA</span>
        </div>

        <span className="profile-back-link">
          Step {step + 1} of {sections.length}
        </span>
      </header>

      <div className="profile-content">
        <section className="profile-intro">
          <span className="profile-eyebrow">
            PERSONALIZED COURSE MATCHING
          </span>
          <h1>Let's discover what fits you.</h1>
          <p>
            Your answers help KURSONADA understand your interests,
            abilities, preferred subjects, and future career directions.
          </p>
        </section>

        <section className="profile-progress-card">
          <div className="profile-progress-top">
            <div>
              <span className="profile-section-label">
                ONBOARDING PROGRESS
              </span>
              <h2>{currentSection.title}</h2>
            </div>
            <strong>{progress}%</strong>
          </div>

          <div
            className="profile-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="profile-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p>{currentSection.description}</p>
        </section>

        <section className="student-profile-form">
          <div className="profile-form-section">
            <div className="profile-form-heading">
              <span className="profile-step-number">
                0{step + 1}
              </span>
              <div>
                <h2>{currentSection.title}</h2>
                <p>Select all that apply to you.</p>
              </div>
            </div>

            <div className="onboarding-options">
              {currentSection.options.map((option) => {
                const selected =
                  answers[currentSection.key].includes(option)

                return (
                  <button
                    key={option}
                    type="button"
                    className={`onboarding-option ${
                      selected ? 'selected' : ''
                    }`}
                    aria-pressed={selected}
                    onClick={() => toggleOption(option)}
                  >
                    <span className="onboarding-option-check">
                      {selected ? '✓' : '+'}
                    </span>
                    {option}
                  </button>
                )
              })}
            </div>

            <p className="onboarding-selection-count">
              {answers[currentSection.key].length} selected
            </p>
          </div>

          {message && (
            <div className="profile-feedback error" role="alert">
              {message}
            </div>
          )}

          <div className="profile-form-actions">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleBack}
              disabled={step === 0 || saving}
            >
              Back
            </button>

            <button
              type="button"
              className="profile-save-button"
              onClick={handleNext}
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : step === sections.length - 1
                  ? 'Finish and Continue'
                  : 'Save and Continue'}
            </button>
          </div>
        </section>

        <p className="profile-privacy-note">
          Your responses are self-reported and are used to support
          your personalized college course recommendations.
        </p>
      </div>
    </main>
  )
}

export default Onboarding
