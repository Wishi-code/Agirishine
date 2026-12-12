
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FaLeaf,
  FaEnvelope,
  FaLock,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
  FaSeedling,
  FaSignInAlt,
  FaCheckCircle,
} from 'react-icons/fa'

const API_URL = 'https://agirishine.onrender.com/api'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Clear any old session before a new login
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')

      // Authenticate with the deployed Django backend
      const response = await fetch(`${API_URL}/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Invalid username or password. Please try again.'
        )
      }

      if (!data.access || !data.refresh) {
        throw new Error('The server did not return valid login tokens.')
      }

      localStorage.setItem('access_token', data.access)
      localStorage.setItem('refresh_token', data.refresh)

      // Retrieve the logged-in user's profile
      const profileResponse = await fetch(`${API_URL}/profile/`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${data.access}`,
        },
      })

      const profile = await profileResponse.json()

      if (!profileResponse.ok) {
        throw new Error(
          profile.detail ||
          'Login succeeded, but your profile could not be loaded.'
        )
      }

      // Save user profile
      localStorage.setItem('user', JSON.stringify(profile))

      // Redirect according to account role
      if (profile.role === 'Farmer') {
        navigate('/farmer-dashboard')
      } else if (profile.role === 'Buyer') {
        navigate('/buyer-dashboard')
      } else {
        navigate('/')
      }

    } catch (err) {
      console.error('Login error:', err)

      setError(
        err instanceof TypeError
          ? 'Unable to connect to MavunoLink. Please check your internet connection and try again.'
          : err.message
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
                  minHeight: '680px',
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
                      Growing Together
                    </span>
                  </div>

                  <h1 className="display-5 fw-bold lh-sm mb-4">
                    Good to have you
                    <span className="d-block text-warning">back!</span>
                  </h1>

                  <p className="fs-5 text-white-50 lh-lg mb-5">
                    Your agricultural marketplace is just one step away.
                    Connect with farmers, discover fresh produce and grow
                    your business.
                  </p>

                  <div className="d-flex flex-column gap-3">
                    <div className="d-flex align-items-center gap-3">
                      <FaCheckCircle className="text-warning" />
                      <span>Discover quality farm produce</span>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <FaCheckCircle className="text-warning" />
                      <span>Connect directly with farmers</span>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <FaCheckCircle className="text-warning" />
                      <span>Manage your orders with ease</span>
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

              {/* Login form */}
              <div className="col-12 col-lg-7 d-flex align-items-center p-4 p-md-5">
                <div className="w-100 mx-auto" style={{ maxWidth: '430px' }}>

                  <div className="d-lg-none mb-5">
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
                      <FaSignInAlt className="me-2" />
                      ACCOUNT LOGIN
                    </span>

                    <h2 className="display-6 fw-bold text-dark mb-2">
                      Welcome back
                    </h2>

                    <p className="text-secondary mb-0">
                      Sign in to continue to your MavunoLink account.
                    </p>
                  </div>

                  {error && (
                    <div
                      className="alert alert-danger rounded-3 border-0 small"
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    {/* Username */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark">
                        Username
                      </label>

                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 rounded-start-3 px-3">
                          <FaEnvelope className="text-secondary" />
                        </span>

                        <input
                          type="text"
                          name="username"
                          autoComplete="username"
                          className="form-control bg-light border-start-0 rounded-end-3 py-3"
                          placeholder="Enter your username"
                          value={formData.username}
                          onChange={handleChange}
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
                          autoComplete="current-password"
                          className="form-control bg-light border-start-0 border-end-0 py-3"
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={handleChange}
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

                    {/* Submit */}
                    <button
                      type="submit"
                      className="btn btn-success w-100 rounded-3 py-3 fw-semibold mt-4 shadow-sm"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Signing In...
                        </>
                      ) : (
                        <>
                          Sign In to Your Account
                          <FaArrowRight className="ms-2" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="text-center mt-4">
                    <p className="text-secondary mb-0">
                      New to MavunoLink?{' '}
                      <Link
                        to="/register"
                        className="text-success fw-bold text-decoration-none"
                      >
                        Create an account
                      </Link>
                    </p>
                  </div>

                  <div className="text-center mt-5 pt-3 border-top">
                    <small className="text-secondary">
                      © {new Date().getFullYear()} MavunoLink. All rights reserved.
                    </small>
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

export default Login
