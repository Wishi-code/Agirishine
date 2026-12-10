
import { useState, useEffect } from 'react'
import {
  FaSearch,
  FaMapMarkerAlt,
  FaLeaf,
  FaArrowRight,
  FaSeedling,
} from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { getProduce } from '../services/api'

function Marketplace() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProduce()
        setProducts(data)
      } catch (error) {
        setError('Could not load produce. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.location.toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory
  })

  const categories = [
    'All',
    'Vegetables',
    'Fruits',
    'Cereals',
    'Tubers',
    'Other',
  ]

  return (
    <div className="bg-light min-vh-100">
      {/* Marketplace Hero */}
      <section
        className="py-5"
        style={{
          background: 'linear-gradient(135deg, #123d2b 0%, #1d5c3d 65%, #36794c 100%)',
        }}
      >
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: '#d6f5a5',
                }}
              >
                <FaLeaf className="me-2" />
                MAVUNOLINK MARKETPLACE
              </span>

              <h1 className="display-4 fw-bold text-white mb-3">
                Fresh from the farm.
                <br />
                <span style={{ color: '#c4ed83' }}>Straight to you.</span>
              </h1>

              <p
                className="text-white mb-0"
                style={{ opacity: 0.85, maxWidth: '600px', fontSize: '1.05rem' }}
              >
                Discover quality farm produce directly from farmers.
                Explore available products and find exactly what you need.
              </p>
            </div>

            <div className="col-lg-4 d-none d-lg-flex justify-content-end">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  width: '170px',
                  height: '170px',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              >
                <FaSeedling style={{ fontSize: '5rem', color: '#c4ed83' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        {/* Search */}
        <div className="row justify-content-center mb-4">
          <div className="col-lg-9">
            <div
              className="card border-0 shadow-sm rounded-4"
              style={{ marginTop: '-65px', position: 'relative' }}
            >
              <div className="card-body p-3 p-md-4">
                <label className="form-label fw-semibold text-dark">
                  Find your fresh produce
                </label>

                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 rounded-start-3 ps-3">
                    <FaSearch className="text-success" />
                  </span>

                  <input
                    type="text"
                    className="form-control border-start-0 rounded-end-3 py-3 shadow-none"
                    placeholder="Search by produce name or location..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h4 className="fw-bold mb-1 text-dark">Explore produce</h4>
            <p className="text-secondary mb-0">
              Browse available products by category.
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                className={`btn rounded-pill px-3 ${
                  category === item
                    ? 'text-white'
                    : 'btn-outline-success bg-white'
                }`}
                style={
                  category === item
                    ? { backgroundColor: '#1d5c3d', borderColor: '#1d5c3d' }
                    : {}
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Product count */}
        {!loading && !error && (
          <div className="d-flex justify-content-between align-items-center mb-3">
            <p className="text-secondary mb-0">
              Showing <strong className="text-dark">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </p>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
            <p className="mt-3 text-secondary">Loading fresh produce...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger text-center rounded-4">
            {error}
          </div>
        ) : (
          <div className="row g-4">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div className="col-sm-6 col-lg-4" key={product.id}>
                  <div
                    className="card h-100 border-0 rounded-4 overflow-hidden"
                    style={{
                      boxShadow: '0 5px 24px rgba(20, 50, 35, 0.07)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                  >
                    <div
                      className="position-relative overflow-hidden"
                      style={{ height: '230px', backgroundColor: '#edf3e9' }}
                    >
                      <img
                        src={
                          product.image ||
                          'https://placehold.co/600x400?text=Farm+Produce'
                        }
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                        alt={product.name}
                      />

                      <span className="badge bg-white text-success rounded-pill px-3 py-2 position-absolute top-0 start-0 m-3 shadow-sm">
                        {product.category}
                      </span>
                    </div>

                    <div className="card-body p-4 d-flex flex-column">
                      <h5 className="fw-bold text-dark mb-2">
                        {product.name}
                      </h5>

                      <p className="text-secondary small mb-3">
                        <FaMapMarkerAlt className="text-success me-2" />
                        {product.location}
                      </p>

                      <div className="d-flex justify-content-between align-items-center border-top border-bottom py-3 mb-3">
                        <div>
                          <small className="text-secondary d-block mb-1">
                            Price
                          </small>
                          <span className="fw-bold fs-5 text-success">
                            KSh {Number(product.price).toLocaleString()}
                          </span>
                          <small className="text-secondary"> / kg</small>
                        </div>

                        <div className="text-end">
                          <small className="text-secondary d-block mb-1">
                            Available
                          </small>
                          <span className="fw-semibold text-dark">
                            {product.quantity}
                          </span>
                          <small className="text-secondary"> kg</small>
                        </div>
                      </div>

                      <div className="mt-auto">
                        <Link
                          to={`/product/${product.id}`}
                          className="btn btn-success w-100 rounded-pill py-2 fw-semibold"
                          style={{
                            backgroundColor: '#1d5c3d',
                            borderColor: '#1d5c3d',
                          }}
                        >
                          View Product
                          <FaArrowRight className="ms-2" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12">
                <div className="bg-white rounded-4 text-center py-5 shadow-sm">
                  <FaSearch className="text-secondary mb-3" size={32} />
                  <h5 className="fw-bold text-dark">No products found</h5>
                  <p className="text-secondary mb-0">
                    Try searching for something else or selecting another category.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Marketplace
