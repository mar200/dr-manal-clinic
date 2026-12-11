
import Treatments from './Treatments'
import { useEffect, useState } from 'react'
import './App.css'
import doctorPortrait from './assets/doctor-portrait.jpeg'
import doctorAbout from './assets/doctor-about.jpeg'
import clinicPanorama from './assets/clinic-360-placeholder.png'
import clinicLogo from './assets/clinic-logo.png'
import {
  getCategories,
  getTreatments,
  subscribeClinicData,
} from './data/clinicData'

const BASE_PATH = '/dr-manal-clinic'
const clinicPhone = '+961 3 831 415'
const whatsappLink = 'https://wa.me/9613831415'
const GALLERY_STORAGE_KEY = 'drManalClinicGallery'

function Brand() {
  return (
    <a className="brand" href={`${BASE_PATH}/#home`}>
      <img src={clinicLogo} alt="Clinic logo" />
    </a>
  )
}

function BeforeAfterComparison({ item }) {
  const [position, setPosition] = useState(50)

  return (
    <article className="public-result-card">
      <div className="comparison-frame">
        <img
          className="comparison-before"
          src={item.beforeUrl}
          alt={`${item.title} before treatment`}
        />

        <div
          className="comparison-after-layer"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          <img
            src={item.afterUrl}
            alt={`${item.title} after treatment`}
          />
        </div>

        <span className="comparison-label comparison-label-before">
          BEFORE
        </span>
        <span className="comparison-label comparison-label-after">
          AFTER
        </span>

        <div
          className="comparison-divider"
          style={{ left: `${position}%` }}
        >
          <span className="comparison-handle">↔</span>
        </div>

        <input
          className="comparison-range"
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={event => setPosition(Number(event.target.value))}
          aria-label={`Compare before and after: ${item.title}`}
        />
      </div>

      <div className="public-result-info">
        <span>{item.category}</span>
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}
      </div>
    </article>
  )
}

