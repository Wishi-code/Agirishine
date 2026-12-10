
import { useState, useEffect } from 'react'
import { FaArrowRight, FaLeaf } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import ProductCard from './ProductCard'
import { getProduce } from '../services/api'

function FeaturedProduce() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProduce()
        setProducts(data.slice(0, 3))
      } catch (error) {
        setError('Could not load featured produce.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  return (
    <section
      className="py-5"
      id="marketplace"
      style={{ backgroundColor: '#f8f8f2' }}
    >
      <div className="container py-lg-5">

        {/* Section heading */}
        <div className="row align-items-end mb-5">
          <div className="col-md-8">
            <div
              className="d-flex align-items-center gap-2 mb-3"
              style={{
                color: '#73964b',
                letterSpacing: '3px',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              <FaLeaf />
              OUR MARKETPLACE
            </div>

            <h2
              className="fw-bold mb-3"
              style={{
                color: '#173c27',
                fontSize: 'clamp(2rem, 4vw, 2.8rem)',
              }}
            >
              Fresh Picks from Our Farmers
            </h2>

            <p
              className="text-secondary mb-0"
              style={{ maxWidth: '550px', lineHeight: 1.8 }}
            >
              Explore quality agricultural produce sourced directly
              from farmers. Freshness and quality, brought closer to you.
            </p>
          </div>

          <div className="col-md-4 text-md-end mt-4 mt-md-0">
            <Link
              to="/marketplace"
              className="btn rounded-pill px-4 py-3 fw-semibold"
              style={{
                color: '#1d5c3d',
                border: '1px solid #1d5c3d',
                backgroundColor: 'white',
              }}
            >
              Explore Marketplace
              <FaArrowRight className="ms-2" />
            </Link>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status"></div>
            <p className="mt-3 text-secondary">
              Loading featured produce...
            </p>
          </div>
        ) : error ? (
          <div className="alert alert-danger rounded-4">
            {error}
          </div>
        ) : products.length > 0 ? (
          <div className="row g-4">
            {products.map((product) => (
              <div className="col-md-4" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm">
            <FaLeaf
              size={35}
              className="mb-3"
              style={{ color: '#73964b' }}
            />

            <h5 className="fw-bold" style={{ color: '#173c27' }}>
              Fresh produce is on its way
            </h5>

            <p className="text-secondary">
              No produce available yet. Check back soon!
            </p>

            <Link
              to="/marketplace"
              className="btn btn-outline-success rounded-pill px-4"
            >
              Explore Marketplace
            </Link>
          </div>
        )}

      </div>
    </section>
  )
}

export default FeaturedProduce
