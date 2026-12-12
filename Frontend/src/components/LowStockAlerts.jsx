
import {
  FaExclamationTriangle,
  FaBoxOpen,
  FaCheckCircle,
  FaMapMarkerAlt,
} from 'react-icons/fa'

function LowStockAlerts({ products = [], threshold = 10 }) {
  const lowStockProducts = products.filter(
    (product) => Number(product.quantity) <= threshold
  )

  return (
    <div className="card border-0 shadow-sm rounded-4 mb-4">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-1">
              <FaExclamationTriangle className="text-warning me-2" />
              Low Stock Alerts
            </h5>
            <p className="text-muted small mb-0">
              Produce that may need restocking.
            </p>
          </div>

          <span
            className={`badge rounded-pill px-3 py-2 ${
              lowStockProducts.length > 0
                ? 'bg-warning text-dark'
                : 'bg-success'
            }`}
          >
            {lowStockProducts.length} Alert
            {lowStockProducts.length !== 1 ? 's' : ''}
          </span>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="text-center py-4">
            <FaCheckCircle className="text-success fs-2 mb-2" />
            <h6 className="fw-bold">All stock levels look good!</h6>
            <p className="text-muted small mb-0">
              No produce currently needs restocking.
            </p>
          </div>
        ) : (
          <div className="row g-3">
            {lowStockProducts.map((product) => {
              const quantity = Number(product.quantity)
              const outOfStock = quantity <= 0

              return (
                <div className="col-12 col-md-6" key={product.id}>
                  <div className="border rounded-3 p-3 h-100">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="d-flex align-items-center gap-2">
                        <FaBoxOpen className="text-success fs-4" />
                        <div>
                          <h6 className="fw-bold mb-1">
                            {product.name}
                          </h6>
                          <small className="text-muted">
                            {product.category}
                          </small>
                        </div>
                      </div>

                      <span
                        className={`badge ${
                          outOfStock
                            ? 'bg-danger'
                            : 'bg-warning text-dark'
                        }`}
                      >
                        {outOfStock ? 'Out of Stock' : 'Low Stock'}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Available quantity
                        </small>
                        <strong
                          className={
                            outOfStock ? 'text-danger' : 'text-warning'
                          }
                        >
                          {quantity} kg
                        </strong>
                      </div>

                      <div className="progress mt-2" style={{ height: '7px' }}>
                        <div
                          className={`progress-bar ${
                            outOfStock ? 'bg-danger' : 'bg-warning'
                          }`}
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min((quantity / threshold) * 100, 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    {product.location && (
                      <small className="text-muted d-block mt-3">
                        <FaMapMarkerAlt className="me-1" />
                        {product.location}
                      </small>
                    )}

                    <p className="small text-muted mt-2 mb-0">
                      Consider updating your available quantity.
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default LowStockAlerts
