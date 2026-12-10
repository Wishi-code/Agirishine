
import { Link } from 'react-router-dom'
import {
  FaLeaf,
  FaArrowRight,
  FaSeedling,
} from 'react-icons/fa'

function Footer() {
  return (
    <footer
      className="text-white pt-5 pb-3"
      id="about"
      style={{
        background: 'linear-gradient(145deg, #103b29, #164f35)',
      }}
    >
      <div className="container">

        <div className="row gy-4 pb-4">

          {/* Brand */}
          <div className="col-lg-5 col-md-6">
            <Link
              to="/"
              className="d-inline-flex align-items-center gap-2 text-white text-decoration-none mb-3"
            >
              <span className="bg-white bg-opacity-10 rounded-3 p-2">
                <FaLeaf className="fs-3 text-warning" />
              </span>

              <span className="fs-3 fw-bold">
                Mavuno<span className="text-warning">Link</span>
              </span>
            </Link>

            <p className="text-white-50 lh-lg mb-4" style={{ maxWidth: '380px' }}>
              Connecting farmers to markets. Discover fresh agricultural
              produce, connect directly with farmers and create better
              opportunities for Kenyan agriculture.
            </p>

            <div className="d-flex align-items-center gap-2 text-warning">
              <FaSeedling />
              <span className="small fw-semibold">
                Growing together, from farm to market.
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-4">Quick Links</h6>

            <ul className="list-unstyled d-flex flex-column gap-3">
              <li>
                <Link to="/" className="text-white-50 text-decoration-none">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/marketplace" className="text-white-50 text-decoration-none">
                  Marketplace
                </Link>
              </li>

              <li>
                <a href="/#how-it-works" className="text-white-50 text-decoration-none">
                  How It Works
                </a>
              </li>

              <li>
                <Link to="/register" className="text-white-50 text-decoration-none">
                  Create Account
                  <FaArrowRight className="ms-2 small" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Our mission */}
          <div className="col-lg-4">
            <h6 className="fw-bold mb-4">Our Mission</h6>

            <p className="text-white-50 lh-lg">
              Making agricultural trade easier by bringing farmers and
              buyers together through a simple, accessible marketplace.
            </p>

            <span className="badge rounded-pill bg-white bg-opacity-10 text-warning px-3 py-2">
              Supporting Kenyan Agriculture
            </span>
          </div>

        </div>

        {/* Bottom section */}
        <div className="border-top border-white border-opacity-25 pt-3 mt-3">
          <div className="row align-items-center gy-2">

            <div className="col-md-6">
              <small className="text-white-50">
                © {new Date().getFullYear()} MavunoLink. All rights reserved.
              </small>
            </div>

            <div className="col-md-6 text-md-end">
              <small className="text-white-50">
                Made for farmers and buyers in Kenya.
              </small>
            </div>

          </div>
        </div>

      </div>
    </footer>
  )
}

export default Footer
