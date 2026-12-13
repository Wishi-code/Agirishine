
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaLeaf,
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaMapMarkerAlt,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
  FaSeedling,
  FaShoppingBasket,
  FaCheckCircle,
} from 'react-icons/fa'

const API_URL = 'https://agirishine.onrender.com/api'

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'Farmer',
    phone: '',
    location: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(formData),
      })

      let data = {}

      try {
        data = await response.json()
      } catch {
        data = {}
      }

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, errors]) => {
            const message = Array.isArray(errors)
              ? errors.join(' ')
              : typeof errors === 'string'
                ? errors
                : JSON.stringify(errors)

            return `${field}: ${message}`
          })
          .join(' ')

        throw new Error(
          messages ||
          data.detail ||
          data.message ||
          'Registration failed. Please check your details and try again.'
        )
      }

      setSuccess(
        'Account created successfully! Redirecting to login...'
      )

      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'Farmer',
        phone: '',
        location: '',
      })

      setTimeout(() => {
        navigate('/login')
      }, 1500)

    } catch (err) {
      console.error('Registration error:', err)

      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to MavunoLink. Please try again when the server is available.'
          : err.message || 'Unable to connect to the server. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-fluid min-vh-100 bg-body-tertiary d-flex align-items-center py-4 py-lg-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-10">

            <div className="row g-0 bg-white rounded-4 overflow-hidden shadow-lg">

              {/* Branding panel */}
              <div
                className="col-lg-5 d-none d-lg-flex flex-column justify-content-between p-5 text-white"
                style={{
                  background: 'linear-gradient(150deg, #103b29 0%, #17633e 55%, #2d8050 100%)',
                  minHeight: '850px',
                }}
              >
                <div>
                  <Link
                    to="/"
                    className="d-inline-flex align-items-center gap-2 text-white text-decoration-none mb-5"
                  >
                    <span className="bg-white bg-opacity-10 rounded-3 p-2">
                      <FaLeaf className="fs-3 text-warning" />
                    </span>
                    <span className="fs-3 fw-bold">MavunoLink</span>
                  </Link>

                  <div className="mb-4">
                    <span className="badge rounded-pill bg-white bg-opacity-10 text-white px-3 py-2">
                      <FaSeedling className="me-2 text-warning" />
                      JOIN OUR COMMUNITY
                    </span>
                  </div>

                  <h1 className="display-5 fw-bold lh-sm mb-4">
                    Your journey to
                    <span className="d-block text-warning">
                      better markets
                    </span>
                    starts here.
                  </h1>

                  <p className="fs-5 text-white-50 lh-lg mb-5">
                    Be part of a growing agricultural marketplace that
                    brings farmers and buyers closer together.
                  </p>

                  <div className="d-flex flex-column gap-4">

                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-white bg-opacity-10 rounded-3 p-3">
                        <FaSeedling className="text-warning fs-4" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">For Farmers</h6>
                        <small className="text-white-50">
                          Showcase your produce and reach more buyers.
                        </small>
                      </div>
                    </div>

                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-white bg-opacity-10 rounded-3 p-3">
                        <FaShoppingBasket className="text-warning fs-4" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">For Buyers</h6>
                        <small className="text-white-50">
                          Find fresh produce directly from local farmers.
                        </small>
                      </div>
                    </div>

                    <div className="d-flex align-items-start gap-3">
                      <div className="bg-white bg-opacity-10 rounded-3 p-3">
                        <FaCheckCircle className="text-warning fs-4" />
                      </div>
                      <div>
                        <h6 className="fw-bold mb-1">Simple and Convenient</h6>
                        <small className="text-white-50">
                          Discover produce and manage orders in one place.
                        </small>
                      </div>
                    </div>

                  </div>
                </div>

                <div className="border-top border-white border-opacity-25 pt-4">
                  <p className="fw-semibold mb-1">
                    From farm to market.
                  </p>
                  <small className="text-white-50">
                    Empowering farmers. Connecting communities.
                  </small>
                </div>
              </div>

              {/* Registration form */}
              <div className="col-12 col-lg-7 p-4 p-md-5">
                <div className="mx-auto" style={{ maxWidth: '520px' }}>

                  <div className="d-lg-none mb-4">
                    <Link
                      to="/"
                      className="d-inline-flex align-items-center gap-2 text-decoration-none"
                    >
                      <FaLeaf className="text-success fs-2" />
                      <span className="fs-3 fw-bold text-success">
                        MavunoLink
                      </span>
                    </Link>
                  </div>

                  <div className="mb-4">
                    <span className="badge rounded-pill bg-success-subtle text-success px-3 py-2 mb-3">
                      CREATE ACCOUNT
                    </span>

                    <h2 className="fw-bold text-dark mb-2">
                      Join MavunoLink
                    </h2>

                    <p className="text-secondary mb-0">
                      Create your account and become part of our agricultural
                      marketplace.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit}>

                    {/* Username */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">
                        Username
                      </label>

                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 rounded-start-3 px-3">
                          <FaUser className="text-secondary" />
                        </span>

                        <input
                          type="text"
                          name="username"
                          className="form-control bg-light border-start-0 rounded-end-3 py-3"
                          placeholder="Choose a username"
                          value={formData.username}
                          onChange={handleChange}
                          autoComplete="username"
                          maxLength={150}
                          required
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">
                        Email address
                      </label>

                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 rounded-start-3 px-3">
                          <FaEnvelope className="text-secondary" />
                        </span>

                        <input
                          type="email"
                          name="email"
                          className="form-control bg-light border-start-0 rounded-end-3 py-3"
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          autoComplete="email"
                          required
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">
                        Password
                      </label>

                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 rounded-start-3 px-3">
                          <FaLock className="text-secondary" />
                        </span>

                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          className="form-control bg-light border-start-0 border-end-0 py-3"
                          placeholder="Create a password (8+ characters)"
                          value={formData.password}
                          onChange={handleChange}
                          autoComplete="new-password"
                          minLength={8}
                          required
                        />

                        <button
                          type="button"
                          className="input-group-text bg-light border-start-0 rounded-end-3 px-3"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <FaEyeSlash className="text-secondary" />
                          ) : (
                            <FaEye className="text-secondary" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Role selection */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">
                        I want to join as a
                      </label>

                      <div className="row g-3">

                        <div className="col-6">
                          <label
                            className={`card h-100 p-3 rounded-3 ${
                              formData.role === 'Farmer'
                                ? 'border-success border-2 bg-success-subtle'
                                : 'border-light'
                            }`}
                            style={{ cursor: 'pointer' }}
                          >
                            <input
                              type="radio"
                              name="role"
                              value="Farmer"
                              className="form-check-input mb-2"
                              checked={formData.role === 'Farmer'}
                              onChange={handleChange}
                            />

                            <FaSeedling className="text-success fs-4 mb-2" />

                            <strong className="text-dark">Farmer</strong>
                            <small className="text-secondary">
                              Sell my produce
                            </small>
                          </label>
                        </div>

                        <div className="col-6">
                          <label
                            className={`card h-100 p-3 rounded-3 ${
                              formData.role === 'Buyer'
                                ? 'border-success border-2 bg-success-subtle'
                                : 'border-light'
                            }`}
                            style={{ cursor: 'pointer' }}
                          >
                            <input
                              type="radio"
                              name="role"
                              value="Buyer"
                              className="form-check-input mb-2"
                              checked={formData.role === 'Buyer'}
                              onChange={handleChange}
                            />

                            <FaShoppingBasket className="text-success fs-4 mb-2" />

                            <strong className="text-dark">Buyer</strong>
                            <small className="text-secondary">
                              Buy fresh produce
                            </small>
                          </label>
                        </div>

                      </div>
                    </div>

                    {/* Phone */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark">
                        Phone number
                      </label>

                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 rounded-start-3 px-3">
                          <FaPhone className="text-secondary" />
                        </span>

                        <input
                          type="tel"
                          name="phone"
                          className="form-control bg-light border-start-0 rounded-end-3 py-3"
                          placeholder="07XXXXXXXX"
                          value={formData.phone}
                          onChange={handleChange}
                          autoComplete="tel"
                        />
                      </div>
                    </div>

                    {/* Location */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">
                        Location
                      </label>

                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 rounded-start-3 px-3">
                          <FaMapMarkerAlt className="text-secondary" />
                        </span>

                        <input
                          type="text"
                          name="location"
                          className="form-control bg-light border-start-0 rounded-end-3 py-3"
                          placeholder="e.g. Kerugoya"
                          value={formData.location}
                          onChange={handleChange}
                          autoComplete="address-level2"
                        />
                      </div>
                    </div>

                    {/* Messages */}
                    {error && (
                      <div
                        className="alert alert-danger rounded-3 border-0 small"
                        role="alert"
                      >
                        {error}
                      </div>
                    )}

                    {success && (
                      <div
                        className="alert alert-success rounded-3 border-0 small"
                        role="status"
                      >
                        {success}
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      type="submit"
                      className="btn btn-success w-100 rounded-3 py-3 fw-semibold shadow-sm"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Creating account...
                        </>
                      ) : (
                        <>
                          Create Your Account
                          <FaArrowRight className="ms-2" />
                        </>
                      )}
                    </button>

                  </form>

                  <div className="text-center mt-4">
                    <p className="text-secondary mb-0">
                      Already have an account?{' '}
                      <Link
                        to="/login"
                        className="text-success fw-bold text-decoration-none"
                      >
                        Sign in
                      </Link>
                    </p>
                  </div>

                  <div className="text-center mt-4 pt-3 border-top">
                    <small className="text-secondary">
                      By creating an account, you agree to use MavunoLink responsibly.
                    </small>

                    <p className="text-secondary small mt-3 mb-0">
                      © {new Date().getFullYear()} MavunoLink. All rights reserved.
                    </p>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
