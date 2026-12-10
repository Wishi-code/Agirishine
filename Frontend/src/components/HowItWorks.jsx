
import {
  FaTractor,
  FaStore,
  FaShoppingBasket,
  FaArrowRight,
} from 'react-icons/fa'

function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Farmers List Produce',
      description:
        'Farmers create accounts and advertise their available agricultural produce.',
      icon: <FaTractor />,
    },
    {
      number: '02',
      title: 'Buyers Discover',
      description:
        'Buyers explore available products, compare prices and find suitable produce.',
      icon: <FaStore />,
    },
    {
      number: '03',
      title: 'Place Orders',
      description:
        'Buyers place orders while farmers manage and respond to incoming requests.',
      icon: <FaShoppingBasket />,
    },
  ]

  return (
    <section
      className="py-5"
      id="how-it-works"
      style={{ backgroundColor: '#f8f8f2' }}
    >
      <div className="container py-lg-5">

        {/* Section heading */}
        <div className="text-center mb-5">
          <span
            className="text-uppercase fw-semibold"
            style={{
              color: '#73964b',
              letterSpacing: '3px',
              fontSize: '12px',
            }}
          >
            Your journey with us
          </span>

          <h2
            className="fw-bold mt-3 mb-3"
            style={{
              color: '#173c27',
              fontSize: 'clamp(2rem, 4vw, 2.8rem)',
            }}
          >
            How MavunoLink Works
          </h2>

          <p
            className="text-secondary mx-auto mb-0"
            style={{ maxWidth: '550px', lineHeight: 1.8 }}
          >
            Bringing farmers and buyers together through a simple,
            convenient and reliable marketplace.
          </p>
        </div>

        {/* Steps */}
        <div className="row g-4">
          {steps.map((step, index) => (
            <div className="col-md-4" key={step.number}>
              <div
                className="h-100 text-center p-4 p-lg-5 rounded-4 position-relative"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #edf0e7',
                  boxShadow: '0 8px 30px rgba(28, 60, 35, 0.04)',
                }}
              >
                {/* Number */}
                <div className="d-flex justify-content-center align-items-center mb-4">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: '105px',
                      height: '105px',
                      backgroundColor: '#edf4e6',
                      color: '#28613a',
                      fontSize: '2.5rem',
                    }}
                  >
                    {step.icon}
                  </div>
                </div>

                <span
                  className="badge rounded-pill px-3 py-2 mb-3"
                  style={{
                    backgroundColor: '#e7f0dc',
                    color: '#477638',
                  }}
                >
                  STEP {step.number}
                </span>

                <h4
                  className="fw-bold mb-3"
                  style={{ color: '#173c27' }}
                >
                  {step.title}
                </h4>

                <p
                  className="text-secondary mb-0"
                  style={{ lineHeight: 1.8 }}
                >
                  {step.description}
                </p>

                {index !== steps.length - 1 && (
                  <div
                    className="d-none d-lg-flex position-absolute align-items-center justify-content-center rounded-circle"
                    style={{
                      width: '35px',
                      height: '35px',
                      backgroundColor: '#edf4e6',
                      color: '#477638',
                      right: '-18px',
                      top: '50%',
                      zIndex: 2,
                    }}
                  >
                    <FaArrowRight size={13} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default HowItWorks
