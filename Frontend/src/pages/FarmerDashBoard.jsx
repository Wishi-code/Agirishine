
import { useState, useEffect } from 'react'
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
  FaTractor,
  FaImage,
  FaArrowRight,
  FaChartLine,
  FaUserCircle,
} from 'react-icons/fa'

import {
  getOrders,
  updateOrderStatus,
  getProduce,
  createProduce,
  deleteProduce,
  updateProduce,
} from '../services/api'

function FarmerDashboard() {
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

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProduce()
        setProducts(Array.isArray(data) ? data : data.results || [])
      } catch (error) {
        console.error('Error fetching produce:', error)
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getOrders()
        setOrders(Array.isArray(data) ? data : data.results || [])
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        setLoadingOrders(false)
      }
    }

    fetchOrders()
  }, [])

  const myProducts = products.filter(
    (product) => product.farmer_username === user?.username
  )

  const resetForm = () => {
    setName('')
    setCategory('Vegetables')
    setPrice('')
    setQuantity('')
    setLocation('')
    setImageFile(null)
    setImagePreview('')
    setEditingProduct(null)
  }

  const handleImageChange = (event) => {
    const file = event.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.')
      event.target.value = ''
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const produceData = new FormData()

    produceData.append(
      'farmer_name',
      editingProduct?.farmer_name || user?.username || ''
    )
    produceData.append('name', name)
    produceData.append('category', category)
    produceData.append(
      'description',
      editingProduct?.description ||
        `Fresh ${name.toLowerCase()} available from our farm.`
    )
    produceData.append('price', Number(price))
    produceData.append('quantity', Number(quantity))
    produceData.append('location', location)

    if (imageFile) {
      produceData.append('image', imageFile)
    }

    try {
      setSaving(true)

      if (editingProduct) {
        const updatedProduct = await updateProduce(
          editingProduct.id,
          produceData
        )

        setProducts((currentProducts) =>
          currentProducts.map((product) =>
            product.id === editingProduct.id
              ? updatedProduct
              : product
          )
        )

        alert('Produce updated successfully!')
      } else {
        const savedProduct = await createProduce(produceData)

        setProducts((currentProducts) => [
          savedProduct,
          ...currentProducts,
        ])

        alert('Produce added successfully!')
      }

      resetForm()
    } catch (error) {
      alert(error.message || 'Something went wrong. Please try again.')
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

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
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

      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== id)
      )

      alert('Produce deleted successfully!')
    } catch (error) {
      alert(
        error.message ||
          'Could not delete this produce. It may already have orders.'
      )
    } finally {
      setDeletingProduct(null)
    }
  }

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus)

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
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

  const pendingOrders = orders.filter(
    (order) => order.status === 'Pending'
  ).length

  const completedOrders = orders.filter(
    (order) => order.status === 'Completed'
  ).length

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Accepted':
        return {
          backgroundColor: '#E5F5E9',
          color: '#23743C',
        }
      case 'Completed':
        return {
          backgroundColor: '#E8F0FF',
          color: '#3865B5',
        }
      case 'Rejected':
        return {
          backgroundColor: '#FCEAEA',
          color: '#C43D3D',
        }
      default:
        return {
          backgroundColor: '#FFF3D9',
          color: '#A47717',
        }
    }
  }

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
    borderRadius: '20px',
    boxShadow: '0 5px 24px rgba(24, 58, 37, 0.045)',
  }

  const inputStyle = {
    borderRadius: '11px',
    padding: '12px 14px',
    border: '1px solid #DFE8E0',
    backgroundColor: '#FAFCFA',
    boxShadow: 'none',
  }

  const tableHeadingStyle = {
    backgroundColor: '#F7FAF7',
    color: '#718078',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.4px',
    textTransform: 'uppercase',
    padding: '16px',
    whiteSpace: 'nowrap',
  }

  const StatCard = ({ icon, label, value, note, background, iconColor }) => (
    <div className="col-6 col-xl-3">
      <div
        className="h-100 p-3 p-lg-4"
        style={{
          ...cardStyle,
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-4"
            style={{
              width: 48,
              height: 48,
              backgroundColor: background,
              color: iconColor,
              fontSize: '21px',
            }}
          >
            {icon}
          </div>
          <FaChartLine style={{ color: '#B9C9BD' }} />
        </div>

        <h2
          className="fw-bold mb-1"
          style={{
            color: colors.dark,
            fontSize: 'clamp(25px, 3vw, 32px)',
          }}
        >
          {value}
        </h2>

        <div className="fw-semibold mb-1" style={{ color: '#425B4B' }}>
          {label}
        </div>

        <small style={{ color: colors.muted }}>{note}</small>
      </div>
    </div>
  )

  const SectionHeader = ({ icon, title, description, badge }) => (
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 p-4 border-bottom"
      style={{ borderColor: colors.border }}
    >
      <div className="d-flex align-items-center gap-3">
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{
            width: 44,
            height: 44,
            backgroundColor: colors.lightGreen,
            color: colors.green,
            fontSize: '18px',
          }}
        >
          {icon}
        </div>

        <div>
          <h5
            className="fw-bold mb-1"
            style={{ color: colors.dark }}
          >
            {title}
          </h5>
          <p className="small mb-0 text-secondary">
            {description}
          </p>
        </div>
      </div>

      {badge && (
        <span
          className="badge rounded-pill px-3 py-2"
          style={{
            backgroundColor: '#EDF5EF',
            color: colors.green,
            fontSize: '12px',
          }}
        >
          {badge}
        </span>
      )}
    </div>
  )

  return (
    <div
      style={{
        backgroundColor: colors.background,
        minHeight: '100vh',
        padding: '30px 0 45px',
      }}
    >
      <div className="container-fluid px-3 px-lg-5">

        {/* Dashboard Header */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <div
              className="small fw-bold mb-2"
              style={{
                color: colors.green,
                letterSpacing: '1.5px',
                fontSize: '11px',
              }}
            >
              MAVUNOLINK / FARM MANAGEMENT
            </div>

            <h2
              className="fw-bold mb-1"
              style={{
                color: colors.dark,
                fontSize: 'clamp(25px, 3vw, 32px)',
              }}
            >
              Farmer Dashboard
            </h2>

            <p className="mb-0 text-secondary">
              Welcome back, {user?.username || 'Farmer'}! Here's your farm overview.
            </p>
          </div>

          <div
            className="d-flex align-items-center gap-3 px-3 py-2 bg-white"
            style={{
              border: `1px solid ${colors.border}`,
              borderRadius: '15px',
            }}
          >
            <div
              className="d-flex align-items-center justify-content-center rounded-circle"
              style={{
                width: 44,
                height: 44,
                backgroundColor: colors.lightGreen,
                color: colors.green,
              }}
            >
              <FaUserCircle size={25} />
            </div>

            <div>
              <div className="fw-bold" style={{ color: colors.dark }}>
                {user?.username || 'My Farm'}
              </div>
              <small className="text-secondary">Farmer Account</small>
            </div>
          </div>
        </div>

        {/* Welcome Banner */}
        <div
          className="position-relative overflow-hidden mb-4"
          style={{
            background: 'linear-gradient(115deg, #153D2A 0%, #22643B 58%, #39834B 100%)',
            borderRadius: '22px',
            padding: '35px 30px',
            color: '#FFFFFF',
          }}
        >
          <div className="row align-items-center position-relative">
            <div className="col-lg-8">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.13)',
                  color: '#DDF4D8',
                  letterSpacing: '1px',
                  fontSize: '10px',
                }}
              >
                <FaSeedling className="me-2" />
                GROW WITH MAVUNOLINK
              </span>

              <h2
                className="fw-bold mb-3"
                style={{
                  fontSize: 'clamp(25px, 4vw, 36px)',
                  lineHeight: 1.25,
                }}
              >
                Your farm. Your produce.
                <br />
                Your market.
              </h2>

              <p
                className="mb-4"
                style={{
                  color: '#D5E9D9',
                  maxWidth: '550px',
                  lineHeight: 1.8,
                }}
              >
                Take control of your farm business. Showcase your produce,
                manage customer orders and grow your market reach.
              </p>

              <button
                type="button"
                className="btn fw-semibold px-4 py-2"
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#22643B',
                  borderRadius: '10px',
                }}
                onClick={() =>
                  document.getElementById('produce-form')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              >
                <FaPlus className="me-2" />
                Add New Produce
                <FaArrowRight className="ms-2" size={12} />
              </button>
            </div>

            <div className="col-lg-4 d-none d-lg-flex justify-content-end">
              <div
                className="d-flex align-items-center justify-content-center rounded-circle"
                style={{
                  width: 175,
                  height: 175,
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#D8F1C9',
                }}
              >
                <FaTractor size={85} />
              </div>
            </div>
          </div>

          <div
            className="position-absolute rounded-circle"
            style={{
              width: 220,
              height: 220,
              right: '-70px',
              top: '-120px',
              border: '1px solid rgba(255,255,255,0.08)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Statistics */}
        <div className="row g-3 g-lg-4 mb-4">
          <StatCard
            icon={<FaLeaf />}
            label="Products Listed"
            value={loadingProducts ? '...' : myProducts.length}
            note="Your active produce listings"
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
            note="Orders awaiting your action"
            background="#FFF4DF"
            iconColor="#D19A32"
          />

          <StatCard
            icon={<FaCheckCircle />}
            label="Completed Orders"
            value={loadingOrders ? '...' : completedOrders}
            note="Successfully completed orders"
            background="#E6F5F0"
            iconColor="#248568"
          />
        </div>

        {/* Add / Edit Produce */}
        <div
          id="produce-form"
          className="mb-4 overflow-hidden"
          style={cardStyle}
        >
          <SectionHeader
            icon={editingProduct ? <FaEdit /> : <FaPlus />}
            title={editingProduct ? 'Edit Produce' : 'Add New Produce'}
            description={
              editingProduct
                ? 'Update the details of your produce listing.'
                : 'Showcase your fresh farm produce to potential buyers.'
            }
            badge="PRODUCE MANAGEMENT"
          />

          <div className="p-4 p-lg-4">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">

                <div className="col-md-6">
                  <label className="form-label fw-semibold small" style={{ color: colors.dark }}>
                    Produce Name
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
                  <label className="form-label fw-semibold small" style={{ color: colors.dark }}>
                    Category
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
                  <label className="form-label fw-semibold small" style={{ color: colors.dark }}>
                    Price (KSh)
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
                  <label className="form-label fw-semibold small" style={{ color: colors.dark }}>
                    Available Quantity (kg)
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Enter available quantity"
                    min="1"
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    required
                  />
                </div>

                {/* Image Upload */}
                <div className="col-12">
                  <label className="form-label fw-semibold small" style={{ color: colors.dark }}>
                    <FaImage className="me-2" style={{ color: colors.green }} />
                    Produce Image
                  </label>

                  <div
                    className="p-3 p-lg-4"
                    style={{
                      border: '1px dashed #B8CCBC',
                      backgroundColor: '#FAFCFA',
                      borderRadius: '14px',
                    }}
                  >
                    <input
                      type="file"
                      className="form-control"
                      style={inputStyle}
                      accept="image/*"
                      onChange={handleImageChange}
                    />

                    <small className="text-secondary d-block mt-2">
                      Select a clear image of your produce from your computer.
                    </small>

                    {imagePreview && (
                      <div className="mt-3">
                        <p className="small fw-semibold mb-2" style={{ color: colors.dark }}>
                          Image Preview
                        </p>

                        <img
                          src={imagePreview}
                          alt="Produce preview"
                          className="rounded-3"
                          style={{
                            width: '190px',
                            height: '140px',
                            objectFit: 'cover',
                            border: '1px solid #DFE8E0',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold small" style={{ color: colors.dark }}>
                    Farm Location
                  </label>

                  <div className="input-group">
                    <span
                      className="input-group-text bg-white"
                      style={{
                        borderColor: '#DFE8E0',
                        borderRadius: '11px 0 0 11px',
                      }}
                    >
                      <FaMapMarkerAlt style={{ color: colors.green }} />
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      style={{
                        ...inputStyle,
                        borderRadius: '0 11px 11px 0',
                      }}
                      placeholder="e.g. Kerugoya, Kirinyaga"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="col-12 d-flex gap-2 flex-wrap pt-2">
                  <button
                    type="submit"
                    className="btn text-white fw-semibold px-4 py-2"
                    style={{
                      backgroundColor: colors.green,
                      borderRadius: '10px',
                      minWidth: '155px',
                    }}
                    disabled={saving}
                  >
                    {saving
                      ? 'Saving...'
                      : editingProduct
                        ? (
                          <>
                            <FaCheckCircle className="me-2" />
                            Update Produce
                          </>
                        )
                        : (
                          <>
                            <FaPlus className="me-2" />
                            Add Produce
                          </>
                        )}
                  </button>

                  {editingProduct && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4 py-2"
                      style={{ borderRadius: '10px' }}
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Incoming Orders */}
        <div className="mb-4 overflow-hidden" style={cardStyle}>
          <SectionHeader
            icon={<FaShoppingCart />}
            title="Incoming Orders"
            description="Review and manage orders placed by your buyers."
            badge={`${pendingOrders} Pending`}
          />

          {loadingOrders ? (
            <div className="text-center py-5 text-secondary">
              <div className="spinner-border spinner-border-sm text-success me-2" />
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-5">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: 70,
                  height: 70,
                  backgroundColor: colors.lightGreen,
                  color: colors.green,
                }}
              >
                <FaShoppingCart size={27} />
              </div>
              <h6 className="fw-bold" style={{ color: colors.dark }}>
                No orders yet
              </h6>
              <p className="text-secondary small mb-0">
                New orders from buyers will appear here.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    {[
                      'Buyer',
                      'Produce',
                      'Quantity',
                      'Total Price',
                      'Location',
                      'Status',
                      'Actions',
                    ].map((heading) => (
                      <th key={heading} style={tableHeadingStyle}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-3 py-3">
                        <div className="fw-semibold" style={{ color: colors.dark }}>
                          {order.buyer_name}
                        </div>
                        <small className="text-secondary">
                          {order.buyer_phone}
                        </small>
                      </td>

                      <td className="fw-semibold" style={{ color: colors.dark }}>
                        {order.produce_name}
                      </td>

                      <td className="text-secondary">
                        {order.quantity} kg
                      </td>

                      <td className="fw-bold" style={{ color: colors.green, whiteSpace: 'nowrap' }}>
                        KSh {Number(order.total_price).toLocaleString()}
                      </td>

                      <td>
                        <span className="text-secondary small">
                          <FaMapMarkerAlt className="me-1" style={{ color: colors.green }} />
                          {order.buyer_location}
                        </span>
                      </td>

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
                              className="btn btn-sm text-white"
                              style={{
                                backgroundColor: colors.green,
                                borderRadius: '8px',
                              }}
                              onClick={() =>
                                handleStatusUpdate(order.id, 'Accepted')
                              }
                            >
                              Accept
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              style={{ borderRadius: '8px' }}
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
                            className="btn btn-sm btn-primary"
                            style={{ borderRadius: '8px' }}
                            onClick={() =>
                              handleStatusUpdate(order.id, 'Completed')
                            }
                          >
                            Complete
                          </button>
                        )}

                        {(order.status === 'Rejected' ||
                          order.status === 'Completed') && (
                          <span className="text-secondary small">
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

        {/* My Produce */}
        <div className="overflow-hidden" style={cardStyle}>
          <SectionHeader
            icon={<FaBox />}
            title="My Produce"
            description="Manage the produce you currently have listed on MavunoLink."
            badge={`${myProducts.length} Listings`}
          />

          {loadingProducts ? (
            <div className="text-center py-5 text-secondary">
              <div className="spinner-border spinner-border-sm text-success me-2" />
              Loading produce...
            </div>
          ) : myProducts.length === 0 ? (
            <div className="text-center py-5">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: 75,
                  height: 75,
                  backgroundColor: colors.lightGreen,
                  color: colors.green,
                }}
              >
                <FaSeedling size={32} />
              </div>

              <h6 className="fw-bold" style={{ color: colors.dark }}>
                No produce listed yet
              </h6>

              <p className="text-secondary small mb-3">
                Start showcasing your farm produce to potential buyers.
              </p>

              <button
                type="button"
                className="btn btn-success btn-sm px-3"
                onClick={() =>
                  document.getElementById('produce-form')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              >
                <FaPlus className="me-2" />
                Add Your First Produce
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    {[
                      'Produce',
                      'Category',
                      'Price',
                      'Quantity',
                      'Location',
                      'Actions',
                    ].map((heading) => (
                      <th key={heading} style={tableHeadingStyle}>
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {myProducts.map((product) => (
                    <tr key={product.id}>
                      <td className="px-3 py-3">
                        <div className="d-flex align-items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="rounded-3"
                              style={{
                                width: 52,
                                height: 52,
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <div
                              className="rounded-3 d-flex align-items-center justify-content-center"
                              style={{
                                width: 52,
                                height: 52,
                                backgroundColor: colors.lightGreen,
                                color: colors.green,
                              }}
                            >
                              <FaLeaf size={20} />
                            </div>
                          )}

                          <div>
                            <div className="fw-bold" style={{ color: colors.dark }}>
                              {product.name}
                            </div>
                            <small className="text-secondary">
                              Produce #{product.id}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={{
                            backgroundColor: '#F0F4F0',
                            color: '#55715C',
                            fontWeight: 600,
                          }}
                        >
                          {product.category}
                        </span>
                      </td>

                      <td className="fw-bold" style={{ color: colors.green, whiteSpace: 'nowrap' }}>
                        KSh {Number(product.price).toLocaleString()}
                      </td>

                      <td>
                        <span className="fw-semibold" style={{ color: colors.dark }}>
                          {product.quantity} kg
                        </span>
                      </td>

                      <td>
                        <span className="text-secondary small">
                          <FaMapMarkerAlt className="me-1" style={{ color: colors.green }} />
                          {product.location}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex flex-row gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            style={{ borderRadius: '8px' }}
                            onClick={() => handleEditProduct(product)}
                          >
                            <FaEdit className="me-1" />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            style={{ borderRadius: '8px' }}
                            onClick={() =>
                              handleDeleteProduct(product.id)
                            }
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

        {/* Footer */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4 px-1">
          <small className="text-secondary">
            <FaLeaf className="me-2" style={{ color: colors.green }} />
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
