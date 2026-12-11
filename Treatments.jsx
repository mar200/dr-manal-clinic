
import { useEffect, useState } from 'react'
import './Treatments.css'
import clinicLogo from './assets/clinic-logo.png'
import {
  getCategories,
  getTreatments,
  subscribeClinicData,
} from './data/clinicData'

const BASE_PATH = '/dr-manal-clinic'
const whatsappLink = 'https://wa.me/9613831415'

function TreatmentModal({ item, category, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const informationSections = [
    { title: 'About this treatment', value: item.description },
    { title: 'What it addresses', value: item.whatItTreats },
    { title: 'How it works', value: item.howItWorks },
    { title: 'Benefits and expectations', value: item.benefits },
    { title: 'Before your appointment', value: item.preparation },
    { title: 'Aftercare', value: item.aftercare },
  ].filter(section =>
    typeof section.value === 'string' && section.value.trim()
  )

  const faqs = Array.isArray(item.faqs) ? item.faqs : []

  return (
    <div
      className="treatment-modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="treatment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="treatment-modal-title"
      >
        <button
          type="button"
          className="treatment-modal-close"
          onClick={onClose}
          aria-label="Close treatment details"
        >
          ×
        </button>

        <div className="treatment-modal-image">
          {item.image ? (
            <img src={item.image} alt={item.name} />
          ) : (
            <div className="treatment-modal-image-placeholder">
              <span>✧</span>
              <small>{category?.name || 'AESTHETIC CARE'}</small>
            </div>
          )}
        </div>

        <div className="treatment-modal-content">
          <span className="treatments-eyebrow">
            {category?.name || 'OUR TREATMENTS'}
          </span>

          <h2 id="treatment-modal-title">{item.name}</h2>

          {item.shortDescription && (
            <p className="treatment-modal-intro">
              {item.shortDescription}
            </p>
          )}

          <div className="treatment-modal-divider"></div>

          {informationSections.length > 0 ? (
            <div className="treatment-modal-sections">
              {informationSections.map(section => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.value}</p>
                </section>
              ))}
            </div>
          ) : (
            <p className="treatment-modal-empty">
              Further information about this treatment will be
              provided by the clinic. Please contact us if you
              have any questions.
            </p>
          )}

          {faqs.length > 0 && (
            <div className="treatment-modal-faqs">
              <h3>Frequently asked questions</h3>
              {faqs.map((faq, index) => (
                <details key={faq.id || index}>
                  <summary>
                    {faq.question || faq.title || 'Question'}
                  </summary>
                  <p>{faq.answer || faq.response || ''}</p>
                </details>
              ))}
            </div>
          )}

          <a
            className="treatment-modal-appointment"
            href={`${whatsappLink}?text=${encodeURIComponent(
              `Hello, I would like to inquire about ${item.name}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Inquire about this treatment <span>↗</span>
          </a>
        </div>
      </section>
    </div>
  )
}

