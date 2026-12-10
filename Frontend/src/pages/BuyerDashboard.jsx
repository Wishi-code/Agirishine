
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaShoppingBasket,
  FaClock,
  FaCheckCircle,
  FaStore,
  FaTimesCircle,
  FaLeaf,
  FaBox,
  FaArrowRight,
  FaMapMarkerAlt,
} from 'react-icons/fa'
import { getOrders } from '../services/api'

function BuyerDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getOrders()

        setOrders(Array.isArray(data) ? data : data.results || [])
      } catch (err) {
        setError(err.message || 'Unable to load your orders.')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const pendingOrders = orders.filter(
    order => order.status === 'Pending'
  )

  const acceptedOrders = orders.filter(
    order => order.status === 'Accepted'
  )

  const rejectedOrders = orders.filter(
    order => order.status === 'Rejected'
  )

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return 'bg-success-subtle text-success'
      case 'Rejected':
        return 'bg-danger-subtle text-danger'
      case 'Completed':
        return 'bg-primary-subtle text-primary'
      default:
        return 'bg-warning-subtle text-dark'
    }
  }

  const cardStyle = {
    border: '1px solid #E9EFEA',
    borderRadius: '18px',
    boxShadow: '0 5px 22px rgba(27, 65, 43, 0.05)',
  }

  const sectionTitle = {
    color: '#173D2B',
    fontWeight: 700,
  }

  const statistics = [
    {
      title: 'Total Orders',
      value: orders.length,
      icon: <FaShoppingBasket size={21} />,
      description: 'All your purchases',
      iconColor: '#258044',
      iconBg: '#E8F5EA',
      label: 'ALL TIME',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders.length,
      icon: <FaClock size={21} />,
      description: 'Awaiting confirmation',
      iconColor: '#D99A22',
      iconBg: '#FFF4DD',
      label: 'AWAITING',
    },
    {
      title: 'Accepted Orders',
      value: acceptedOrders.length,
      icon: <FaCheckCircle size={21} />,
      description: 'Confirmed by farmers',
      iconColor: '#287A45',
      iconBg: '#E6F5ED',
      label: 'CONFIRMED',
    },
    {
      title: 'Rejected Orders',
      value: rejectedOrders.length,
      icon: <FaTimesCircle size={21} />,
      description: 'Not accepted',
      iconColor: '#D34B4B',
      iconBg: '#FCEAEA',
      label: 'DECLINED',
    },
  ]

  return (
    <div
      className="py-4 py-lg-5"
      style={{
        backgroundColor: '#F5F8F4',
        minHeight: '100vh',
      }}
    >
      <div className="container-fluid px-3 px-lg-5">

        {/* Dashboard Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <div
              className="small fw-semibold mb-2"
              style={{ color: '#64856E' }}
            >
              MY ACCOUNT / OVERVIEW
            </div>

            <h2 className="fw-bold mb-1" style={sectionTitle}>
              Buyer Dashboard
            </h2>

            <p className="text-secondary mb-0">
              Welcome back! Keep track of your purchases and orders.
            </p>
          </div>

          <Link
            to="/marketplace"
            className="btn text-white px-4 py-3 fw-semibold"
            style={{
              backgroundColor: '#24713E',
              borderRadius: '12px',
              textDecoration: 'none',
            }}
          >
            <FaStore className="me-2" />
            Browse Marketplace
            <FaArrowRight className="ms-2" />
          </Link>
        </div>

        {/* Welcome Banner */}
        <div
          className="rounded-4 p-4 p-lg-5 mb-4 text-white overflow-hidden"
          style={{
            background: 'linear-gradient(110deg, #17452F, #286C43 65%, #43864F)',
          }}
        >
          <div className="row align-items-center">
            <div className="col-lg-8">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: '#E4F7D8',
                }}
              >
                <FaLeaf className="me-2" />
                WELCOME TO MAVUNOLINK
              </span>

              <h2 className="fw-bold mb-2">
                Fresh produce, directly from farmers.
              </h2>

              <p className="mb-0" style={{ color: '#D8EADD' }}>
                Discover quality farm produce, place orders and stay
                updated on your purchases.
              </p>
            </div>

            <div className="col-lg-4 text-lg-end mt-4 mt-lg-0">
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center"
                style={{
                  width: 105,
                  height: 105,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  color: '#D5F5B5',
                }}
              >
                <FaShoppingBasket size={48} />
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="row g-3 g-lg-4 mb-4">
          {statistics.map((statistic) => (
            <div className="col-6 col-xl-3" key={statistic.title}>
              <div
                className="bg-white rounded-4 p-3 p-lg-4 h-100"
                style={cardStyle}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: 45,
                      height: 45,
                      backgroundColor: statistic.iconBg,
                      color: statistic.iconColor,
                    }}
                  >
                    {statistic.icon}
                  </div>

                  <span className="small text-secondary">
                    {statistic.label}
                  </span>
                </div>

                <h2 className="fw-bold mb-1" style={sectionTitle}>
                  {loading ? '...' : statistic.value}
                </h2>

                <div className="fw-semibold small mb-1" style={{ color: '#365843' }}>
                  {statistic.title}
                </div>

                <div className="text-secondary" style={{ fontSize: '12px' }}>
                  {statistic.description}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Marketplace Promotion */}
        <div
          className="bg-white rounded-4 p-4 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
          style={cardStyle}
        >
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center"
              style={{
                width: 52,
                height: 52,
                backgroundColor: '#EAF5EB',
                color: '#287442',
                flexShrink: 0,
              }}
            >
              <FaStore size={23} />
            </div>

            <div>
              <h6 className="fw-bold mb-1" style={sectionTitle}>
                Looking for fresh farm produce?
              </h6>
              <p className="text-secondary small mb-0">
                Explore available produce from farmers in the marketplace.
              </p>
            </div>
          </div>

          <Link
            to="/marketplace"
            className="btn btn-outline-success px-4 py-2 fw-semibold"
            style={{ borderRadius: '10px' }}
          >
            Explore Produce
            <FaArrowRight className="ms-2" />
          </Link>
        </div>

        {/* My Orders */}
        <div
          className="bg-white rounded-4 overflow-hidden"
          style={cardStyle}
        >
          <div className="p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-1" style={sectionTitle}>
                <FaBox className="me-2 text-success" />
                My Orders
              </h5>

              <p className="text-secondary small mb-0">
                View and track the status of your purchases.
              </p>
            </div>

            <span
              className="badge rounded-pill px-3 py-2"
              style={{
                backgroundColor: '#EAF5EB',
                color: '#287442',
              }}
            >
              {orders.length} Total Orders
            </span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="text-center py-5">
              <div
                className="spinner-border"
                style={{ color: '#287442' }}
                role="status"
              >
                <span className="visually-hidden">Loading...</span>
              </div>

              <p className="text-secondary mt-3 mb-0">
                Loading your orders...
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-4">
              <div className="alert alert-danger rounded-3 mb-0">
                {error}
              </div>
            </div>
          )}

          {/* Empty Orders */}
          {!loading && !error && orders.length === 0 && (
            <div className="text-center py-5 px-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: 75,
                  height: 75,
                  backgroundColor: '#EAF5EB',
                  color: '#287442',
                }}
              >
                <FaShoppingBasket size={32} />
              </div>

              <h5 className="fw-bold" style={sectionTitle}>
                No orders yet
              </h5>

              <p className="text-secondary mb-4">
                Your orders will appear here once you purchase produce
                from our farmers.
              </p>

              <Link
                to="/marketplace"
                className="btn text-white px-4 py-2"
                style={{
                  backgroundColor: '#24713E',
                  borderRadius: '10px',
                }}
              >
                <FaStore className="me-2" />
                Browse Marketplace
              </Link>
            </div>
          )}

          {/* Orders Table */}
          {!loading && !error && orders.length > 0 && (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead style={{ backgroundColor: '#F7FAF7' }}>
                  <tr>
                    {[
                      'Product',
                      'Farmer',
                      'Quantity',
                      'Total Price',
                      'Status',
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="text-secondary small fw-semibold py-3 px-3"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td className="px-3 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="rounded-3 d-flex align-items-center justify-content-center"
                            style={{
                              width: 42,
                              height: 42,
                              backgroundColor: '#EAF5EB',
                              color: '#287442',
                              flexShrink: 0,
                            }}
                          >
                            <FaLeaf />
                          </div>

                          <span className="fw-semibold" style={{ color: '#234632' }}>
                            {order.produce_name}
                          </span>
                        </div>
                      </td>

                      <td className="fw-semibold" style={{ color: '#365843' }}>
                        {order.farmer_name || 'Farmer'}
                      </td>

                      <td>
                        {order.quantity} kg
                      </td>

                      <td className="fw-bold" style={{ color: '#24713E' }}>
                        KSh {Number(order.total_price || 0).toLocaleString('en-KE')}
                      </td>

                      <td>
                        <span
                          className={`badge rounded-pill px-3 py-2 ${getStatusBadge(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4 px-1">
          <small className="text-secondary">
            <FaLeaf className="text-success me-1" />
            MavunoLink Buyer Dashboard
          </small>

          <small className="text-secondary">
            Connecting you directly to farmers.
          </small>
        </div>

      </div>
    </div>
  )
}

export default BuyerDashboard
