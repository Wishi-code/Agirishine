
import { FaArrowRight, FaLeaf, FaCheckCircle } from 'react-icons/fa'

function Hero() {
  return (
    <section
      className="position-relative overflow-hidden"
      style={{
        backgroundColor: '#f4f5ed',
        minHeight: '650px',
      }}
    >
      <div className="container py-5">
        <div className="row align-items-center g-0">

          {/* Text section */}
          <div className="col-lg-6 position-relative">
            <div
              className="p-4 p-md-5 text-white rounded-4"
              style={{
                background: 'linear-gradient(145deg, #092f19, #15532d)',
                minHeight: '490px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <span
                className="mb-4 d-inline-flex align-items-center gap-2"
                style={{
                  color: '#b6dc83',
                  letterSpacing: '2px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
              >
                <FaLeaf />
                GROWING CONNECTIONS
              </span>

              <h1
                className="fw-bold mb-4"
                style={{
                  fontSize: 'clamp(2.7rem, 5vw, 4.4rem)',
                  lineHeight: 1.1,
                  letterSpacing: '-2px',
                }}
              >
                Bringing the
                <br />
                Farm Closer
                <br />
                <span style={{ color: '#b6dc83' }}>to Your Table.</span>
              </h1>

              <p
                className="mb-4"
                style={{
                  color: '#d4e0d3',
                  lineHeight: 1.9,
                  maxWidth: '440px',
                }}
              >
                Discover fresh agricultural produce directly from farmers.
                MavunoLink makes it easier for farmers to reach buyers and
                for buyers to find quality produce.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <a
                  href="#marketplace"
                  className="btn rounded-pill px-4 py-3 fw-semibold"
                  style={{
                    backgroundColor: '#b6dc83',
                    color: '#143c22',
                    border: 'none',
                  }}
                >
                  Explore Marketplace
                  <FaArrowRight className="ms-2" />
                </a>

                <a
                  href="#"
                  className="btn rounded-pill px-4 py-3 fw-semibold text-white"
                  style={{
                    border: '1px solid rgba(255,255,255,0.65)',
                  }}
                >
                  Join as a Farmer
                </a>
              </div>

              <div className="mt-4 d-flex align-items-center gap-2">
                <FaCheckCircle style={{ color: '#b6dc83' }} />
                <small style={{ color: '#d4e0d3' }}>
                  Proudly connecting Kirinyaga farmers and buyers.
                </small>
              </div>
            </div>
          </div>

          {/* Image section */}
          <div className="col-lg-6 position-relative mt-4 mt-lg-0">
            <div
              className="position-relative"
              style={{
                marginLeft: '-35px',
                zIndex: 1,
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200"
                alt="Beautiful green agricultural farmland"
                className="img-fluid w-100 shadow-lg"
                style={{
                  height: '490px',
                  objectFit: 'cover',
                  borderRadius: '0 35px 35px 0',
                }}
              />

              <div
                className="position-absolute bottom-0 start-0 m-4 p-3 rounded-4 shadow"
                style={{
                  backgroundColor: '#fff',
                  maxWidth: '260px',
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: '45px',
                      height: '45px',
                      backgroundColor: '#eaf2df',
                      color: '#15532d',
                    }}
                  >
                    <FaLeaf size={20} />
                  </div>

                  <div>
                    <h6 className="fw-bold mb-1">Fresh. Local. Direct.</h6>
                    <small className="text-secondary">
                      From farmers to buyers
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Hero
