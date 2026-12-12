
import {
  FaChartLine,
  FaMoneyBillWave,
  FaCheckCircle,
  FaClock,
  FaTrophy,
} from 'react-icons/fa'

function FarmerAnalytics({ orders = [], loading = false }) {
  const completedOrders = orders.filter(
    (order) => order.status === 'Completed'
  )

  const pendingOrders = orders.filter(
    (order) => order.status === 'Pending'
  )

  const totalRevenue = completedOrders.reduce(
    (total, order) => total + Number(order.total_price || 0),
    0
  )

  const completedQuantity = completedOrders.reduce(
    (total, order) => total + Number(order.quantity || 0),
    0
  )

  const salesByProduce = completedOrders.reduce((sales, order) => {
    const name = order.produce_name || 'Unknown produce'

    sales[name] = (sales[name] || 0) + Number(order.quantity || 0)

    return sales
  }, {})

  const topProduce = Object.entries(salesByProduce)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const bestSeller = topProduce.length > 0 ? topProduce[0] : null

  const maximumQuantity = Math.max(
    ...topProduce.map((item) => item[1]),
    1
  )

  const formatCurrency = (amount) =>
    `KSh ${amount.toLocaleString('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const analyticsCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      description: 'From completed orders',
      icon: <FaMoneyBillWave />,
      color: '#267344',
      background: '#EAF5EC',
    },
    {
      title: 'Completed Sales',
      value: completedOrders.length,
      description: 'Successfully completed orders',
      icon: <FaCheckCircle />,
      color: '#248568',
      background: '#E6F5F0',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders.length,
      description: 'Awaiting your action',
      icon: <FaClock />,
      color: '#D19A32',
      background: '#FFF4DF',
    },
    {
      title: 'Quantity Sold',
      value: `${completedQuantity.toLocaleString()} kg`,
      description: 'Across completed orders',
      icon: <FaChartLine />,
      color: '#5076C5',
      background: '#EAF0FF',
    },
  ]

  return (
    <div className="mb-4">
      <div className="mb-3">
        <div className="small fw-bold mb-1" style={{ color: '#267344' }}>
          BUSINESS PERFORMANCE
        </div>

        <h4 className="fw-bold mb-1" style={{ color: '#173D2B' }}>
          Sales Analytics
        </h4>

        <p className="text-secondary small mb-0">
          Track your farm's sales and completed orders.
        </p>
      </div>

      <div className="row g-3 mb-4">
        {analyticsCards.map((card) => (
          <div className="col-12 col-sm-6 col-xl-3" key={card.title}>
            <div
              className="h-100 p-3 p-lg-4"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E8EEE9',
                borderRadius: '18px',
                boxShadow: '0 5px 24px rgba(24, 58, 37, 0.045)',
              }}
            >
              <div
                className="d-flex align-items-center justify-content-center rounded-3 mb-3"
                style={{
                  width: 44,
                  height: 44,
                  backgroundColor: card.background,
                  color: card.color,
                  fontSize: 19,
                }}
              >
                {card.icon}
              </div>

              <div
                className="fw-bold mb-1"
                style={{
                  color: '#173D2B',
                  fontSize: 'clamp(19px, 2vw, 25px)',
                  overflowWrap: 'anywhere',
                }}
              >
                {loading ? '...' : card.value}
              </div>

              <div className="fw-semibold mb-1" style={{ color: '#425B4B' }}>
                {card.title}
              </div>

              <small className="text-secondary">
                {card.description}
              </small>
            </div>
          </div>
        ))}
      </div>

      <div
        className="p-3 p-lg-4"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E8EEE9',
          borderRadius: '18px',
          boxShadow: '0 5px 24px rgba(24, 58, 37, 0.045)',
        }}
      >
        <div className="d-flex align-items-center gap-2 mb-4">
          <FaTrophy style={{ color: '#D19A32' }} />

          <div>
            <h6 className="fw-bold mb-1" style={{ color: '#173D2B' }}>
              Best-Selling Produce
            </h6>

            <small className="text-secondary">
              Ranked by quantity in completed orders
            </small>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-4 text-secondary">
            Loading sales analytics...
          </div>
        ) : topProduce.length === 0 ? (
          <div className="text-center py-4">
            <FaChartLine size={28} style={{ color: '#B8C9BC' }} />

            <p className="fw-semibold mt-3 mb-1" style={{ color: '#173D2B' }}>
              No completed sales yet
            </p>

            <small className="text-secondary">
              Your produce sales performance will appear here once orders
              are completed.
            </small>
          </div>
        ) : (
          <>
            {bestSeller && (
              <div
                className="p-3 mb-4 rounded-3 d-flex align-items-center justify-content-between flex-wrap gap-2"
                style={{ backgroundColor: '#F0F7F1' }}
              >
                <div>
                  <small className="text-secondary d-block">
                    Your best-selling produce
                  </small>

                  <strong style={{ color: '#173D2B' }}>
                    {bestSeller[0]}
                  </strong>
                </div>

                <span className="fw-bold" style={{ color: '#267344' }}>
                  {bestSeller[1]} kg sold
                </span>
              </div>
            )}

            <div className="d-flex flex-column gap-3">
              {topProduce.map(([name, quantity], index) => (
                <div key={name}>
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <span
                      className="fw-semibold small"
                      style={{ color: '#425B4B' }}
                    >
                      {index + 1}. {name}
                    </span>

                    <span className="small fw-bold text-nowrap" style={{ color: '#267344' }}>
                      {quantity} kg
                    </span>
                  </div>

                  <div
                    className="progress"
                    style={{
                      height: 10,
                      backgroundColor: '#EDF2ED',
                      borderRadius: 20,
                    }}
                  >
                    <div
                      className="progress-bar"
                      role="progressbar"
                      style={{
                        width: `${(quantity / maximumQuantity) * 100}%`,
                        backgroundColor: '#267344',
                        borderRadius: 20,
                      }}
                      aria-valuenow={quantity}
                      aria-valuemin="0"
                      aria-valuemax={maximumQuantity}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default FarmerAnalytics