function App() {
  const [publishedResults, setPublishedResults] = useState([])
  const [galleryPage, setGalleryPage] = useState(0)
  const [clinicTreatments, setClinicTreatments] = useState(
    () => getTreatments()
  )
  const [clinicCategories, setClinicCategories] = useState(
    () => getCategories()
  )

  useEffect(() => {
    function loadResults() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(GALLERY_STORAGE_KEY)
        ) || []

        setPublishedResults(
          saved.filter(item =>
            item.status === 'Published' &&
            item.beforeUrl &&
            item.afterUrl
          )
        )
      } catch {
        setPublishedResults([])
      }
    }

    loadResults()
    window.addEventListener('storage', loadResults)
    window.addEventListener('clinic-gallery-updated', loadResults)

    return () => {
      window.removeEventListener('storage', loadResults)
      window.removeEventListener('clinic-gallery-updated', loadResults)
    }
  }, [])

  useEffect(() => {
    function loadTreatments() {
      setClinicTreatments(getTreatments())
      setClinicCategories(getCategories())
    }

    loadTreatments()
    const unsubscribe = subscribeClinicData(loadTreatments)
    return unsubscribe
  }, [])

  const featuredTreatments = clinicTreatments
    .filter(item =>
      item.status === 'Published' && item.featured === true
    )
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))

  const categoryFeatures = clinicCategories
    .map(category => ({
      ...category,
      treatment: featuredTreatments.find(
        item => item.categoryId === category.id
      ),
    }))
    .filter(item => item.treatment)

  const totalGalleryPages = Math.ceil(publishedResults.length / 8)
  const safeGalleryPage = Math.min(
    galleryPage,
    Math.max(0, totalGalleryPages - 1)
  )
  const visibleResults = publishedResults.slice(
    safeGalleryPage * 8,
    safeGalleryPage * 8 + 8
  )

  const currentPath =
    window.location.pathname.replace(/\/+$/, '') || '/'

  // Public customer-facing treatments page
  if (currentPath === `${BASE_PATH}/treatments`) {
    return <Treatments />
  }

  return (
    <>
      {/* APPROVED HERO — PRESERVED */}
      <section
        className="hero"
        id="home"
        style={{ backgroundImage: `url(${doctorPortrait})` }}
      >
        <div className="hero-overlay"></div>

        <header className="site-header">
          <Brand />

          <nav className="main-nav">
            <a href={`${BASE_PATH}/#home`}>Home</a>
            <a href={`${BASE_PATH}/#clinic-welcome`}>The Clinic</a>
            <a href={`${BASE_PATH}/treatments`}>Treatments</a>
            <a href={`${BASE_PATH}/#results`}>Results</a>
            <a href={`${BASE_PATH}/#contact`}>Contact</a>
          </nav>

          <a href="#contact" className="header-cta">
            Book an Appointment <span>↗</span>
          </a>
        </header>

        <div className="hero-content">
          <span className="eyebrow">
            THE ART OF AESTHETIC CARE
          </span>

          <h1>
            Beauty begins
            <br />
            with <em>you.</em>
          </h1>

          <p>
            Discover a more thoughtful approach to beauty.
            Personalized aesthetic care, guided by expertise
            and attention to every detail.
          </p>

          <div className="hero-actions">
            <a href={`${BASE_PATH}/treatments`} className="primary-button">
              Explore Treatments <span>↗</span>
            </a>

            <a href="#clinic-welcome" className="hero-link">
              Discover our clinic <span>→</span>
            </a>
          </div>
        </div>

        <div className="hero-bottom">
          <span>PERSONALIZED CARE</span>
          <span className="hero-star">✧</span>
          <span>TIMELESS CONFIDENCE</span>
          <span className="hero-location">A PLACE TO FEEL YOUR BEST</span>
        </div>
      </section>

      <main>
        <section className="intro-strip">
          <span>BEAUTY IS PERSONAL</span>
          <span>✧</span>
          <span>CARE IS THOUGHTFUL</span>
          <span>✧</span>
          <span>CONFIDENCE IS TIMELESS</span>
        </section>

        {/* CLINIC WELCOME */}
        <section className="clinic-welcome-section" id="clinic-welcome">
          <div className="clinic-welcome-heading">
            <span className="eyebrow">A SPACE FOR YOU</span>
            <h2>
              Welcome to a more
              <br />
              <em>thoughtful experience.</em>
            </h2>
            <p>
              A welcoming space dedicated to personalized aesthetic
              care, attention to detail, and your comfort.
            </p>
          </div>

          <div className="clinic-panorama-frame">
            <img
              src={clinicPanorama}
              alt="Panoramic-style clinic welcome image"
            />
            <div className="clinic-panorama-caption">
              <span>INSIDE THE CLINIC</span>
              <span>BEIRUT, LEBANON</span>
            </div>
          </div>
          <p className="clinic-image-note">
            Clinic image preview — to be replaced with the clinic's
            actual panoramic photograph.
          </p>
        </section>

        {/* TREATMENTS */}
        <section className="section treatments-section" id="treatments">
          <div className="section-label">01 — OUR SERVICES</div>

          <div className="section-heading">
            <h2>
              A thoughtful approach
              <br />
              to <em>every treatment.</em>
            </h2>
            <p>
              Explore our treatment categories and discover options
              designed around your individual needs.
            </p>
          </div>

          {categoryFeatures.length === 0 ? (
            <div className="homepage-treatments-empty">
              <p>Our treatments will be available here soon.</p>
              <a href={`${BASE_PATH}/treatments`}>
                Explore our treatments <span>→</span>
              </a>
            </div>
          ) : (
            <div className="editorial-treatment-list">
              {categoryFeatures.map((category, index) => (
                <a
                  className="editorial-treatment-item"
                  href={`${BASE_PATH}/treatments#${encodeURIComponent(category.treatment.id)}`}
                  key={category.id}
                >
                  <span className="editorial-treatment-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="editorial-treatment-copy">
                    <span>{category.name.toUpperCase()}</span>
                    <h3>{category.treatment.name}</h3>
                    <p>
                      {category.treatment.shortDescription ||
                        category.description}
                    </p>
                  </div>

                  {category.treatment.image ? (
                    <img
                      src={category.treatment.image}
                      alt={category.treatment.name}
                    />
                  ) : (
                    <span className="editorial-treatment-symbol">✧</span>
                  )}

                  <span className="editorial-treatment-arrow">↗</span>
                </a>
              ))}
            </div>
          )}

          <a
            className="all-treatments-link"
            href={`${BASE_PATH}/treatments`}
          >
            Explore all treatments <span>↗</span>
          </a>
        </section>

        {/* BEFORE & AFTER */}
        <section className="section results-section" id="results">
          <div className="section-label">02 — RESULTS</div>

          <div className="results-content">
            <span className="eyebrow">REAL EXPERIENCES</span>
            <h2>
              Every journey is
              <br />
              <em>unique.</em>
            </h2>
            <p>
              Explore treatment journeys and before-and-after
              comparisons shared by the clinic.
            </p>
          </div>

          <div className="results-placeholder">
            <span>BEFORE & AFTER GALLERY</span>
            <span className="placeholder-star">✧</span>

            {publishedResults.length === 0 ? (
              <p>Results will appear here when published by the clinic.</p>
            ) : (
              <>
                <div className="public-results-grid">
                  {visibleResults.map(item => (
                    <BeforeAfterComparison
                      item={item}
                      key={item.id}
                    />
                  ))}
                </div>

                {totalGalleryPages > 1 && (
                  <div className="gallery-navigation">
                    <button
                      type="button"
                      disabled={safeGalleryPage === 0}
                      onClick={() =>
                        setGalleryPage(page => Math.max(0, page - 1))
                      }
                      aria-label="Previous results"
                    >
                      ←
                    </button>

                    <span>
                      {String(safeGalleryPage + 1).padStart(2, '0')}
                      {' / '}
                      {String(totalGalleryPages).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      disabled={safeGalleryPage >= totalGalleryPages - 1}
                      onClick={() =>
                        setGalleryPage(page =>
                          Math.min(totalGalleryPages - 1, page + 1)
                        )
                      }
                      aria-label="Next results"
                    >
                      →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact-section" id="contact">
          <div className="contact-inner">
            <div className="contact-heading">
              <span className="eyebrow">GET IN TOUCH</span>
              <h2>
                We're here for
                <br />
                <em>your next step.</em>
              </h2>
              <p>
                For appointments, inquiries, or further information,
                our clinic would be pleased to hear from you.
              </p>
              <a
                className="primary-button"
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Request an Appointment <span>↗</span>
              </a>
            </div>

            <div className="contact-details">
              <div className="contact-item">
                <span className="contact-label">PHONE</span>
                <a href="tel:+9613831415">{clinicPhone}</a>
              </div>

              <div className="contact-item">
                <span className="contact-label">EMAIL</span>
                <a href="mailto:manalmoussahaidar@hotmail.com">
                  manalmoussahaidar@hotmail.com
                </a>
              </div>

              <div className="contact-item">
                <span className="contact-label">LOCATION</span>
                <a
                  href="https://maps.google.com/maps?q=33.88197326660156%2C35.484676361083984&z=17&hl=en"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Clinic Location ↗
                </a>
                <p>Beirut, Lebanon</p>
              </div>
            </div>
          </div>
        </section>

        {/* DOCTOR PROFILE */}
        <section className="doctor-profile-section" id="about">
          <div className="doctor-profile-inner">
            <div className="doctor-profile-image-wrap">
              <img
                src={doctorAbout}
                alt="Dr. Manal Haidar"
                className="doctor-profile-image"
              />
              <span className="doctor-image-caption">
                DR. MANAL HAIDAR
              </span>
            </div>

            <div className="doctor-profile-copy">
              <span className="eyebrow">MEET YOUR DOCTOR</span>
              <h2>
                Expertise with
                <br />
                <em>a personal touch.</em>
              </h2>

              <h3>Dr. Manal Haidar</h3>

              <p>
                Every person's beauty is unique. Dr. Manal's approach
                begins with listening, understanding individual goals,
                and creating a thoughtful treatment experience.
              </p>

              <p>
                The clinic is dedicated to personalized aesthetic care,
                professional attention, and helping every patient feel
                comfortable and informed throughout their journey.
              </p>

              <div className="doctor-profile-divider"></div>

              <span className="doctor-profile-note">
                PROFESSIONAL BACKGROUND
              </span>
              <p className="doctor-credentials-note">
                Professional qualifications and certificates will be
                presented here using their exact official wording.
              </p>

              <a href="#contact" className="doctor-contact-link">
                Get in touch <span>↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <a
        href={whatsappLink}
        className="floating-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with the clinic on WhatsApp"
      >
        <span className="whatsapp-icon">✆</span>
        <span>WhatsApp</span>
      </a>

      <footer className="site-footer">
        <Brand />
        <p>From thoughtful care to timeless confidence.</p>
        <span>© {new Date().getFullYear()} ALL RIGHTS RESERVED</span>
      </footer>
    </>
  )
}

export default App