function Treatments() {
  const [categories, setCategories] = useState(() => getCategories())
  const [treatments, setTreatments] = useState(() => getTreatments())
  const [selectedTreatment, setSelectedTreatment] = useState(null)

  useEffect(() => {
    function loadData() {
      setCategories(getCategories())
      setTreatments(getTreatments())
    }

    loadData()
    const unsubscribe = subscribeClinicData(loadData)
    return unsubscribe
  }, [])

  const publishedTreatments = treatments
    .filter(item => item.status === 'Published')
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))

  const groupedTreatments = publishedTreatments.reduce((groups, item) => {
    const category = categories.find(
      categoryItem => categoryItem.id === item.categoryId
    )

    const categoryName =
      category?.name || item.category || 'Other Treatments'

    const categoryKey =
      category?.id || item.categoryId || categoryName

    let group = groups.find(groupItem => groupItem.key === categoryKey)

    if (!group) {
      group = {
        key: categoryKey,
        name: categoryName,
        description:
          category?.description ||
          'Explore our personalized treatment options.',
        items: [],
      }

      groups.push(group)
    }

    group.items.push(item)
    return groups
  }, [])

  const orderedGroups = [
    ...categories
      .map(category =>
        groupedTreatments.find(group => group.key === category.id)
      )
      .filter(Boolean),

    ...groupedTreatments.filter(
      group => !categories.some(category => category.id === group.key)
    ),
  ]

  useEffect(() => {
    if (!window.location.hash) return

    const targetId = decodeURIComponent(
      window.location.hash.slice(1)
    )

    const matchingTreatment = publishedTreatments.find(
      item => item.id === targetId
    )

    if (matchingTreatment) {
      setSelectedTreatment(matchingTreatment)
      window.history.replaceState(
        null,
        '',
        `${BASE_PATH}/treatments`
      )
      return
    }

    if (targetId === 'treatment-categories') {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [publishedTreatments.length])

  const selectedCategory = selectedTreatment
    ? categories.find(
        category => category.id === selectedTreatment.categoryId
      )
    : null

  return (
    <div className="treatments-page">
      <header className="treatments-header">
        <a className="treatments-brand" href={`${BASE_PATH}/#home`}>
          <img src={clinicLogo} alt="Clinic logo" />
        </a>

        <nav className="treatments-nav">
          <a href={`${BASE_PATH}/#home`}>Home</a>
          <a href={`${BASE_PATH}/#clinic-welcome`}>The Clinic</a>
          <a className="active" href={`${BASE_PATH}/treatments`}>
            Treatments
          </a>
          <a href={`${BASE_PATH}/#results`}>Results</a>
          <a href={`${BASE_PATH}/#contact`}>Contact</a>
        </nav>

        <a
          className="treatments-header-cta"
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          Book an Appointment <span>↗</span>
        </a>
      </header>

      <main>
        <section className="treatments-page-hero">
          <span className="treatments-eyebrow">
            PERSONALIZED AESTHETIC CARE
          </span>

          <h1>
            Discover your
            <br />
            <em>treatment.</em>
          </h1>

          <p>
            Every person is unique. Explore our treatments
            and discover options designed around your
            individual needs and goals.
          </p>

          <a href="#treatment-categories">
            Explore our services <span>↓</span>
          </a>
        </section>

        <section
          className="treatments-catalog"
          id="treatment-categories"
        >
          <div className="treatments-catalog-heading">
            <span className="treatments-eyebrow">OUR SERVICES</span>

            <h2>
              Thoughtful care,
              <br />
              <em>individual attention.</em>
            </h2>

            <p>
              Select a treatment to discover more information
              and request an appointment.
            </p>
          </div>

          {orderedGroups.length === 0 ? (
            <div className="treatments-page-empty">
              <span>✧</span>
              <h3>Our treatments are coming soon.</h3>
              <p>
                Please contact the clinic for more information
                about our available services.
              </p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Contact the clinic <span>↗</span>
              </a>
            </div>
          ) : (
            <div className="treatment-category-list">
              {orderedGroups.map((group, groupIndex) => (
                <section
                  className="treatment-category-section"
                  key={group.key}
                >
                  <div className="treatment-category-heading">
                    <span>
                      {String(groupIndex + 1).padStart(2, '0')}
                    </span>

                    <div>
                      <h2>{group.name}</h2>
                      <p>{group.description}</p>
                    </div>
                  </div>

                  <div className="treatment-detail-list">
                    {group.items.map((item, index) => (
                      <button
                        type="button"
                        className="treatment-detail-card"
                        key={item.id}
                        onClick={() => setSelectedTreatment(item)}
                      >
                        <div className="treatment-detail-image">
                          {item.image ? (
                            <img src={item.image} alt={item.name} />
                          ) : (
                            <div className="treatment-image-placeholder">
                              <span>✧</span>
                              <small>{group.name}</small>
                            </div>
                          )}
                        </div>

                        <div className="treatment-detail-content">
                          <span className="treatment-detail-number">
                            TREATMENT {String(index + 1).padStart(2, '0')}
                          </span>

                          <h3>{item.name}</h3>

                          {item.shortDescription && (
                            <p className="treatment-detail-short">
                              {item.shortDescription}
                            </p>
                          )}

                          <span className="treatment-detail-open">
                            Discover treatment <span>↗</span>
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>

        <section className="treatments-page-contact">
          <span className="treatments-eyebrow">
            YOUR JOURNEY STARTS HERE
          </span>

          <h2>
            Let's find the right
            <br />
            <em>approach for you.</em>
          </h2>

          <p>
            Contact our clinic to ask questions or request
            an appointment.
          </p>

          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Request an Appointment <span>↗</span>
          </a>
        </section>
      </main>

      <footer className="treatments-footer">
        <a href={`${BASE_PATH}/#home`}>
          <img src={clinicLogo} alt="Clinic logo" />
        </a>

        <p>From thoughtful care to timeless confidence.</p>

        <span>
          © {new Date().getFullYear()} ALL RIGHTS RESERVED
        </span>
      </footer>

      <a
        href={whatsappLink}
        className="treatments-whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with the clinic on WhatsApp"
      >
        <span>✆</span> WhatsApp
      </a>

      {selectedTreatment && (
        <TreatmentModal
          item={selectedTreatment}
          category={selectedCategory}
          onClose={() => setSelectedTreatment(null)}
        />
      )}
    </div>
  )
}

export default Treatments
