
import { Link } from 'react-router-dom'
import { FaArrowRight, FaMapMarkerAlt } from 'react-icons/fa'

import coconut from '../assets/coconut.jpg'
import kales from '../assets/kales.jpg'
import lemon from '../assets/lemon.jpg'
import oranges from '../assets/oranges.jpg'

const localImages = {
  coconut,
  kales,
  kale: kales,
  lemon,
  lemons: lemon,
  oranges,
  orange: oranges,
}

function ProductCard({ product }) {
  const productName = product.name?.toLowerCase().trim()

  const image =
    product.image ||
    localImages[productName] ||
    'https://placehold.co/600x400?text=Farm+Produce'

  return (
    <div
      className="card h-100 border-0 overflow-hidden rounded-4"
      style={{
        backgroundColor: '#ffffff',
        boxShadow: '0 8px 28px rgba(25, 55, 35, 0.07)',
      }}
    >
      <div
        className="position-relative overflow-hidden"
        style={{
          height: '230px',
          backgroundColor: '#edf3e9',
        }}
      >
        <img
          src={image}
          alt={product.name}
          className="w-100 h-100"
          style={{ objectFit: 'cover' }}
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src =
              'https://placehold.co/600x400?text=Farm+Produce'
          }}
        />

        <span
          className="badge position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2"
          style={{
            backgroundColor: '#ffffff',
            color: '#1d5c3d',
            fontWeight: '600',
          }}
        >
          {product.category}
        </span>
      </div>

      <div className="card-body p-4 d-flex flex-column">
        <h5 className="fw-bold mb-3" style={{ color: '#173c27' }}>
          {product.name}
        </h5>

        <div className="d-flex align-items-center justify-content-between border-top pt-3 mb-3">
          <div>
            <small className="text-secondary d-block mb-1">
              Price per kg
            </small>

            <span className="fw-bold fs-4" style={{ color: '#28613a' }}>
              KSh {Number(product.price).toLocaleString()}
            </span>
          </div>

          {product.location && (
            <div className="text-end">
              <small className="text-secondary d-block mb-1">
                Location
              </small>

              <span className="small text-dark">
                <FaMapMarkerAlt
                  className="me-1"
                  style={{ color: '#73964b' }}
                />
                {product.location}
              </span>
            </div>
          )}
        </div>

        <div className="mt-auto">
          <Link
            to={`/product/${product.id}`}
            className="btn w-100 rounded-pill py-2 fw-semibold text-white"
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
  )
}

export default ProductCard
