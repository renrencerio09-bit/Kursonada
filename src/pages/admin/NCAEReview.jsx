
import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabase'

const BUCKET_NAME = 'ncae-certificates'

function NCAEReview() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState(null)
  const [certificateUrl, setCertificateUrl] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    fetchSubmissions()
  }, [])

  async function fetchSubmissions() {
    setLoading(true)
    setErrorMessage('')

    const { data, error } = await supabase
      .from('ncae_submissions')
      .select('*')
      .order('submitted_at', { ascending: false })

    if (error) {
      setErrorMessage(error.message)
      setLoading(false)
      return
    }

    const studentIds = [
      ...new Set((data || []).map((item) => item.student_id)),
    ]

    let profiles = []

    if (studentIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', studentIds)

      if (profileError) {
        setErrorMessage(profileError.message)
        setLoading(false)
        return
      }

      profiles = profileData || []
    }

    const combined = (data || []).map((submission) => ({
      ...submission,
      student: profiles.find(
        (profile) => profile.id === submission.student_id
      ),
    }))

    setSubmissions(combined)
    setLoading(false)
  }

  async function openSubmission(submission) {
    setSelectedSubmission(submission)
    setCertificateUrl('')
    setSuccessMessage('')
    setErrorMessage('')

    if (
      submission.submission_method === 'upload' &&
      submission.file_path
    ) {
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .createSignedUrl(submission.file_path, 300)

      if (error) {
        setErrorMessage(
          `Unable to open certificate: ${error.message}`
        )
        return
      }

      setCertificateUrl(data.signedUrl)
    }
  }

  async function updateStatus(newStatus) {
    if (!selectedSubmission) return

    const confirmed = window.confirm(
      `Are you sure you want to change this submission to "${newStatus.replaceAll('_', ' ')}"?`
    )

    if (!confirmed) return

    setActionLoading(true)
    setErrorMessage('')
    setSuccessMessage('')

    const { error } = await supabase
      .from('ncae_submissions')
      .update({ status: newStatus })
      .eq('id', selectedSubmission.id)

    if (error) {
      setErrorMessage(error.message)
      setActionLoading(false)
      return
    }

    setSuccessMessage('Submission status updated successfully.')

    setSelectedSubmission((previous) => ({
      ...previous,
      status: newStatus,
    }))

    await fetchSubmissions()
    setActionLoading(false)
  }

  function formatDate(date) {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString()
  }

  function formatStatus(status) {
    return (status || 'unknown')
      .replaceAll('_', ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f4f8fc',
      padding: '32px 5%',
      fontFamily: 'Arial, sans-serif',
      color: '#183153',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '16px',
      marginBottom: '28px',
    },
    title: {
      margin: 0,
      fontSize: '28px',
      color: '#174a7c',
    },
    subtitle: {
      color: '#64748b',
      marginTop: '8px',
    },
    button: {
      border: 'none',
      borderRadius: '8px',
      padding: '11px 16px',
      cursor: 'pointer',
      fontWeight: 'bold',
      background: '#1769aa',
      color: 'white',
    },
    card: {
      background: 'white',
      borderRadius: '12px',
      padding: '22px',
      marginBottom: '18px',
      boxShadow: '0 3px 14px rgba(20, 50, 80, 0.07)',
      overflowX: 'auto',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: '650px',
    },
    cell: {
      padding: '14px 12px',
      borderBottom: '1px solid #e5edf5',
      textAlign: 'left',
      fontSize: '14px',
    },
    muted: {
      color: '#64748b',
    },
    message: {
      padding: '12px 15px',
      borderRadius: '8px',
      marginBottom: '16px',
      background: '#e8f2ff',
      color: '#174a7c',
    },
    error: {
      padding: '12px 15px',
      borderRadius: '8px',
      marginBottom: '16px',
      background: '#feecec',
      color: '#a12626',
    },
    overlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 30, 50, 0.55)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px',
      zIndex: 1000,
    },
    modal: {
      background: 'white',
      width: '100%',
      maxWidth: '850px',
      maxHeight: '90vh',
      overflowY: 'auto',
      borderRadius: '14px',
      padding: '24px',
    },
    scoreBox: {
      background: '#f4f8fc',
      padding: '15px',
      borderRadius: '8px',
      overflowX: 'auto',
      whiteSpace: 'pre-wrap',
      overflowWrap: 'anywhere',
      fontSize: '13px',
    },
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Admin NCAE Review</h1>
          <p style={styles.subtitle}>
            Review student NCAE certificates and submitted scores.
          </p>
        </div>

        <button
          style={styles.button}
          onClick={fetchSubmissions}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh Submissions'}
        </button>
      </header>

      {errorMessage && (
        <div style={styles.error}>{errorMessage}</div>
      )}

      {successMessage && (
        <div style={styles.message}>{successMessage}</div>
      )}

      <section style={styles.card}>
        <h2>Submission Records</h2>

        {loading ? (
          <p style={styles.muted}>Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p style={styles.muted}>
            No NCAE submissions found.
          </p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {[
                  'Student',
                  'Method',
                  'Exam Year',
                  'Date Submitted',
                  'Status',
                  'Action',
                ].map((heading) => (
                  <th key={heading} style={styles.cell}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {submissions.map((submission) => (
                <tr key={submission.id}>
                  <td style={styles.cell}>
                    <strong>
                      {submission.student?.full_name ||
                        'Unknown Student'}
                    </strong>
                    <br />
                    <small style={styles.muted}>
                      {submission.student?.email ||
                        submission.student_id}
                    </small>
                  </td>

                  <td style={styles.cell}>
                    {submission.submission_method === 'upload'
                      ? 'Certificate Upload'
                      : 'Manual Entry'}
                  </td>

                  <td style={styles.cell}>
                    {submission.exam_year || 'Not specified'}
                  </td>

                  <td style={styles.cell}>
                    {formatDate(submission.submitted_at)}
                  </td>

                  <td style={styles.cell}>
                    {formatStatus(submission.status)}
                  </td>

                  <td style={styles.cell}>
                    <button
                      style={styles.button}
                      onClick={() => openSubmission(submission)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {selectedSubmission && (
        <div
          style={styles.overlay}
          onClick={() => setSelectedSubmission(null)}
        >
          <section
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.header}>
              <div>
                <h2>Review NCAE Submission</h2>
                <p style={styles.muted}>
                  {selectedSubmission.student?.full_name ||
                    'Unknown Student'}
                </p>
              </div>

              <button
                style={{
                  ...styles.button,
                  background: '#64748b',
                }}
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </button>
            </div>

            <p>
              <strong>Submission method:</strong>{' '}
              {selectedSubmission.submission_method}
            </p>

            <p>
              <strong>Exam year:</strong>{' '}
              {selectedSubmission.exam_year || 'Not specified'}
            </p>

            <p>
              <strong>Submitted:</strong>{' '}
              {formatDate(selectedSubmission.submitted_at)}
            </p>

            <p>
              <strong>Current status:</strong>{' '}
              {formatStatus(selectedSubmission.status)}
            </p>

            {selectedSubmission.submission_method === 'upload' && (
              <div style={{ marginTop: '20px' }}>
                <h3>Uploaded Certificate</h3>

                {certificateUrl ? (
                  <a
                    href={certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#1769aa' }}
                  >
                    Open NCAE Certificate
                  </a>
                ) : (
                  <p style={styles.muted}>
                    Preparing certificate link...
                  </p>
                )}
              </div>
            )}

            {selectedSubmission.submission_method === 'manual' && (
              <div style={{ marginTop: '20px' }}>
                <h3>Submitted NCAE Scores</h3>

                {selectedSubmission.score_data ? (
                  <pre style={styles.scoreBox}>
                    {JSON.stringify(
                      selectedSubmission.score_data,
                      null,
                      2
                    )}
                  </pre>
                ) : (
                  <p style={styles.muted}>
                    No score data is available.
                  </p>
                )}
              </div>
            )}

            {selectedSubmission.student_notes && (
              <div>
                <h3>Student Notes</h3>
                <p>{selectedSubmission.student_notes}</p>
              </div>
            )}

            <hr
              style={{
                border: 0,
                borderTop: '1px solid #e5edf5',
                margin: '24px 0',
              }}
            />

            <h3>Review Decision</h3>

            <p style={styles.muted}>
              Choose the appropriate action after reviewing the
              submission.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <button
                style={{
                  ...styles.button,
                  background: '#16834a',
                }}
                disabled={actionLoading}
                onClick={() => updateStatus('approved')}
              >
                Approve
              </button>

              <button
                style={{
                  ...styles.button,
                  background: '#c47a12',
                }}
                disabled={actionLoading}
                onClick={() =>
                  updateStatus('needs_further_review')
                }
              >
                Request Further Review
              </button>

              <button
                style={{
                  ...styles.button,
                  background: '#c03939',
                }}
                disabled={actionLoading}
                onClick={() => updateStatus('rejected')}
              >
                Reject
              </button>
            </div>

            {actionLoading && (
              <p style={styles.muted}>Saving review decision...</p>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

export default NCAEReview
