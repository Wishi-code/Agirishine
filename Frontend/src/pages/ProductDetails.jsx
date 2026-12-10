
import { Link, useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  FaArrowLeft,
  FaArrowRight,
  FaMapMarkerAlt,
  FaUser,
  FaBox,
  FaLeaf,
  FaCheckCircle,
  FaShoppingBasket,
} from 'react-icons/fa'
import { getProduceById, createOrder } from '../services/api'

function ProductDetails() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [quantity, setQuantity] = useState('1')
  const [buyerName, setBuyerName] = useState('')
  const [buyerPhone, setBuyerPhone] = useState('')
  const [location, setLocation] = useState('')

  const [orderSubmitted, setOrderSubmitted] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProduceById(id)
        setProduct(data)
      } catch (error) {
        setError('Could not load product details. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  const requestedQuantity = Number(quantity)
  const availableQuantity = Number(product?.quantity || 0)

  const quantityTooHigh = requestedQuantity > availableQuantity

  const invalidQuantity =
    quantity === '' ||
    !Number.isInteger(requestedQuantity) ||
    requestedQuantity < 1 ||
    quantityTooHigh

  const handleOrderSubmit = async (event) => {
    event.preventDefault()

    setOrderError('')
    setOrderSubmitted(false)

    if (invalidQuantity) {
      setOrderError(
        `Sorry! You cannot order more than the available quantity of ${availableQuantity} kg.`
      )
      return
    }

    setSubmitting(true)

    try {
      const orderData = {
        produce: product.id,
        buyer_name: buyerName,
        buyer_phone: buyerPhone,
        buyer_location: location,
        quantity: requestedQuantity,
      }

      await createOrder(orderData)

      setOrderSubmitted(true)
      setQuantity('1')
      setBuyerName('')
      setBuyerPhone('')
      setLocation('')

      // Refresh product details to display the remaining stock.
      try {
        const updatedProduct = await getProduceById(id)
        setProduct(updatedProduct)
      } catch (refreshError) {
        console.error('Could not refresh product stock:', refreshError)
      }

    } catch (error) {
      setOrderError(
        error.message || 'Could not place your order. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-success" role="status"></div>
        <p className="mt-3 text-secondary">
          Loading product details...
        </p>
      </div>
    )
  }

  // Error state
  if (error || !product) {
    return (
      <div className="container py-5 text-center">
        <div className="bg-light rounded-4 p-5">
          <FaLeaf size={35} className="text-success mb-3" />
          <h2 className="fw-bold">Product not found</h2>
          <p className="text-secondary">{error}</p>

          <Link
            to="/marketplace"
            className="btn btn-success rounded-pill px-4 mt-3"
          >
            <FaArrowLeft className="me-2" />
            Back to Marketplace
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#f8f8f2', minHeight: '100vh' }}>
      <div className="container py-5">

        {/* Back navigation */}
        <Link
          to="/marketplace"
          className="text-decoration-none fw-semibold"
          style={{ color: '#28613a' }}
        >
          <FaArrowLeft className="me-2" />
          Back to Marketplace
        </Link>

        <div className="row g-4 g-lg-5 mt-3 align-items-start">

          {/* Product image and information */}
          <div className="col-lg-6">

            <div
              className="rounded-4 overflow-hidden shadow-sm bg-white"
              style={{ border: '1px solid #edf0e7' }}
            >
              <img
                src={
                  product.image ||
                  'https://placehold.co/600x400?text=Farm+Produce'
                }
                alt={product.name}
                className="w-100"
                style={{
                  height: '430px',
                  objectFit: 'cover',
                }}
              />
            </div>

            <div className="mt-4">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: '#e6f0dc',
                  color: '#28613a',
                }}
              >
                <FaLeaf className="me-2" />
                {product.category}
              </span>

              <h1
                className="fw-bold mb-3"
                style={{
                  color: '#173c27',
                  fontSize: 'clamp(2rem, 4vw, 2.8rem)',
                }}
              >
                {product.name}
              </h1>

              <h2
                className="fw-bold mb-3"
                style={{ color: '#28613a' }}
              >
                KSh {Number(product.price).toLocaleString()}
                <small className="text-secondary fs-6 fw-normal">
                  {' '} / kg
                </small>
              </h2>

              <p
                className="text-secondary"
                style={{ lineHeight: 1.9 }}
              >
                {product.description}
              </p>
            </div>

            {/* Product information */}
            <div
              className="bg-white rounded-4 p-4 mt-4"
              style={{
                border: '1px solid #edf0e7',
                boxShadow: '0 5px 20px rgba(25,55,35,0.04)',
              }}
            >
              <h5 className="fw-bold mb-4" style={{ color: '#173c27' }}>
                Product Information
              </h5>

              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: '45px',
                    height: '45px',
                    backgroundColor: '#edf4e6',
                    color: '#28613a',
                  }}
                >
                  <FaUser />
                </div>

                <div>
                  <small className="text-secondary">Farmer</small>
                  <p className="fw-semibold mb-0">
                    {product.farmer_name}
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: '45px',
                    height: '45px',
                    backgroundColor: '#edf4e6',
                    color: '#28613a',
                  }}
                >
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <small className="text-secondary">Farm Location</small>
                  <p className="fw-semibold mb-0">
                    {product.location}
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: '45px',
                    height: '45px',
                    backgroundColor: '#edf4e6',
                    color: '#28613a',
                  }}
                >
                  <FaBox />
                </div>

                <div>
                  <small className="text-secondary">
                    Available Quantity
                  </small>
                  <p className="fw-semibold mb-0">
                    {product.quantity} kg
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order form */}
          <div className="col-lg-6">
            <div
              className="card border-0 rounded-4 shadow-sm"
              style={{ backgroundColor: '#ffffff' }}
            >
              <div
                className="p-4 rounded-top-4"
                style={{
                  background: 'linear-gradient(120deg, #123d2b, #28613a)',
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: '48px',
                      height: '48px',
                      backgroundColor: 'rgba(255,255,255,0.15)',
                      color: '#bde58c',
                    }}
                  >
                    <FaShoppingBasket size={21} />
                  </div>

                  <div>
                    <h4 className="fw-bold text-white mb-1">
                      Place Your Order
                    </h4>
                    <small style={{ color: '#d5e5d3' }}>
                      Complete the details below to order.
                    </small>
                  </div>
                </div>
              </div>

              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleOrderSubmit}>

                  {/* Quantity */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Quantity (kg)
                    </label>

                    <input
                      type="number"
                      className={`form-control form-control-lg rounded-3 ${
                        quantityTooHigh ||
                        (quantity !== '' && requestedQuantity < 1) ||
                        (quantity !== '' &&
                          !Number.isInteger(requestedQuantity))
                          ? 'is-invalid'
                          : ''
                      }`}
                      min="1"
                      step="1"
                      value={quantity}
                      onChange={(event) => {
                        setQuantity(event.target.value)
                        setOrderError('')
                        setOrderSubmitted(false)
                      }}
                      required
                    />

                    <small className="text-secondary d-block mt-2">
                      Available stock: {product.quantity} kg
                    </small>

                    {quantityTooHigh && (
                      <div className="alert alert-danger rounded-3 mt-3 mb-0">
                        <strong>Quantity not available!</strong>
                        <p className="mb-0 mt-1">
                          Sorry, you cannot order more than the available
                          quantity. Only {product.quantity} kg is currently
                          available.
                        </p>
                      </div>
                    )}

                    {quantity !== '' && requestedQuantity < 1 && (
                      <div className="text-danger mt-2 fw-semibold">
                        Please enter a quantity of at least 1 kg.
                      </div>
                    )}

                    {quantity !== '' &&
                      !Number.isInteger(requestedQuantity) &&
                      requestedQuantity > 0 && (
                        <div className="text-danger mt-2 fw-semibold">
                          Please enter a whole number.
                        </div>
                      )}
                  </div>

                  {/* Buyer name */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Your Name
                    </label>

                    <input
                      type="text"
                      className="form-control form-control-lg rounded-3"
                      placeholder="Enter your full name"
                      value={buyerName}
                      onChange={(event) =>
                        setBuyerName(event.target.value)
                      }
                      required
                    />
                  </div>

                  {/* Phone number */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      className="form-control form-control-lg rounded-3"
                      placeholder="07XXXXXXXX"
                      value={buyerPhone}
                      onChange={(event) =>
                        setBuyerPhone(event.target.value)
                      }
                      required
                    />
                  </div>

                  {/* Location */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Your Location
                    </label>

                    <input
                      type="text"
                      className="form-control form-control-lg rounded-3"
                      placeholder="e.g. Kutus"
                      value={location}
                      onChange={(event) =>
                        setLocation(event.target.value)
                      }
                      required
                    />
                  </div>

                  {/* Estimated total */}
                  <div
                    className="rounded-4 p-4 mb-4"
                    style={{ backgroundColor: '#edf4e6' }}
                  >
                    <small className="text-secondary fw-semibold">
                      ESTIMATED TOTAL
                    </small>

                    <h3
                      className="fw-bold mb-0 mt-2"
                      style={{ color: '#1d5c3d' }}
                    >
                      KSh{' '}
                      {(
                        Number(product.price) *
                        (quantity === '' ? 0 : requestedQuantity)
                      ).toLocaleString()}
                    </h3>
                  </div>

                  {/* Order error */}
                  {orderError && (
                    <div className="alert alert-danger rounded-3">
                      {orderError}
                    </div>
                  )}

                  {/* Submit button */}
                  <button
                    type="submit"
                    className="btn btn-lg w-100 rounded-pill py-3 fw-semibold text-white"
                    style={{
                      backgroundColor: invalidQuantity
                        ? '#9ca89f'
                        : '#1d5c3d',
                      borderColor: invalidQuantity
                        ? '#9ca89f'
                        : '#1d5c3d',
                      cursor: invalidQuantity ? 'not-allowed' : 'pointer',
                    }}
                    disabled={submitting || invalidQuantity}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Submitting Order...
                      </>
                    ) : invalidQuantity ? (
                      'Enter a Valid Quantity'
                    ) : (
                      <>
                        Place Order
                        <FaArrowRight className="ms-2" />
                      </>
                    )}
                  </button>
                </form>

                {/* Successful order message */}
                {orderSubmitted && (
                  <div className="alert alert-success rounded-4 mt-4 mb-0">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <FaCheckCircle />
                      <h5 className="fw-bold mb-0">
                        Order Submitted Successfully!
                      </h5>
                    </div>

                    <p className="mb-0">
                      Your order has been saved. Thank you for using
                      MavunoLink!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default ProductDetails
