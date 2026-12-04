
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

function NCAE() {
  const [method, setMethod] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [reviewing, setReviewing] = useState(false)

  const [examYear, setExamYear] = useState('')
  const [scoreData, setScoreData] = useState({
    gsa: {},
    shsTracks: {},
    occupationalInterests: {},
    trackChoices: {},
  })

  const updateScore = (section, field, key, value) => {
    setScoreData(previous => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: {
          ...previous[section][field],
          [key]: value,
        },
      },
    }))
  }

  const saveSubmission = async (submissionMethod, filePath = null) => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('Please log in again before submitting.')
    }

    const { error } = await supabase
      .from('ncae_submissions')
      .insert({
        student_id: user.id,
        file_path: filePath,
        submission_method: submissionMethod,
        score_data: submissionMethod === 'manual' ? scoreData : null,
        exam_year: examYear ? Number(examYear) : null,
        status: 'pending_review',
      })

    if (error) throw error
  }

  // Upload certificate and save its submission record
  const handleUpload = async event => {
    event.preventDefault()
    setMessage('')

    if (!file) {
      setMessage('Please select your NCAE certificate.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage('File must be 10 MB or smaller.')
      return
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('Please upload a PDF, JPG, JPEG, or PNG file.')
      return
    }

    if (
      examYear &&
      (!Number.isInteger(Number(examYear)) ||
        Number(examYear) < 1900 ||
        Number(examYear) > new Date().getFullYear())
    ) {
      setMessage('Please enter a valid exam year.')
      return
    }

    setLoading(true)

    let uploadedFilePath = null

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Please log in again before submitting.')
      }

      const safeFileName = file.name.replace(
        /[^a-zA-Z0-9._-]/g,
        '_'
      )

      const filePath =
        `${user.id}/${crypto.randomUUID()}-${safeFileName}`

      const { error: uploadError } = await supabase.storage
        .from('ncae-certificates')
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type,
        })

      if (uploadError) throw uploadError

      uploadedFilePath = filePath

      // Save uploaded certificate information in the database
      await saveSubmission('upload', filePath)

      setMessage(
        'Your NCAE certificate has been uploaded and submitted successfully. It is now pending Admin review.'
      )

      setFile(null)
      setExamYear('')
      setMethod('')

    } catch (error) {
      // Remove uploaded file if database submission failed
      if (uploadedFilePath) {
        const { error: removeError } = await supabase.storage
          .from('ncae-certificates')
          .remove([uploadedFilePath])

        if (removeError) {
          console.error(
            'Could not remove uploaded certificate:',
            removeError
          )
        }
      }

      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // Show confirmation screen instead of saving immediately
  const handleManualSubmit = event => {
    event.preventDefault()
    setMessage('')
    setReviewing(true)
  }

  // Save only after student confirms
  const handleConfirmManualSubmit = async () => {
    setLoading(true)
    setMessage('')

    try {
      await saveSubmission('manual')

      setMessage(
        'Your NCAE scores have been confirmed and submitted for Admin review.'
      )

      setReviewing(false)
      setMethod('')
      setExamYear('')
      setScoreData({
        gsa: {},
        shsTracks: {},
        occupationalInterests: {},
        trackChoices: {},
      })
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const gsaFields = [
    'Scientific Ability',
    'Reading Comprehension',
    'Verbal Ability',
    'Mathematical Ability',
    'Logical Reasoning Ability',
    'Total',
  ]

  const trackFields = [
    'Academic Track',
    'HUMSS',
    'STEM',
    'ABM',
    'TVL Track',
    'Sports Track',
    'Arts and Design Track',
  ]

  const interestFields = [
    'Science',
    'Natural Sciences',
    'Aquaculture and Agriculture/Forestry',
    'Engineering',
    'Business and Finance/Commerce',
    'Professional Services',
    'Personal Services',
    'Computers and Technology',
    'Media and Communication',
    'Community Services',
    'Architecture and Construction',
    'The Arts',
    'Fashion',
    'Military and Law Enforcement',
    'Spiritual Vocation',
  ]

  const scoreInput = (section, field, key, label) => (
    <label key={`${field}-${key}`}>
      {field} — {label}
      <input
        type="number"
        step="any"
        value={scoreData[section][field]?.[key] ?? ''}
        onChange={event =>
          updateScore(section, field, key, event.target.value)
        }
      />
    </label>
  )

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-heading">
          <span className="auth-eyebrow">STUDENT ASSESSMENT</span>
          <h1>NCAE Results</h1>
          <p>
            Submit your NCAE certificate or enter your scores manually.
          </p>
        </div>

        {/* Submission method selection */}
        {!method && (
          <div>
            <button
              type="button"
              className="auth-submit"
              onClick={() => {
                setMessage('')
                setMethod('upload')
              }}
            >
              Upload NCAE Certificate
            </button>

            <button
              type="button"
              className="auth-submit"
              onClick={() => {
                setMessage('')
                setMethod('manual')
              }}
            >
              Enter Scores Manually
            </button>
          </div>
        )}

        {/* Certificate upload */}
        {method === 'upload' && (
          <form onSubmit={handleUpload}>
            <h2>Upload Certificate</h2>

            <label>NCAE Certificate</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={event =>
                setFile(event.target.files[0] || null)
              }
              required
            />

            <small>
              Accepted formats: PDF, JPG, JPEG, PNG. Maximum 10 MB.
            </small>

            <label>Exam Year</label>
            <input
              type="number"
              value={examYear}
              onChange={event => setExamYear(event.target.value)}
              placeholder="Example: 2025"
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Uploading and Submitting...' : 'Upload Certificate'}
            </button>
          </form>
        )}

        {/* Manual score entry */}
        {method === 'manual' && !reviewing && (
          <form onSubmit={handleManualSubmit}>
            <h2>Enter NCAE Scores</h2>

            <label>Exam Year</label>
            <input
              type="number"
              value={examYear}
              onChange={event => setExamYear(event.target.value)}
              placeholder="Example: 2025"
            />

            <h3>General Scholastic Aptitude (GSA)</h3>
            {gsaFields.map(field => (
              <div key={field}>
                {scoreInput('gsa', field, 'standardScore', 'Standard Score')}
                {scoreInput('gsa', field, 'percentileRank', 'Percentile Rank')}
              </div>
            ))}

            <h3>Aptitude Test for SHS Tracks</h3>
            {trackFields.map(field => (
              <div key={field}>
                {scoreInput('shsTracks', field, 'standardScore', 'Standard Score')}
                {scoreInput('shsTracks', field, 'percentileRank', 'Percentile Rank')}
              </div>
            ))}

            <h3>Occupational Interest Inventory (OII)</h3>
            {interestFields.map(field => (
              <div key={field}>
                {scoreInput('occupationalInterests', field, 'percentageScore', 'Percentage Score')}
                {scoreInput('occupationalInterests', field, 'rankOverall', 'Rank Overall')}
              </div>
            ))}

            <h3>Preferred Track and Strand</h3>

            <label>First Track Choice</label>
            <input
              value={scoreData.trackChoices.first ?? ''}
              onChange={event =>
                setScoreData(previous => ({
                  ...previous,
                  trackChoices: {
                    ...previous.trackChoices,
                    first: event.target.value,
                  },
                }))
              }
            />

            <label>Second Track Choice</label>
            <input
              value={scoreData.trackChoices.second ?? ''}
              onChange={event =>
                setScoreData(previous => ({
                  ...previous,
                  trackChoices: {
                    ...previous.trackChoices,
                    second: event.target.value,
                  },
                }))
              }
            />

            <p>Please review your entries before continuing.</p>

            <button type="submit" className="auth-submit">
              Review Scores
            </button>
          </form>
        )}

        {/* Student confirmation screen */}
        {method === 'manual' && reviewing && (
          <div>
            <h2>Review Your NCAE Scores</h2>

            <p>
              Please check your information carefully before confirming.
            </p>

            <p>
              <strong>Exam Year:</strong> {examYear || 'Not provided'}
            </p>

            {Object.entries(scoreData).map(([section, fields]) => (
              <section key={section}>
                <h3>
                  {section === 'gsa'
                    ? 'General Scholastic Aptitude'
                    : section === 'shsTracks'
                    ? 'Aptitude Test for SHS Tracks'
                    : section === 'occupationalInterests'
                    ? 'Occupational Interest Inventory'
                    : 'Preferred Track and Strand'}
                </h3>

                {Object.entries(fields).map(([field, values]) => (
                  <div key={field}>
                    <strong>{field}</strong>

                    {typeof values === 'object' && values !== null ? (
                      Object.entries(values).map(([key, value]) => (
                        <p key={key}>
                          {key}: {value || 'Not entered'}
                        </p>
                      ))
                    ) : (
                      <p>{values || 'Not entered'}</p>
                    )}
                  </div>
                ))}
              </section>
            ))}

            <button
              type="button"
              className="auth-submit"
              onClick={handleConfirmManualSubmit}
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Confirm and Submit'}
            </button>

            <button
              type="button"
              onClick={() => setReviewing(false)}
              disabled={loading}
            >
              Go Back and Edit Scores
            </button>
          </div>
        )}

        {message && <p role="status">{message}</p>}

        {/* Return to submission choices */}
        {method && !reviewing && (
          <button
            type="button"
            onClick={() => {
              setMethod('')
              setFile(null)
              setExamYear('')
              setMessage('')
            }}
            disabled={loading}
          >
            Back to Submission Options
          </button>
        )}

        {method && reviewing && (
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setReviewing(false)
              setMethod('')
              setMessage('')
            }}
          >
            Cancel
          </button>
        )}

        <p className="auth-switch">
          <Link to="/student/profile">Back to Student Profile</Link>
        </p>
      </section>
    </main>
  )
}

export default NCAE
