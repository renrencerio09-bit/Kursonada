
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import './Auth.css'

function NCAE() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (event) => {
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

    setLoading(true)

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Please log in again before submitting.')
      }

      const filePath =
        `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`

      const { error: uploadError } = await supabase.storage
        .from('ncae-certificates')
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type,
        })

      if (uploadError) throw uploadError

      const { error: databaseError } = await supabase
        .from('ncae_submissions')
        .insert({
          student_id: user.id,
          file_path: filePath,
          submission_method: 'upload',
        })

      if (databaseError) {
        await supabase.storage
          .from('ncae-certificates')
          .remove([filePath])

        throw databaseError
      }

      setMessage('Your NCAE certificate was submitted successfully! Status: Pending Review.')
      setFile(null)
      event.target.reset()
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-heading">
          <span className="auth-eyebrow">STUDENT ASSESSMENT</span>
          <h1>NCAE Results</h1>
          <p>Upload your NCAE certificate for Admin review.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>NCAE Certificate</label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(event) => setFile(event.target.files[0] || null)}
            required
          />

          <small>Accepted formats: PDF, JPG, JPEG, PNG. Maximum 10 MB.</small>

          {message && <p role="status">{message}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Uploading...' : 'Submit NCAE Certificate'}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/student/profile">Back to Student Profile</Link>
        </p>
      </section>
    </main>
  )
}

export default NCAE
