
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  FaLeaf,
  FaSignOutAlt,
  FaUserCircle,
  FaBars,
  FaTimes,
  FaArrowRight,
} from 'react-icons/fa'

function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem('user') || 'null')
  })

  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const updateUser = () => {
      setUser(JSON.parse(localStorage.getItem('user') || 'null'))
    }

    window.addEventListener('storage', updateUser)

    return () => {
      window.removeEventListener('storage', updateUser)
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')

    setUser(null)
    setMenuOpen(false)
    navigate('/')
  }

  const dashboardLink =
    user?.role === 'Farmer'
      ? '/farmer-dashboard'
      : '/buyer-dashboard'

  const isActive = (path) => location.pathname === path

  return (
    <nav className="navbar navbar-expand-lg bg-white sticky-top border-bottom shadow-sm py-3">
      <div className="container">

        {/* Brand */}
        <Link
          className="navbar-brand d-flex align-items-center gap-2 me-lg-5"
          to="/"
        >
          <span
            className="d-flex align-items-center justify-content-center rounded-3"
            style={{
              width: '42px',
              height: '42px',
              backgroundColor: '#e8f5ec',
            }}
          >
            <FaLeaf className="text-success fs-4" />
          </span>

          <span className="fw-bold fs-4 text-dark">
            Mavuno<span className="text-success">Link</span>
          </span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler border-0 shadow-none p-2"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="navbarContent"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          {menuOpen ? (
            <FaTimes className="fs-4 text-success" />
          ) : (
            <FaBars className="fs-4 text-success" />
          )}
        </button>

        {/* Navigation */}
        <div
          className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}
          id="navbarContent"
        >
          <ul className="navbar-nav mx-auto align-items-lg-center gap-lg-2 py-3 py-lg-0">

            <li className="nav-item">
              <Link
                className={`nav-link fw-semibold px-3 rounded-3 ${
                  isActive('/') ? 'text-success bg-success-subtle' : 'text-secondary'
                }`}
                to="/"
              >
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className={`nav-link fw-semibold px-3 rounded-3 ${
                  isActive('/marketplace') ? 'text-success bg-success-subtle' : 'text-secondary'
                }`}
                to="/marketplace"
              >
                Marketplace
              </Link>
            </li>

            <li className="nav-item">
              <a
                className="nav-link fw-semibold px-3 rounded-3 text-secondary"
                href="/#how-it-works"
              >
                How It Works
              </a>
            </li>

            {user && (
              <li className="nav-item">
                <Link
                  className={`nav-link fw-semibold px-3 rounded-3 ${
                    isActive(dashboardLink)
                      ? 'text-success bg-success-subtle'
                      : 'text-secondary'
                  }`}
                  to={dashboardLink}
                >
                  Dashboard
                </Link>
              </li>
            )}

          </ul>

          {/* Account actions */}
          <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 pb-3 pb-lg-0">

            {user ? (
              <>
                <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 bg-light">
                  <FaUserCircle className="text-success fs-4" />

                  <div>
                    <div className="fw-bold text-dark small">
                      {user.username}
                    </div>
                    <small className="text-secondary">
                      {user.role}
                    </small>
                  </div>
                </div>

                <button
                  className="btn btn-outline-danger rounded-3 px-3 py-2 fw-semibold"
                  onClick={handleLogout}
                >
                  <FaSignOutAlt className="me-2" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-success rounded-3 px-4 py-2 fw-semibold"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="btn btn-success rounded-3 px-4 py-2 fw-semibold shadow-sm"
                >
                  Get Started
                  <FaArrowRight className="ms-2 small" />
                </Link>
              </>
            )}

          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
