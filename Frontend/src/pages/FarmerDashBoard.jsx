
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  FaLeaf,
  FaBox,
  FaShoppingCart,
  FaClock,
  FaPlus,
  FaMapMarkerAlt,
  FaEdit,
  FaTrash,
  FaSeedling,
  FaCheckCircle,
  FaImage,
  FaChartLine,
  FaUserCircle,
  FaBell,
  FaTimes,
  FaCheck,
  FaUpload,
  FaCamera,
  FaMobileAlt,
  FaSave,
} from 'react-icons/fa'

import FarmerAnalytics from '../components/FarmerAnalytics'
import LowStockAlerts from '../components/LowStockAlerts'

import {
  getOrders,
  updateOrderStatus,
  getProduce,
  createProduce,
  deleteProduce,
  updateProduce,
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  getProfile,
  updateProfile,
} from '../services/api'

function FarmerDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const imageInputRef = useRef(null)

  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])

  const [loadingProducts, setLoadingProducts] = useState(true)
  const [loadingOrders, setLoadingOrders] = useState(true)

  const [name, setName] = useState('')
  const [category, setCategory] = useState('Vegetables')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')
  const [location, setLocation] = useState('')

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [editingProduct, setEditingProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingProduct, setDeletingProduct] = useState(null)

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [loadingNotifications, setLoadingNotifications] = useState(false)

  // FARMER M-PESA PROFILE
  const [mpesaNumber, setMpesaNumber] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingMpesa, setSavingMpesa] = useState(false)
  const [mpesaMessage, setMpesaMessage] = useState('')
  const [mpesaError, setMpesaError] = useState('')

  const colors = {
    dark: '#173D2B',
    green: '#267344',
    lightGreen: '#EAF5EC',
    muted: '#718078',
    border: '#E8EEE9',
    background: '#F5F8F5',
  }

  const cardStyle = {
    backgroundColor: '#FFFFFF',
    border: `1px solid ${colors.border}`,
    borderRadius: '18px',
    boxShadow: '0 5px 24px rgba(24, 58, 37, 0.045)',
  }

  const inputStyle = {
    borderRadius: '10px',
    padding: '12px 14px',
    border: '1px solid #DFE8E0',
    backgroundColor: '#FAFCFA',
    boxShadow: 'none',
  }

  const getList = (data) => {
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.results)) return data.results
    return []
  }

  const fetchProducts = useCallback(async () => {
    try {
      const data = await getProduce()
      setProducts(getList(data))
    } catch (error) {
      console.error('Error fetching produce:', error)
    } finally {
      setLoadingProducts(false)
    }
  }, [])

  const fetchOrders = useCallback(async () => {
    try {
      const data = await getOrders()
      setOrders(getList(data))
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  const fetchNotifications = useCallback(async () => {
    try {
      setLoadingNotifications(true)

      const [notificationData, countData] = await Promise.all([
        getNotifications(),
        getUnreadNotificationCount(),
      ])

      setNotifications(getList(notificationData))

      const count =
        typeof countData === 'number'
          ? countData
          : countData?.unread_count ?? countData?.count ?? 0

      setUnreadCount(Number(count) || 0)
    } catch (error) {
      console.error('Error fetching notifications:', error)
    } finally {
      setLoadingNotifications(false)
    }
  }, [])

  const fetchProfile = useCallback(async () => {
    try {
      setLoadingProfile(true)
      const data = await getProfile()
      setMpesaNumber(data?.mpesa_number || '')
    } catch (error) {
      console.error('Error fetching farmer profile:', error)
      setMpesaError(error.message || 'Could not load your profile.')
    } finally {
      setLoadingProfile(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
    fetchOrders()
    fetchNotifications()
    fetchProfile()

    const interval = setInterval(fetchNotifications, 30000)

    return () => clearInterval(interval)
  }, [
    fetchProducts,
    fetchOrders,
    fetchNotifications,
    fetchProfile,
  ])

  // Release temporary image preview URLs when they change.
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  // SAVE FARMER M-PESA NUMBER
  const handleSaveMpesa = async (event) => {
    event.preventDefault()

    setMpesaMessage('')
    setMpesaError('')

    const cleanedNumber = mpesaNumber.trim().replace(/\s+/g, '')

    const validKenyanNumber =
      /^(?:\+254|254|0)7\d{8}$/.test(cleanedNumber) ||
      /^(?:\+254|254|0)1\d{8}$/.test(cleanedNumber)

    if (!validKenyanNumber) {
      setMpesaError(
        'Enter a valid Kenyan M-Pesa number, e.g. 0712345678 or 254712345678.'
      )
      return
    }

    try {
      setSavingMpesa(true)

      const data = await updateProfile({
        mpesa_number: cleanedNumber,
      })

      setMpesaNumber(data?.mpesa_number || cleanedNumber)
      setMpesaMessage('Your M-Pesa receiving number has been saved successfully.')
    } catch (error) {
      setMpesaError(
        error.message || 'Could not save your M-Pesa number. Please try again.'
      )
    } finally {
      setSavingMpesa(false)
    }
  }

  const myProducts = products.filter(
    (product) =>
      product.farmer_username === user?.username ||
      (
        user?.id &&
        Number(product.farmer) === Number(user.id)
      )
  )

  const pendingOrders = orders.filter(
    (order) => order.status === 'Pending'
  ).length

  const completedOrders = orders.filter(
    (order) => order.status === 'Completed'
  ).length

  const resetForm = () => {
    setName('')
    setCategory('Vegetables')
    setPrice('')
    setQuantity('')
    setLocation('')
    setImageFile(null)
    setImagePreview('')
    setEditingProduct(null)

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  // IMAGE SELECTION AND PREVIEW
  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // CREATE OR UPDATE PRODUCE
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!name.trim() || !price || !quantity || !location.trim()) {
      alert('Please complete all required fields.')
      return
    }

    if (!editingProduct && !imageFile) {
      alert('Please select a photograph of your produce before submitting.')
      return
    }

    const produceData = new FormData()

    produceData.append('farmer_name', user?.username || '')
    produceData.append('name', name.trim())
    produceData.append('category', category)

    produceData.append(
      'description',
      editingProduct?.description ||
        `Fresh ${name.toLowerCase()} available from our farm.`
    )

    produceData.append('price', price)
    produceData.append('quantity', quantity)
    produceData.append('location', location.trim())

    if (imageFile) {
      produceData.append('image', imageFile)
    }

    try {
      setSaving(true)

      if (editingProduct) {
        await updateProduce(editingProduct.id, produceData)
        alert('Produce and its details updated successfully!')
      } else {
        await createProduce(produceData)
        alert('Produce and photograph uploaded successfully!')
      }

      resetForm()
      await fetchProducts()
    } catch (error) {
      console.error('Produce submission failed:', error)
      alert(error.message || 'Could not save produce. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setName(product.name)
    setCategory(product.category)
    setPrice(product.price)
    setQuantity(product.quantity)
    setLocation(product.location)

    setImageFile(null)
    setImagePreview(product.image || '')

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }

    document.getElementById('produce-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  const handleDeleteProduct = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this produce?'
    )

    if (!confirmed) return

    try {
      setDeletingProduct(id)
      await deleteProduce(id)

      setProducts((current) =>
        current.filter((product) => product.id !== id)
      )

      alert('Produce deleted successfully!')
    } catch (error) {
      alert(error.message || 'Could not delete this produce.')
    } finally {
      setDeletingProduct(null)
    }
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus)

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      )

      alert('Order status updated successfully!')
    } catch (error) {
      alert(error.message || 'Could not update order status.')
    }
  }

  const handleOpenNotifications = async () => {
    setShowNotifications((current) => !current)
    await fetchNotifications()
  }

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId)

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      )

      setUnreadCount((count) => Math.max(0, count - 1))
    } catch (error) {
      console.error('Could not mark notification as read:', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await Promise.all(
        notifications
          .filter((notification) => !notification.is_read)
          .map((notification) =>
            markNotificationAsRead(notification.id)
          )
      )

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      )

      setUnreadCount(0)
    } catch (error) {
      console.error('Could not mark all notifications as read:', error)
      await fetchNotifications()
    }
  }

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Accepted':
        return { backgroundColor: '#E5F5E9', color: '#23743C' }

      case 'Completed':
        return { backgroundColor: '#E8F0FF', color: '#3865B5' }

      case 'Rejected':
        return { backgroundColor: '#FCEAEA', color: '#C43D3D' }

      default:
        return { backgroundColor: '#FFF3D9', color: '#A47717' }
    }
  }

  const formatDate = (date) => {
    if (!date) return ''

    const parsed = new Date(date)

    return Number.isNaN(parsed.getTime())
      ? ''
      : parsed.toLocaleString()
  }

  const SectionHeader = ({ icon, title, description, badge }) => (
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 p-4 border-bottom">
      <div className="d-flex align-items-center gap-3">
        <div
          className="d-flex justify-content-center align-items-center rounded-3"
          style={{
            width: 44,
            height: 44,
            backgroundColor: colors.lightGreen,
            color: colors.green,
            fontSize: 19,
          }}
        >
          {icon}
        </div>

        <div>
          <h5 className="fw-bold mb-1" style={{ color: colors.dark }}>
            {title}
          </h5>
          <p className="small text-secondary mb-0">{description}</p>
        </div>
      </div>

      {badge && (
        <span
          className="badge rounded-pill px-3 py-2"
          style={{ backgroundColor: '#EDF5EF', color: colors.green }}
        >
          {badge}
        </span>
      )}
    </div>
  )

  const StatCard = ({ icon, label, value, note, background, iconColor }) => (
    <div className="col-6 col-xl-3">
      <div className="h-100 p-3 p-lg-4" style={cardStyle}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div
            className="d-flex justify-content-center align-items-center rounded-4"
            style={{
              width: 45,
              height: 45,
              backgroundColor: background,
              color: iconColor,
              fontSize: 20,
            }}
          >
            {icon}
          </div>
          <FaChartLine style={{ color: '#B9C9BD' }} />
        </div>

        <h2 className="fw-bold mb-1" style={{ color: colors.dark }}>
          {value}
        </h2>
        <div className="fw-semibold mb-1">{label}</div>
        <small className="text-secondary">{note}</small>
      </div>
    </div>
  )

  return (
    <div
      className="farmer-dashboard"
      style={{
        backgroundColor: colors.background,
        minHeight: '100vh',
        padding: '28px 0 45px',
        overflowX: 'hidden',
      }}
    >
      <style>{`
        .farmer-dashboard,
        .farmer-dashboard * {
          box-sizing: border-box;
        }

        .farmer-dashboard .dashboard-panel {
          min-width: 0;
          max-width: 100%;
        }

        .farmer-dashboard .dashboard-table-wrapper {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }

        .farmer-dashboard .dashboard-table {
          min-width: 800px;
          margin-bottom: 0;
        }

        .farmer-dashboard .image-upload-zone {
          display: block;
          width: 100%;
          padding: 24px;
          background: #F8FBF8;
          border: 2px dashed #9AB99F;
          border-radius: 14px;
          cursor: pointer;
          transition: background 0.2s ease, border-color 0.2s ease;
        }

        .farmer-dashboard .image-upload-zone:hover {
          background: #EFF8F0;
          border-color: #267344;
        }

        .farmer-dashboard .image-upload-zone input[type="file"] {
          width: 100%;
          cursor: pointer;
        }

        .farmer-dashboard .image-preview {
          width: 100%;
          max-width: 260px;
          height: 180px;
          object-fit: cover;
          border-radius: 12px;
          border: 1px solid #DFE8E0;
        }

        @media(max-width: 575.98px) {
          .farmer-dashboard {
            padding-top: 18px !important;
          }

          .farmer-dashboard .dashboard-container {
            padding-left: 14px !important;
            padding-right: 14px !important;
          }

          .farmer-dashboard .dashboard-panel-body {
            padding: 16px !important;
          }

          .farmer-dashboard .image-upload-zone {
            padding: 16px;
          }

          .farmer-dashboard .dashboard-form-actions {
            display: flex;
            flex-direction: column;
          }

          .farmer-dashboard .dashboard-form-actions button {
            width: 100%;
          }

          .farmer-dashboard .dashboard-table {
            min-width: 800px;
          }

          .farmer-dashboard .notification-dropdown {
            position: fixed !important;
            top: 80px !important;
            right: 12px !important;
            left: 12px !important;
            width: auto !important;
          }
        }
      `}</style>

      <div className="container-fluid px-3 px-lg-5 dashboard-container">

        {/* DASHBOARD HEADING */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <div
              className="small fw-bold mb-2"
              style={{ color: colors.green, letterSpacing: '1.5px' }}
            >
              MAVUNOLINK / FARM MANAGEMENT
            </div>

            <h2 className="fw-bold mb-1" style={{ color: colors.dark }}>
              Farmer Dashboard
            </h2>

            <p className="text-secondary mb-0">
              Welcome back, {user?.username || 'Farmer'}! Manage your farm and grow your market.
            </p>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="position-relative">
              <button
                type="button"
                className="btn bg-white position-relative"
                onClick={handleOpenNotifications}
                style={{
                  width: 46,
                  height: 46,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 13,
                  color: colors.dark,
                }}
                aria-label="Notifications"
              >
                <FaBell />

                {unreadCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div
                    className="position-fixed top-0 start-0 w-100 h-100"
                    style={{ zIndex: 1040 }}
                    onClick={() => setShowNotifications(false)}
                  />

                  <div
                    className="notification-dropdown position-absolute bg-white shadow-lg"
                    style={{
                      top: 55,
                      right: 0,
                      width: 350,
                      maxWidth: 'calc(100vw - 30px)',
                      border: `1px solid ${colors.border}`,
                      borderRadius: 14,
                      zIndex: 1050,
                      overflow: 'hidden',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
                      <div>
                        <strong style={{ color: colors.dark }}>
                          Notifications
                        </strong>
                        <small className="text-secondary d-block">
                          {unreadCount} unread
                        </small>
                      </div>

                      <button
                        type="button"
                        className="btn btn-light btn-sm"
                        onClick={() => setShowNotifications(false)}
                      >
                        <FaTimes />
                      </button>
                    </div>

                    {unreadCount > 0 && (
                      <div className="text-end px-3 py-2">
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 text-decoration-none"
                          onClick={handleMarkAllAsRead}
                        >
                          <FaCheck className="me-1" />
                          Mark all as read
                        </button>
                      </div>
                    )}

                    <div style={{ maxHeight: 330, overflowY: 'auto' }}>
                      {loadingNotifications ? (
                        <p className="text-center text-secondary p-4 mb-0">
                          Loading notifications...
                        </p>
                      ) : notifications.length === 0 ? (
                        <p className="text-center text-secondary p-4 mb-0">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className="p-3 border-bottom"
                            style={{
                              backgroundColor: notification.is_read
                                ? '#FFFFFF'
                                : '#F1F8F2',
                            }}
                          >
                            <strong className="small">
                              {notification.title}
                            </strong>
                            <p className="small text-secondary mb-1">
                              {notification.message}
                            </p>
                            <small className="text-secondary">
                              {formatDate(notification.created_at)}
                            </small>

                            {!notification.is_read && (
                              <button
                                type="button"
                                className="btn btn-link btn-sm p-0 d-block mt-2"
                                onClick={() =>
                                  handleMarkAsRead(notification.id)
                                }
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div
              className="d-flex align-items-center gap-2 bg-white px-3 py-2"
              style={{
                border: `1px solid ${colors.border}`,
                borderRadius: 13,
              }}
            >
              <FaUserCircle size={27} color={colors.green} />
              <div>
                <strong className="d-block">{user?.username || 'My Farm'}</strong>
                <small className="text-secondary">Farmer Account</small>
              </div>
            </div>
          </div>
        </div>

        {/* WELCOME BANNER */}
        <div
          className="mb-4 p-4 p-lg-5 text-white"
          style={{
            background: 'linear-gradient(115deg, #153D2A, #39834B)',
            borderRadius: 20,
          }}
        >
          <span className="badge rounded-pill px-3 py-2 mb-3 text-success bg-white">
            <FaSeedling className="me-2" />
            GROW WITH MAVUNOLINK
          </span>

          <h2 className="fw-bold mb-2">
            Your farm. Your produce. Your market.
          </h2>

          <p className="mb-4" style={{ color: '#D5E9D9', maxWidth: 600 }}>
            List your fresh produce, upload photographs, manage customer orders
            and reach more buyers.
          </p>

          <button
            type="button"
            className="btn fw-semibold px-4 py-2"
            style={{ color: colors.green, backgroundColor: '#FFFFFF' }}
            onClick={() =>
              document.getElementById('produce-form')?.scrollIntoView({
                behavior: 'smooth',
              })
            }
          >
            <FaPlus className="me-2" />
            Add New Produce
          </button>
        </div>

        {/* STATISTICS */}
        <div className="row g-3 g-lg-4 mb-4">
          <StatCard
            icon={<FaLeaf />}
            label="Products Listed"
            value={loadingProducts ? '...' : myProducts.length}
            note="Your produce listings"
            background="#E7F5E9"
            iconColor="#278047"
          />

          <StatCard
            icon={<FaShoppingCart />}
            label="Total Orders"
            value={loadingOrders ? '...' : orders.length}
            note="Orders received"
            background="#EAF0FF"
            iconColor="#5076C5"
          />

          <StatCard
            icon={<FaClock />}
            label="Pending Orders"
            value={loadingOrders ? '...' : pendingOrders}
            note="Awaiting your action"
            background="#FFF4DF"
            iconColor="#D19A32"
          />

          <StatCard
            icon={<FaCheckCircle />}
            label="Completed Orders"
            value={loadingOrders ? '...' : completedOrders}
            note="Successfully completed"
            background="#E6F5F0"
            iconColor="#248568"
          />
        </div>

        {/* FARMER M-PESA SETTINGS */}
        <div className="dashboard-panel mb-4" style={cardStyle}>
          <SectionHeader
            icon={<FaMobileAlt />}
            title="M-Pesa Receiving Details"
            description="Set the personal M-Pesa number buyers should use to pay you."
            badge="PAYMENT SETTINGS"
          />

          <div className="dashboard-panel-body p-4">
            <div
              className="p-3 p-md-4 mb-4"
              style={{
                backgroundColor: '#F0F8F1',
                border: '1px solid #DDEDE0',
                borderRadius: 13,
              }}
            >
              <div className="d-flex align-items-start gap-3">
                <FaMobileAlt
                  size={24}
                  className="mt-1"
                  style={{ color: colors.green }}
                />
                <div>
                  <strong style={{ color: colors.dark }}>
                    Receive payments directly from buyers
                  </strong>
                  <p className="small text-secondary mb-0 mt-1">
                    Enter the M-Pesa number registered to your account.
                    Buyers will see this number when placing orders for your produce.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveMpesa}>
              <div className="row g-3 align-items-end">
                <div className="col-lg-8">
                  <label className="form-label fw-semibold">
                    Your M-Pesa Phone Number
                  </label>

                  <input
                    type="tel"
                    className="form-control"
                    style={inputStyle}
                    placeholder="e.g. 0712345678 or 254712345678"
                    value={mpesaNumber}
                    onChange={(event) => {
                      setMpesaNumber(event.target.value)
                      setMpesaMessage('')
                      setMpesaError('')
                    }}
                    disabled={loadingProfile || savingMpesa}
                    required
                  />

                  <small className="text-secondary d-block mt-2">
                    Use a valid Kenyan Safaricom number, including your
                    07 or 01 number.
                  </small>
                </div>

                <div className="col-lg-4">
                  <button
                    type="submit"
                    className="btn text-white fw-semibold w-100 py-3"
                    style={{
                      backgroundColor: colors.green,
                      borderRadius: 10,
                    }}
                    disabled={loadingProfile || savingMpesa}
                  >
                    {savingMpesa ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FaSave className="me-2" />
                        Save M-Pesa Number
                      </>
                    )}
                  </button>
                </div>
              </div>

              {loadingProfile && (
                <p className="small text-secondary mt-3 mb-0">
                  Loading your saved payment details...
                </p>
              )}

              {mpesaMessage && (
                <div className="alert alert-success mt-3 mb-0">
                  <FaCheckCircle className="me-2" />
                  {mpesaMessage}
                </div>
              )}

              {mpesaError && (
                <div className="alert alert-danger mt-3 mb-0">
                  {mpesaError}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* PRODUCE FORM */}
        <div
          id="produce-form"
          className="dashboard-panel mb-4"
          style={cardStyle}
        >
          <SectionHeader
            icon={editingProduct ? <FaEdit /> : <FaPlus />}
            title={editingProduct ? 'Edit Produce Listing' : 'Add New Produce'}
            description="Enter your produce details and upload a photograph."
            badge="PRODUCE MANAGEMENT"
          />

          <div className="dashboard-panel-body p-4">
            <form onSubmit={handleSubmit} encType="multipart/form-data">
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Produce Name *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    placeholder="e.g. Fresh Tomatoes"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Category *
                  </label>
                  <select
                    className="form-select"
                    style={inputStyle}
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    required
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Cereals">Cereals</option>
                    <option value="Tubers">Tubers</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Price (KSh) *
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Enter price"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Available Quantity (kg) *
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Enter quantity"
                    min="1"
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">
                    <FaMapMarkerAlt className="me-2 text-success" />
                    Farm Location *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    placeholder="e.g. Kerugoya, Kirinyaga"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label fw-bold mb-2">
                    <FaImage className="me-2 text-success" />
                    Upload Produce Photograph *
                  </label>

                  <div className="image-upload-zone">
                    <div className="text-center mb-3">
                      <div
                        className="d-inline-flex justify-content-center align-items-center rounded-circle mb-2"
                        style={{
                          width: 62,
                          height: 62,
                          backgroundColor: '#E5F3E8',
                          color: colors.green,
                        }}
                      >
                        <FaCamera size={25} />
                      </div>

                      <h6 className="fw-bold mb-1">
                        Choose a photograph of your produce
                      </h6>

                      <p className="small text-secondary mb-3">
                        JPG, JPEG, PNG or WebP. Maximum size: 5 MB.
                      </p>
                    </div>

                    <input
                      ref={imageInputRef}
                      id="produce-image"
                      type="file"
                      className="form-control"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      required={!editingProduct}
                    />

                    {imageFile && (
                      <div className="small text-success fw-semibold mt-2">
                        <FaCheckCircle className="me-2" />
                        Selected: {imageFile.name}
                      </div>
                    )}

                    {imagePreview && (
                      <div className="mt-4">
                        <p className="small fw-bold mb-2">
                          Photograph Preview
                        </p>

                        <img
                          src={imagePreview}
                          alt="Selected produce"
                          className="image-preview"
                        />

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger d-block mt-2"
                          onClick={() => {
                            setImageFile(null)
                            setImagePreview('')

                            if (imageInputRef.current) {
                              imageInputRef.current.value = ''
                            }
                          }}
                        >
                          <FaTimes className="me-1" />
                          Remove selected image
                        </button>
                      </div>
                    )}
                  </div>

                  <small className="text-secondary d-block mt-2">
                    A clear photograph helps buyers identify your produce.
                    Select an image from your computer before submitting.
                  </small>
                </div>

                <div className="col-12 dashboard-form-actions d-flex flex-wrap gap-2 pt-2">
                  <button
                    type="submit"
                    className="btn text-white fw-semibold px-4 py-3"
                    style={{
                      backgroundColor: colors.green,
                      borderRadius: 10,
                      minWidth: 190,
                    }}
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Saving Produce...
                      </>
                    ) : (
                      <>
                        <FaUpload className="me-2" />
                        {editingProduct
                          ? 'Update Produce'
                          : 'Upload Produce'}
                      </>
                    )}
                  </button>

                  {editingProduct && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4 py-3"
                      style={{ borderRadius: 10 }}
                      onClick={resetForm}
                    >
                      Cancel Editing
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* FARMER ANALYTICS */}
        <div className="mb-4">
          <FarmerAnalytics
            orders={orders}
            loading={loadingOrders}
          />
        </div>

        {/* LOW STOCK ALERTS */}
        <div className="mb-4">
          <LowStockAlerts
            products={myProducts}
            threshold={10}
          />
        </div>

        {/* INCOMING ORDERS */}
        <div className="dashboard-panel mb-4" style={cardStyle}>
          <SectionHeader
            icon={<FaShoppingCart />}
            title="Incoming Orders"
            description="Review and manage orders placed by your buyers."
            badge={`${pendingOrders} Pending`}
          />

          {loadingOrders ? (
            <div className="text-center p-5 text-secondary">
              <div className="spinner-border spinner-border-sm text-success me-2" />
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center p-5">
              <FaShoppingCart size={35} className="text-secondary mb-3" />
              <h6 className="fw-bold">No orders yet</h6>
              <p className="small text-secondary mb-0">
                New orders from buyers will appear here.
              </p>
            </div>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="table align-middle dashboard-table">
                <thead className="table-light">
                  <tr>
                    <th>Buyer</th>
                    <th>Produce</th>
                    <th>Quantity</th>
                    <th>Total Price</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.buyer_name}</strong>
                        <small className="d-block text-secondary">
                          {order.buyer_phone}
                        </small>
                      </td>

                      <td>{order.produce_name}</td>
                      <td>{order.quantity} kg</td>

                      <td
                        className="fw-bold"
                        style={{ color: colors.green, whiteSpace: 'nowrap' }}
                      >
                        KSh {Number(order.total_price).toLocaleString()}
                      </td>

                      <td>{order.buyer_location}</td>

                      <td>
                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={getStatusStyle(order.status)}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>
                        {order.status === 'Pending' && (
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              onClick={() =>
                                handleStatusUpdate(order.id, 'Accepted')
                              }
                            >
                              Accept
                            </button>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() =>
                                handleStatusUpdate(order.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </div>
                        )}

                        {order.status === 'Accepted' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() =>
                              handleStatusUpdate(order.id, 'Completed')
                            }
                          >
                            Complete
                          </button>
                        )}

                        {['Rejected', 'Completed'].includes(order.status) && (
                          <span className="small text-secondary">
                            No actions
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* MY PRODUCE */}
        <div className="dashboard-panel" style={cardStyle}>
          <SectionHeader
            icon={<FaBox />}
            title="My Produce"
            description="Manage your existing marketplace listings."
            badge={`${myProducts.length} Listings`}
          />

          {loadingProducts ? (
            <div className="text-center p-5 text-secondary">
              Loading produce...
            </div>
          ) : myProducts.length === 0 ? (
            <div className="text-center p-5">
              <FaSeedling size={38} className="text-success mb-3" />
              <h6 className="fw-bold">No produce listed yet</h6>
              <p className="text-secondary small">
                Add your first product using the form above.
              </p>
            </div>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="table align-middle dashboard-table">
                <thead className="table-light">
                  <tr>
                    <th>Produce</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {myProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              style={{
                                width: 55,
                                height: 55,
                                objectFit: 'cover',
                                borderRadius: 9,
                              }}
                            />
                          ) : (
                            <div
                              className="d-flex justify-content-center align-items-center rounded-3"
                              style={{
                                width: 55,
                                height: 55,
                                backgroundColor: colors.lightGreen,
                                color: colors.green,
                              }}
                            >
                              <FaLeaf size={20} />
                            </div>
                          )}

                          <div>
                            <strong>{product.name}</strong>
                            <small className="d-block text-secondary">
                              Produce #{product.id}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td className="fw-bold text-success">
                        KSh {Number(product.price).toLocaleString()}
                      </td>

                      <td>{product.quantity} kg</td>
                      <td>{product.location}</td>

                      <td>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            onClick={() => handleEditProduct(product)}
                          >
                            <FaEdit className="me-1" />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteProduct(product.id)}
                            disabled={deletingProduct === product.id}
                          >
                            <FaTrash className="me-1" />
                            {deletingProduct === product.id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="d-flex justify-content-between flex-wrap gap-2 mt-4">
          <small className="text-secondary">
            <FaLeaf className="me-2 text-success" />
            MavunoLink Farmer Dashboard
          </small>

          <small className="text-secondary">
            Growing together, connecting markets.
          </small>
        </div>
      </div>
    </div>
  )
}

export default FarmerDashboard
