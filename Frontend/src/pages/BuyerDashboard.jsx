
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
  FaBell,
  FaCheck,
  FaCalendarAlt,
  FaTruck,
  FaMobileAlt,
} from 'react-icons/fa'

import {
  getOrders,
  getNotifications,
  markNotificationAsRead,
  submitMpesaPayment,
} from '../services/api'

// Set this receiving number in your frontend environment variables.
const MPESA_RECEIVING_NUMBER =
  import.meta.env.VITE_MPESA_RECEIVING_NUMBER || ''

function BuyerDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [notifications, setNotifications] = useState([])
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notificationLoading, setNotificationLoading] = useState(false)

  // Manual M-Pesa payment states
  const [paymentPhones, setPaymentPhones] = useState({})
  const [receiptNumbers, setReceiptNumbers] = useState({})
  const [paymentLoading, setPaymentLoading] = useState({})
  const [paymentMessages, setPaymentMessages] = useState({})
  const [paymentErrors, setPaymentErrors] = useState({})
  const [paymentStatuses, setPaymentStatuses] = useState({})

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

    const fetchNotifications = async () => {
      try {
        setNotificationLoading(true)

        const data = await getNotifications()
        setNotifications(
          Array.isArray(data) ? data : data.results || []
        )
      } catch (err) {
        console.error('Unable to load notifications:', err)
      } finally {
        setNotificationLoading(false)
      }
    }

    fetchOrders()
    fetchNotifications()
  }, [])

  const sortedOrders = [...orders].sort(
    (a, b) =>
      new Date(b.created_at || 0) -
      new Date(a.created_at || 0)
  )

  const pendingOrders = orders.filter(
    order => order.status === 'Pending'
  )

  const acceptedOrders = orders.filter(
    order => order.status === 'Accepted'
  )

  const rejectedOrders = orders.filter(
    order => order.status === 'Rejected'
  )

  const completedOrders = orders.filter(
    order => order.status === 'Completed'
  )

  const unreadCount = notifications.filter(
    notification => !notification.is_read
  ).length

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId)

      setNotifications(previous =>
        previous.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      )
    } catch (err) {
      console.error('Unable to mark notification as read:', err)
    }
  }

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      notification => !notification.is_read
    )

    for (const notification of unreadNotifications) {
      await handleMarkAsRead(notification.id)
    }
  }

  // Submit manual M-Pesa transaction code
  const handleMpesaPayment = async (orderId) => {
    const phoneNumber = paymentPhones[orderId]?.trim()
    const receiptNumber = receiptNumbers[orderId]?.trim().toUpperCase()

    if (!MPESA_RECEIVING_NUMBER) {
      setPaymentErrors(previous => ({
        ...previous,
        [orderId]:
          'M-Pesa receiving number is not configured. Please contact the administrator.',
      }))
      return
    }

    if (!phoneNumber) {
      setPaymentErrors(previous => ({
        ...previous,
        [orderId]: 'Please enter the phone number used to send money.',
      }))
      return
    }

    if (!receiptNumber) {
      setPaymentErrors(previous => ({
        ...previous,
        [orderId]: 'Please enter your M-Pesa transaction code.',
      }))
      return
    }

    if (receiptNumber.length < 8 || receiptNumber.length > 50) {
      setPaymentErrors(previous => ({
        ...previous,
        [orderId]: 'Please enter a valid M-Pesa transaction code.',
      }))
      return
    }

    setPaymentLoading(previous => ({
      ...previous,
      [orderId]: true,
    }))

    setPaymentErrors(previous => ({
      ...previous,
      [orderId]: '',
    }))

    setPaymentMessages(previous => ({
      ...previous,
      [orderId]: '',
    }))

    try {
      const result = await submitMpesaPayment(
        orderId,
        phoneNumber,
        receiptNumber
      )

      setPaymentMessages(previous => ({
        ...previous,
        [orderId]:
          result.message ||
          'Your transaction code has been submitted and is awaiting verification.',
      }))

      setPaymentStatuses(previous => ({
        ...previous,
        [orderId]: 'Pending',
      }))

      setReceiptNumbers(previous => ({
        ...previous,
        [orderId]: '',
      }))
    } catch (err) {
      setPaymentErrors(previous => ({
        ...previous,
        [orderId]:
          err.message || 'Unable to submit your M-Pesa transaction code.',
      }))
    } finally {
      setPaymentLoading(previous => ({
        ...previous,
        [orderId]: false,
      }))
    }
  }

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

  const getStatusStep = (status) => {
    switch (status) {
      case 'Accepted':
        return 2
      case 'Completed':
        return 3
      default:
        return 1
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleDateString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const formatNotificationDate = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleString('en-KE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const getOrderTotal = (order) => {
    if (order.total_price !== undefined && order.total_price !== null) {
      return Number(order.total_price)
    }

    return (
      Number(order.quantity || 0) *
      Number(order.price_at_order || 0)
    )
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

  const renderOrderTracking = (status) => {
    if (status === 'Rejected') {
      return (
        <div className="mt-2">
          <span className="small text-danger fw-semibold">
            <FaTimesCircle className="me-1" />
            Order was not accepted
          </span>
        </div>
      )
    }

    const currentStep = getStatusStep(status)
    const steps = ['Pending', 'Accepted', 'Completed']

    return (
      <div className="order-tracking mt-3">
        <div className="d-flex align-items-center">
          {steps.map((step, index) => {
            const stepNumber = index + 1
            const isComplete = currentStep >= stepNumber

            return (
              <div
                key={step}
                className="d-flex align-items-center"
                style={{ flex: index < 2 ? 1 : 'none' }}
              >
                <div className="text-center">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center mx-auto"
                    style={{
                      width: 25,
                      height: 25,
                      backgroundColor: isComplete ? '#24713E' : '#E7EDE8',
                      color: isComplete ? '#fff' : '#829387',
                      fontSize: 11,
                    }}
                  >
                    {isComplete ? <FaCheck /> : stepNumber}
                  </div>

                  <small
                    className="d-block mt-1"
                    style={{
                      fontSize: '10px',
                      color: isComplete ? '#24713E' : '#829387',
                      fontWeight: isComplete ? 700 : 500,
                    }}
                  >
                    {step}
                  </small>
                </div>

                {index < 2 && (
                  <div
                    className="flex-grow-1 mx-1"
                    style={{
                      height: 3,
                      backgroundColor:
                        currentStep > stepNumber ? '#24713E' : '#E7EDE8',
                      marginBottom: 17,
                    }}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div
      className="buyer-dashboard py-4 py-lg-5"
      style={{
        backgroundColor: '#F5F8F4',
        minHeight: '100vh',
      }}
    >
      <style>{`
        .buyer-dashboard .notification-panel {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          width: 360px;
          max-width: calc(100vw - 32px);
          background: #fff;
          border: 1px solid #E9EFEA;
          border-radius: 15px;
          box-shadow: 0 12px 35px rgba(20, 50, 30, 0.15);
          z-index: 1050;
          overflow: hidden;
        }

        .buyer-dashboard .notification-list {
          max-height: 350px;
          overflow-y: auto;
        }

        .buyer-dashboard .notification-item {
          width: 100%;
          border: 0;
          border-bottom: 1px solid #EEF2EE;
          background: #fff;
          text-align: left;
          padding: 14px 16px;
          transition: background 0.2s ease;
        }

        .buyer-dashboard .notification-item:hover {
          background: #F5F9F5;
        }

        .buyer-dashboard .notification-item.unread {
          background: #F0F8F0;
        }

        .buyer-dashboard .notification-message {
          overflow-wrap: anywhere;
        }

        .buyer-dashboard .order-history-card {
          border: 1px solid #E9EFEA;
          border-radius: 15px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .buyer-dashboard .order-history-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 20px rgba(27, 65, 43, 0.07);
        }

        @media (max-width: 575.98px) {
          .buyer-dashboard .dashboard-header {
            align-items: stretch !important;
          }

          .buyer-dashboard .dashboard-actions {
            width: 100%;
          }

          .buyer-dashboard .marketplace-button {
            flex: 1;
            justify-content: center;
          }

          .buyer-dashboard .notification-panel {
            right: -2px;
          }

          .buyer-dashboard .welcome-heading {
            font-size: 1.45rem;
          }

          .buyer-dashboard .stat-label {
            font-size: 10px;
          }

          .buyer-dashboard .stat-title {
            font-size: 13px;
          }

          .buyer-dashboard .stat-description {
            font-size: 11px !important;
          }

          .buyer-dashboard .promotion-card {
            align-items: stretch !important;
          }

          .buyer-dashboard .promotion-button {
            width: 100%;
          }

          .buyer-dashboard .orders-header {
            align-items: flex-start !important;
          }
        }

        @media (max-width: 359.98px) {
          .buyer-dashboard .stat-card {
            padding: 12px !important;
          }

          .buyer-dashboard .stat-icon {
            width: 38px !important;
            height: 38px !important;
          }

          .buyer-dashboard .stat-label {
            display: none;
          }
        }
      `}</style>

      <div className="container-fluid px-3 px-lg-5">

        {/* Dashboard Header */}
        <div className="dashboard-header d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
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

          <div className="dashboard-actions d-flex align-items-center gap-2">

            {/* Notifications */}
            <div className="position-relative">
              <button
                type="button"
                className="btn bg-white position-relative d-flex align-items-center justify-content-center"
                onClick={() => setNotificationOpen(!notificationOpen)}
                aria-label="Open notifications"
                aria-expanded={notificationOpen}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  border: '1px solid #E2EAE2',
                  color: '#24713E',
                }}
              >
                <FaBell size={19} />

                {unreadCount > 0 && (
                  <span
                    className="position-absolute badge rounded-pill bg-danger"
                    style={{
                      top: -7,
                      right: -7,
                      fontSize: '10px',
                    }}
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="notification-panel">
                  <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
                    <div>
                      <h6 className="fw-bold mb-0" style={sectionTitle}>
                        Notifications
                      </h6>
                      <small className="text-secondary">
                        {unreadCount} unread
                      </small>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-link text-success text-decoration-none fw-semibold"
                        onClick={handleMarkAllAsRead}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="notification-list">
                    {notificationLoading ? (
                      <div className="text-center py-4">
                        <div
                          className="spinner-border spinner-border-sm text-success"
                          role="status"
                        />
                        <p className="small text-secondary mt-2 mb-0">
                          Loading notifications...
                        </p>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="text-center py-5 px-3">
                        <FaBell
                          size={27}
                          className="mb-3"
                          style={{ color: '#A7B9A9' }}
                        />
                        <p className="fw-semibold mb-1" style={sectionTitle}>
                          No notifications yet
                        </p>
                        <small className="text-secondary">
                          Updates about your orders will appear here.
                        </small>
                      </div>
                    ) : (
                      notifications.map(notification => (
                        <button
                          type="button"
                          key={notification.id}
                          className={`notification-item ${
                            !notification.is_read ? 'unread' : ''
                          }`}
                          onClick={() => handleMarkAsRead(notification.id)}
                        >
                          <div className="d-flex gap-2">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{
                                width: 34,
                                height: 34,
                                backgroundColor: '#E7F3E8',
                                color: '#287442',
                              }}
                            >
                              <FaLeaf size={14} />
                            </div>

                            <div className="flex-grow-1">
                              <div className="d-flex justify-content-between gap-2">
                                <span
                                  className="fw-bold small"
                                  style={{ color: '#234632' }}
                                >
                                  {notification.title}
                                </span>

                                {!notification.is_read && (
                                  <span
                                    className="rounded-circle bg-success flex-shrink-0 mt-1"
                                    style={{ width: 8, height: 8 }}
                                  />
                                )}
                              </div>

                              <p className="notification-message small text-secondary mb-1">
                                {notification.message}
                              </p>

                              <small className="text-secondary">
                                {formatNotificationDate(notification.created_at)}
                              </small>

                              {notification.is_read && (
                                <span className="d-block small text-success mt-1">
                                  <FaCheck size={10} className="me-1" />
                                  Read
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  <div className="p-2 text-center border-top">
                    <button
                      type="button"
                      className="btn btn-sm text-secondary"
                      onClick={() => setNotificationOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/marketplace"
              className="marketplace-button btn text-white px-4 py-3 fw-semibold d-flex align-items-center"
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

              <h2 className="welcome-heading fw-bold mb-2">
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
          {statistics.map(statistic => (
            <div className="col-6 col-xl-3" key={statistic.title}>
              <div
                className="stat-card bg-white rounded-4 p-3 p-lg-4 h-100"
                style={cardStyle}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div
                    className="stat-icon rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: 45,
                      height: 45,
                      backgroundColor: statistic.iconBg,
                      color: statistic.iconColor,
                    }}
                  >
                    {statistic.icon}
                  </div>

                  <span className="stat-label small text-secondary">
                    {statistic.label}
                  </span>
                </div>

                <h2 className="fw-bold mb-1" style={sectionTitle}>
                  {loading ? '...' : statistic.value}
                </h2>

                <div
                  className="stat-title fw-semibold small mb-1"
                  style={{ color: '#365843' }}
                >
                  {statistic.title}
                </div>

                <div
                  className="stat-description text-secondary"
                  style={{ fontSize: '12px' }}
                >
                  {statistic.description}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Marketplace Promotion */}
        <div
          className="promotion-card bg-white rounded-4 p-4 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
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
            className="promotion-button btn btn-outline-success px-4 py-2 fw-semibold"
            style={{ borderRadius: '10px' }}
          >
            Explore Produce
            <FaArrowRight className="ms-2" />
          </Link>
        </div>

        {/* Order History and Tracking */}
        <div
          className="bg-white rounded-4 overflow-hidden"
          style={cardStyle}
        >
          <div className="orders-header p-4 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 className="fw-bold mb-1" style={sectionTitle}>
                <FaBox className="me-2 text-success" />
                Order History & Tracking
              </h5>

              <p className="text-secondary small mb-0">
                Follow your purchases from order placement to completion.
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

          {/* Tracking Guide */}
          {!loading && orders.length > 0 && (
            <div className="p-3 p-md-4 border-bottom">
              <div className="d-flex align-items-center gap-2 mb-3">
                <FaTruck className="text-success" />
                <span className="fw-bold small" style={sectionTitle}>
                  Understanding your order status
                </span>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-4">
                  <span className="badge bg-warning-subtle text-dark mb-1">
                    Pending
                  </span>
                  <p className="small text-secondary mb-0">
                    Waiting for the farmer to respond.
                  </p>
                </div>

                <div className="col-12 col-md-4">
                  <span className="badge bg-success-subtle text-success mb-1">
                    Accepted
                  </span>
                  <p className="small text-secondary mb-0">
                    The farmer has confirmed your order.
                  </p>
                </div>

                <div className="col-12 col-md-4">
                  <span className="badge bg-primary-subtle text-primary mb-1">
                    Completed
                  </span>
                  <p className="small text-secondary mb-0">
                    Your order has been marked completed.
                  </p>
                </div>
              </div>
            </div>
          )}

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

          {/* Order Cards */}
          {!loading && !error && sortedOrders.length > 0 && (
            <div className="p-3 p-lg-4">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <h6 className="fw-bold mb-0" style={sectionTitle}>
                  Your purchases
                </h6>

                <small className="text-secondary">
                  Showing newest orders first
                </small>
              </div>

              <div className="row g-3">
                {sortedOrders.map(order => {
                  const total = getOrderTotal(order)
                  const paymentStatus =
                    paymentStatuses[order.id] ||
                    order.payment_status ||
                    ''

                  return (
                    <div className="col-12 col-xl-6" key={order.id}>
                      <div className="order-history-card p-3 p-md-4 h-100">

                        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{
                                width: 48,
                                height: 48,
                                backgroundColor: '#EAF5EB',
                                color: '#287442',
                              }}
                            >
                              <FaLeaf size={21} />
                            </div>

                            <div>
                              <h6
                                className="fw-bold mb-1"
                                style={{ color: '#234632' }}
                              >
                                {order.produce_name || 'Farm produce'}
                              </h6>

                              <small className="text-secondary">
                                Farmer: {order.farmer_name || 'Farmer'}
                              </small>
                            </div>
                          </div>

                          <span
                            className={`badge rounded-pill px-3 py-2 ${getStatusBadge(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <div className="row g-3 py-3 border-top border-bottom">
                          <div className="col-6">
                            <small className="text-secondary d-block mb-1">
                              Quantity
                            </small>
                            <span className="fw-bold" style={{ color: '#365843' }}>
                              {order.quantity} kg
                            </span>
                          </div>

                          <div className="col-6">
                            <small className="text-secondary d-block mb-1">
                              Total price
                            </small>
                            <span className="fw-bold" style={{ color: '#24713E' }}>
                              KSh {total.toLocaleString('en-KE')}
                            </span>
                          </div>

                          <div className="col-12">
                            <small className="text-secondary">
                              <FaCalendarAlt className="me-2" />
                              Ordered on {formatDate(order.created_at)}
                            </small>
                          </div>
                        </div>

                        {/* Manual M-Pesa Payment */}
                        {order.status !== 'Rejected' && (
                          <div
                            className="mt-3 p-3 rounded-3"
                            style={{
                              backgroundColor: '#F0F8F1',
                              border: '1px solid #DCEBDD',
                            }}
                          >
                            <div className="d-flex align-items-center gap-2 mb-2">
                              <FaMobileAlt
                                size={19}
                                style={{ color: '#24713E' }}
                              />
                              <strong style={{ color: '#173D2B' }}>
                                M-Pesa Send Money
                              </strong>
                            </div>

                            {paymentStatus === 'Pending' ||
                            paymentMessages[order.id] ? (
                              <div className="alert alert-warning small mb-0">
                                <strong>
                                  <FaClock className="me-1" />
                                  Payment awaiting verification
                                </strong>
                                <p className="mb-0 mt-1">
                                  Your transaction code has been submitted.
                                  The administrator must confirm receipt before
                                  your payment is marked successful.
                                </p>
                              </div>
                            ) : paymentStatus === 'Success' ? (
                              <div className="alert alert-success small mb-0">
                                <FaCheckCircle className="me-1" />
                                Payment verified successfully.
                              </div>
                            ) : (
                              <>
                                <p className="small text-secondary mb-3">
                                  Send the exact order amount using M-Pesa
                                  Send Money, then submit your transaction code.
                                </p>

                                {!MPESA_RECEIVING_NUMBER ? (
                                  <div className="alert alert-danger small mb-0">
                                    The M-Pesa receiving number has not been
                                    configured yet. Please contact the
                                    administrator.
                                  </div>
                                ) : (
                                  <>
                                    <div className="bg-white rounded-3 p-3 mb-3">
                                      <small className="text-secondary d-block">
                                        Send money to this M-Pesa number
                                      </small>

                                      <div className="d-flex justify-content-between align-items-center gap-2">
                                        <strong
                                          className="fs-5"
                                          style={{ color: '#24713E' }}
                                        >
                                          {MPESA_RECEIVING_NUMBER}
                                        </strong>

                                        <button
                                          type="button"
                                          className="btn btn-sm btn-outline-success"
                                          onClick={() => {
                                            navigator.clipboard?.writeText(
                                              MPESA_RECEIVING_NUMBER
                                            )
                                          }}
                                        >
                                          Copy
                                        </button>
                                      </div>

                                      <hr />

                                      <small className="text-secondary d-block">
                                        Amount to send
                                      </small>
                                      <strong
                                        className="fs-4"
                                        style={{ color: '#173D2B' }}
                                      >
                                        KSh {total.toLocaleString('en-KE')}
                                      </strong>

                                      <small className="d-block text-secondary mt-2">
                                        Payment reference: Order #{order.id}
                                      </small>
                                    </div>

                                    <div className="mb-2">
                                      <label
                                        className="form-label small fw-semibold"
                                        htmlFor={`phone-${order.id}`}
                                      >
                                        Your M-Pesa phone number
                                      </label>

                                      <input
                                        id={`phone-${order.id}`}
                                        type="tel"
                                        className="form-control"
                                        placeholder="07XXXXXXXX or 2547XXXXXXXX"
                                        value={paymentPhones[order.id] || ''}
                                        onChange={e =>
                                          setPaymentPhones(previous => ({
                                            ...previous,
                                            [order.id]: e.target.value,
                                          }))
                                        }
                                        disabled={paymentLoading[order.id]}
                                      />
                                    </div>

                                    <div className="mb-3">
                                      <label
                                        className="form-label small fw-semibold"
                                        htmlFor={`receipt-${order.id}`}
                                      >
                                        M-Pesa transaction code
                                      </label>

                                      <input
                                        id={`receipt-${order.id}`}
                                        type="text"
                                        className="form-control text-uppercase"
                                        placeholder="e.g. QWE123ABC"
                                        value={receiptNumbers[order.id] || ''}
                                        onChange={e =>
                                          setReceiptNumbers(previous => ({
                                            ...previous,
                                            [order.id]: e.target.value.toUpperCase(),
                                          }))
                                        }
                                        disabled={paymentLoading[order.id]}
                                      />
                                    </div>

                                    {paymentErrors[order.id] && (
                                      <div className="alert alert-danger py-2 small">
                                        {paymentErrors[order.id]}
                                      </div>
                                    )}

                                    <button
                                      type="button"
                                      className="btn btn-success w-100 fw-semibold"
                                      onClick={() =>
                                        handleMpesaPayment(order.id)
                                      }
                                      disabled={paymentLoading[order.id]}
                                    >
                                      {paymentLoading[order.id] ? (
                                        <>
                                          <span className="spinner-border spinner-border-sm me-2" />
                                          Submitting transaction...
                                        </>
                                      ) : (
                                        <>
                                          <FaCheckCircle className="me-2" />
                                          Submit Transaction Code
                                        </>
                                      )}
                                    </button>

                                    <small className="d-block text-secondary mt-2">
                                      Your payment will remain pending until
                                      an administrator verifies the transaction.
                                    </small>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        )}

                        <div className="pt-3">
                          <small className="fw-bold" style={{ color: '#365843' }}>
                            ORDER PROGRESS
                          </small>

                          {renderOrderTracking(order.status)}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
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
