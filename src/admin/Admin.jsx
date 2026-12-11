
import { useState } from 'react'
import './Admin.css'
import clinicLogo from '../assets/clinic-logo.png'
import {
  getCategories,
  getTreatments,
  saveCategories,
  saveTreatments,
} from '../data/clinicData'

const GALLERY_STORAGE_KEY = 'drManalClinicGallery'

const menu = [
  { section: 'MAIN' },
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'appointments', label: 'Appointments', icon: '▦' },
  { id: 'patients', label: 'Patients', icon: '♙' },
  { section: 'CLINIC MANAGEMENT' },
  { id: 'treatments', label: 'Treatments', icon: '✧' },
  { id: 'gallery', label: 'Before & After', icon: '▧' },
  { id: 'offers', label: 'Offers', icon: '◇' },
  { id: 'testimonials', label: 'Testimonials', icon: '❝' },
  { section: 'WEBSITE' },
  { id: 'editor', label: 'Website Editor', icon: '▤' },
  { id: 'assistant', label: 'AI Assistant', icon: '✳' },
  { section: 'PREFERENCES' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
]

const initialAppointments = [
  { name: 'Patient One', service: 'Skin Consultation', date: 'Today', time: '10:00 AM', status: 'Confirmed' },
  { name: 'Patient Two', service: 'Laser Treatment', date: 'Today', time: '11:30 AM', status: 'Pending' },
  { name: 'Patient Three', service: 'Aesthetic Consultation', date: 'Today', time: '01:00 PM', status: 'Confirmed' },
  { name: 'Patient Four', service: 'Skin Treatment', date: 'Tomorrow', time: '09:30 AM', status: 'Pending' },
]

const initialPatients = [
  { name: 'Patient One', phone: 'Not provided', email: 'Not provided', visits: 1 },
  { name: 'Patient Two', phone: 'Not provided', email: 'Not provided', visits: 2 },
  { name: 'Patient Three', phone: 'Not provided', email: 'Not provided', visits: 1 },
]

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  )
}

function Status({ value }) {
  return (
    <span className={`status status-${value.toLowerCase().replaceAll(' ', '-')}`}>
      {value}
    </span>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-heading">
          <h2>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// --------------------------------------------------
// APPOINTMENTS
// --------------------------------------------------

function Appointments({ appointments, setAppointments }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '',
    service: '',
    date: '',
    time: '',
  })

  const filtered = appointments.filter(item =>
    (
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.service.toLowerCase().includes(search.toLowerCase())
    ) &&
    (filter === 'All' || item.status === filter)
  )

  function addAppointment(e) {
    e.preventDefault()
    setAppointments([...appointments, { ...form, status: 'Pending' }])
    setShowForm(false)
    setForm({ name: '', service: '', date: '', time: '' })
  }

  function updateStatus(appointment, status) {
    setAppointments(
      appointments.map(item =>
        item === appointment ? { ...item, status } : item
      )
    )
  }

  return (
    <>
      <SectionTitle
        eyebrow="CLINIC SCHEDULE"
        title="Appointments"
        description="Manage and review clinic appointments."
        action={
          <button className="primary-button" onClick={() => setShowForm(true)}>
            + New appointment
          </button>
        }
      />

      <div className="toolbar">
        <input
          placeholder="Search appointments..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select value={filter} onChange={e => setFilter(e.target.value)}>
          {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map(x => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Service</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((a, i) => (
              <tr key={`${a.name}-${a.date}-${i}`}>
                <td><strong>{a.name}</strong></td>
                <td>{a.service}</td>
                <td>{a.date}</td>
                <td>{a.time}</td>
                <td><Status value={a.status} /></td>
                <td>
                  <select
                    aria-label="Change appointment status"
                    value={a.status}
                    onChange={e => updateStatus(a, e.target.value)}
                  >
                    {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(x => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="empty-state">No appointments found.</p>
        )}
      </div>

      {showForm && (
        <Modal title="Create appointment" onClose={() => setShowForm(false)}>
          <form className="admin-form" onSubmit={addAppointment}>
            <label>
              Patient name
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </label>

            <label>
              Service
              <input
                required
                value={form.service}
                onChange={e => setForm({ ...form, service: e.target.value })}
              />
            </label>

            <label>
              Date
              <input
                required
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </label>

            <label>
              Time
              <input
                required
                type="time"
                value={form.time}
                onChange={e => setForm({ ...form, time: e.target.value })}
              />
            </label>

            <button className="primary-button">Save appointment</button>
          </form>
        </Modal>
      )}
    </>
  )
}

// --------------------------------------------------
// TREATMENTS MANAGEMENT CENTER
// --------------------------------------------------

const emptyTreatmentForm = {
  name: '',
  categoryId: '',
  shortDescription: '',
  description: '',
  image: '',
  status: 'Draft',
  featured: true,
  order: 1,
}

function Treatments({ treatments, setTreatments, categories, setCategories }) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyTreatmentForm)
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [imageError, setImageError] = useState('')

  const filteredTreatments = treatments
    .filter(t => {
      const category = categories.find(c => c.id === t.categoryId)
      const categoryLabel = category?.name || t.category || ''

      return (
        (t.name || '').toLowerCase().includes(search.toLowerCase()) ||
        categoryLabel.toLowerCase().includes(search.toLowerCase())
      ) &&
      (categoryFilter === 'All' || t.categoryId === categoryFilter) &&
      (statusFilter === 'All' || t.status === statusFilter)
    })
    .sort((a, b) => (a.order || 0) - (b.order || 0))

  function updateTreatments(updated) {
    setTreatments(updated)
    saveTreatments(updated)
  }

  function updateCategories(updated) {
    setCategories(updated)
    saveCategories(updated)
  }

  function openNewForm() {
    setEditingId(null)
    setForm({
      ...emptyTreatmentForm,
      categoryId: categories[0]?.id || '',
      order: treatments.length + 1,
    })
    setImageError('')
    setShowForm(true)
  }

  function openEditForm(treatment) {
    setEditingId(treatment.id)
    setForm({
      ...emptyTreatmentForm,
      ...treatment,
      categoryId: treatment.categoryId || categories[0]?.id || '',
    })
    setImageError('')
    setShowForm(true)
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImageError('Please choose an image file.')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setImageError('Please choose an image smaller than 2 MB for this prototype.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setForm(old => ({ ...old, image: reader.result }))
      setImageError('')
    }

    reader.onerror = () => {
      setImageError('The image could not be loaded. Please try again.')
    }

    reader.readAsDataURL(file)
  }

  function saveTreatment(e) {
    e.preventDefault()

    if (!form.categoryId) {
      setImageError('Please create or select a category first.')
      return
    }

    const category = categories.find(c => c.id === form.categoryId)

    const treatment = {
      ...form,
      id: editingId || `treatment-${Date.now()}`,
      category: category?.name || '',
      order: Number(form.order) || 1,
    }

    const updated = editingId
      ? treatments.map(t => t.id === editingId ? treatment : t)
      : [...treatments, treatment]

    updateTreatments(updated)
    setShowForm(false)
    setEditingId(null)
    setForm(emptyTreatmentForm)
    setMessage(editingId ? 'Treatment updated successfully.' : 'Treatment added successfully.')
  }

  function deleteTreatment(id) {
    const confirmed = window.confirm('Are you sure you want to delete this treatment?')
    if (!confirmed) return

    updateTreatments(treatments.filter(t => t.id !== id))
    setMessage('Treatment deleted.')
  }

  function togglePublish(treatment) {
    const nextStatus = treatment.status === 'Published' ? 'Draft' : 'Published'

    updateTreatments(
      treatments.map(t =>
        t.id === treatment.id ? { ...t, status: nextStatus } : t
      )
    )

    setMessage(
      nextStatus === 'Published'
        ? 'Treatment published.'
        : 'Treatment moved to drafts.'
    )
  }

  function toggleFeatured(treatment) {
    updateTreatments(
      treatments.map(t =>
        t.id === treatment.id ? { ...t, featured: !t.featured } : t
      )
    )
  }

  function addCategory(e) {
    e.preventDefault()

    const cleanName = categoryName.trim()
    if (!cleanName) return

    if (categories.some(c => c.name.toLowerCase() === cleanName.toLowerCase())) {
      setMessage('This category already exists.')
      return
    }

    const newCategory = {
      id: `category-${Date.now()}`,
      name: cleanName,
      description: categoryDescription.trim(),
    }

    updateCategories([...categories, newCategory])
    setCategoryName('')
    setCategoryDescription('')
    setShowCategoryForm(false)
    setMessage('Category added successfully.')
  }

  function deleteCategory(category) {
    const hasTreatments = treatments.some(t => t.categoryId === category.id)

    if (hasTreatments) {
      setMessage('This category has treatments. Move or delete those treatments before removing it.')
      return
    }

    const confirmed = window.confirm(`Delete the "${category.name}" category?`)
    if (!confirmed) return

    updateCategories(categories.filter(c => c.id !== category.id))
    setMessage('Category deleted.')
  }

  return (
    <>
      <SectionTitle
        eyebrow="CLINIC SERVICES"
        title="Treatments"
        description="Create and manage the treatments displayed on the clinic website."
        action={
          <button className="primary-button" onClick={openNewForm}>
            + Add treatment
          </button>
        }
      />

      <div className="notice">
        Published treatments will be connected to the public Treatments page
        and homepage. Draft treatments remain visible only in this management area.
      </div>

      {message && (
        <div className="success-message">
          {message}
          <button type="button" onClick={() => setMessage('')}>×</button>
        </div>
      )}

      <div className="panel treatment-category-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">ORGANIZATION</span>
            <h3>Treatment categories</h3>
            <p>Organize the clinic services into clear sections.</p>
          </div>

          <button
            className="primary-button"
            onClick={() => setShowCategoryForm(!showCategoryForm)}
          >
            {showCategoryForm ? 'Cancel' : '+ Add category'}
          </button>
        </div>

        <div className="treatment-category-list">
          {categories.map(category => (
            <div className="treatment-category-item" key={category.id}>
              <div>
                <strong>{category.name}</strong>
                <span>{category.description || 'No category description'}</span>
                <small>
                  {treatments.filter(t => t.categoryId === category.id).length} treatments
                </small>
              </div>

              <button
                type="button"
                className="delete-action"
                onClick={() => deleteCategory(category)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        {showCategoryForm && (
          <form className="admin-form treatment-category-form" onSubmit={addCategory}>
            <label>
              Category name
              <input
                required
                placeholder="e.g. Hair Treatments"
                value={categoryName}
                onChange={e => setCategoryName(e.target.value)}
              />
            </label>

            <label>
              Category description
              <textarea
                placeholder="A short introduction to this category..."
                value={categoryDescription}
                onChange={e => setCategoryDescription(e.target.value)}
              />
            </label>

            <button className="primary-button">Save category</button>
          </form>
        )}
      </div>

      <div className="toolbar treatment-toolbar">
        <input
          placeholder="Search treatments..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="All">All categories</option>
          {categories.map(category => (
            <option value={category.id} key={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      <div className="management-grid treatment-management-grid">
        {filteredTreatments.map(treatment => {
          const category = categories.find(c => c.id === treatment.categoryId)
          const categoryName = category?.name || treatment.category || 'Uncategorized'

          return (
            <div className="management-card treatment-management-card" key={treatment.id}>
              {treatment.image ? (
                <img
                  className="treatment-admin-image"
                  src={treatment.image}
                  alt={treatment.name}
                />
              ) : (
                <div className="treatment-admin-image treatment-image-placeholder">
                  <span>✧</span>
                  <small>Treatment image</small>
                </div>
              )}

              <div className="treatment-admin-card-content">
                <div className="card-top">
                  <span className="muted">{categoryName}</span>
                  <Status value={treatment.status} />
                </div>

                <h3>{treatment.name}</h3>
                <p>{treatment.shortDescription || treatment.description}</p>

                <div className="treatment-card-meta">
                  <span>Order: {treatment.order || 1}</span>
                  <span>{treatment.featured ? 'Homepage feature' : 'Not featured'}</span>
                </div>

                <div className="card-actions treatment-card-actions">
                  <button onClick={() => openEditForm(treatment)}>Edit</button>

                  <button onClick={() => togglePublish(treatment)}>
                    {treatment.status === 'Published' ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    className="delete-action"
                    onClick={() => deleteTreatment(treatment.id)}
                  >
                    Delete
                  </button>
                </div>

                <button
                  type="button"
                  className="treatment-feature-button"
                  onClick={() => toggleFeatured(treatment)}
                >
                  {treatment.featured
                    ? '✓ Shown on homepage preview'
                    : '+ Show on homepage preview'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {filteredTreatments.length === 0 && (
        <div className="empty-panel">
          <span>✧</span>
          <h3>No treatments found</h3>
          <p>Try another filter or add a new treatment.</p>
          <button className="primary-button" onClick={openNewForm}>
            + Add treatment
          </button>
        </div>
      )}

      {showForm && (
        <Modal
          title={editingId ? 'Edit treatment' : 'Add treatment'}
          onClose={() => {
            setShowForm(false)
            setEditingId(null)
            setImageError('')
          }}
        >
          <form className="admin-form" onSubmit={saveTreatment}>
            <label>
              Treatment name
              <input
                required
                placeholder="e.g. Skin Rejuvenation"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </label>

            <label>
              Category
              <select
                required
                value={form.categoryId}
                onChange={e => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Choose a category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Short description
              <textarea
                required
                placeholder="A short introduction shown on treatment cards..."
                value={form.shortDescription}
                onChange={e => setForm({ ...form, shortDescription: e.target.value })}
              />
            </label>

            <label>
              Full treatment description
              <textarea
                required
                rows="5"
                placeholder="Explain the treatment and provide clinic-approved details..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <label>
              Treatment image
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <small>For this prototype, use an image smaller than 2 MB.</small>
            </label>

            {imageError && (
              <p className="error-message">{imageError}</p>
            )}

            {form.image && (
              <div className="treatment-form-image-preview">
                <img src={form.image} alt="Treatment preview" />
                <button
                  type="button"
                  className="delete-action"
                  onClick={() => setForm({ ...form, image: '' })}
                >
                  Remove image
                </button>
              </div>
            )}

            <label>
              Display order
              <input
                type="number"
                min="1"
                value={form.order}
                onChange={e => setForm({ ...form, order: e.target.value })}
              />
            </label>

            <label>
              Publication status
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </label>

            <label className="treatment-checkbox-label">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={e => setForm({ ...form, featured: e.target.checked })}
              />
              Include in homepage treatment preview
            </label>

            <button className="primary-button" type="submit">
              {editingId ? 'Save treatment changes' : 'Create treatment'}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}

// --------------------------------------------------
// BEFORE & AFTER GALLERY — PRESERVED
// --------------------------------------------------

function Gallery() {
  const categories = ['Skin', 'Laser', 'Aesthetic', 'Other']

  const emptyForm = {
    title: '',
    category: 'Skin',
    description: '',
    beforeUrl: '',
    afterUrl: '',
    beforeName: '',
    afterName: '',
  }

  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY)) || []
    } catch {
      return []
    }
  })

  const [category, setCategory] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')

  function openNewForm() {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  function openEditForm(item) {
    setEditingId(item.id)
    setForm({
      title: item.title,
      category: item.category,
      description: item.description,
      beforeUrl: item.beforeUrl,
      afterUrl: item.afterUrl,
      beforeName: item.beforeName,
      afterName: item.afterName,
    })
    setShowForm(true)
  }

  function handleImageChange(e, field) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      setForm(old => ({
        ...old,
        [field === 'before' ? 'beforeUrl' : 'afterUrl']: reader.result,
        [field === 'before' ? 'beforeName' : 'afterName']: file.name,
      }))
    }

    reader.readAsDataURL(file)
  }

  function saveResult(e) {
    e.preventDefault()

    if (!form.beforeUrl || !form.afterUrl) {
      setMessage('Please upload both before and after photos.')
      return
    }

    let updatedItems

    if (editingId) {
      updatedItems = items.map(item =>
        item.id === editingId ? { ...item, ...form } : item
      )

      setMessage('Treatment result updated successfully.')
    } else {
      updatedItems = [
        ...items,
        {
          ...form,
          id: Date.now(),
          status: 'Draft',
        },
      ]

      setMessage('New treatment result added as a draft.')
    }

    localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(updatedItems))
    setItems(updatedItems)
    setShowForm(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  function deleteResult(id) {
    const updatedItems = items.filter(item => item.id !== id)
    localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(updatedItems))
    setItems(updatedItems)
  }

  function togglePublish(id) {
    const updatedItems = items.map(item =>
      item.id === id
        ? {
            ...item,
            status: item.status === 'Published' ? 'Draft' : 'Published',
          }
        : item
    )

    localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(updatedItems))
    setItems(updatedItems)
  }

  const filteredItems = items.filter(item =>
    (category === 'All' || item.category === category) &&
    (statusFilter === 'All' || item.status === statusFilter)
  )

  return (
    <>
      <SectionTitle
        eyebrow="PATIENT RESULTS"
        title="Before & After Gallery"
        description="Create, organize and manage treatment result presentations."
        action={
          <button className="primary-button" onClick={openNewForm}>
            + Add treatment result
          </button>
        }
      />

      <div className="notice">
        Only use patient photographs with documented consent.
        Published results will be connected to the public website
        when the backend is implemented.
      </div>

      {message && <p className="success-message">{message}</p>}

      <div className="toolbar gallery-toolbar">
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="All">All categories</option>
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
        </select>
      </div>

      <div className="gallery-grid">
        {filteredItems.map(item => (
          <div className="gallery-card" key={item.id}>
            <div className="gallery-comparison">
              <div>
                <img src={item.beforeUrl} alt="Before treatment" />
                <span>BEFORE</span>
              </div>

              <div>
                <img src={item.afterUrl} alt="After treatment" />
                <span>AFTER</span>
              </div>
            </div>

            <div className="gallery-info gallery-result-info">
              <div>
                <Status value={item.status} />
                <h3>{item.title}</h3>
                <span className="muted">{item.category}</span>
                <p>{item.description}</p>
              </div>

              <div className="gallery-actions">
                <button onClick={() => openEditForm(item)}>Edit</button>
                <button onClick={() => togglePublish(item.id)}>
                  {item.status === 'Published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  className="delete-action"
                  onClick={() => deleteResult(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="empty-panel">
          <span>▧</span>
          <h3>Your results gallery is waiting</h3>
          <p>Add a treatment result with its before and after photographs.</p>
          <button className="primary-button" onClick={openNewForm}>
            + Add first result
          </button>
        </div>
      )}

      {showForm && (
        <Modal
          title={editingId ? 'Edit treatment result' : 'Add treatment result'}
          onClose={() => {
            setShowForm(false)
            setEditingId(null)
          }}
        >
          <form className="admin-form" onSubmit={saveResult}>
            <label>
              Treatment title
              <input
                required
                placeholder="e.g. Skin Rejuvenation"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
              />
            </label>

            <label>
              Treatment category
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {categories.map(item => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label>
              Description
              <textarea
                required
                placeholder="Add a short description of this treatment result..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <div className="gallery-upload-fields">
              <label>
                Before photograph
                <input
                  type="file"
                  accept="image/*"
                  required={!form.beforeUrl}
                  onChange={e => handleImageChange(e, 'before')}
                />
                {form.beforeUrl && (
                  <img
                    className="gallery-form-preview"
                    src={form.beforeUrl}
                    alt="Before preview"
                  />
                )}
              </label>

              <label>
                After photograph
                <input
                  type="file"
                  accept="image/*"
                  required={!form.afterUrl}
                  onChange={e => handleImageChange(e, 'after')}
                />
                {form.afterUrl && (
                  <img
                    className="gallery-form-preview"
                    src={form.afterUrl}
                    alt="After preview"
                  />
                )}
              </label>
            </div>

            <button className="primary-button" type="submit">
              {editingId ? 'Save changes' : 'Add treatment result'}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}

// --------------------------------------------------
// OFFERS
// --------------------------------------------------

function Offers({ offers, setOffers }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    expiry: '',
  })

  function add(e) {
    e.preventDefault()
    setOffers([...offers, { ...form, active: true }])
    setForm({ title: '', description: '', expiry: '' })
  }

  return (
    <>
      <SectionTitle
        eyebrow="PROMOTIONS"
        title="Offers"
        description="Create and manage clinic promotions."
      />

      <div className="split-layout">
        <form className="form-card admin-form" onSubmit={add}>
          <h3>Create an offer</h3>

          <label>
            Offer title
            <input
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </label>

          <label>
            Description
            <textarea
              required
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <label>
            Expiry date
            <input
              type="date"
              value={form.expiry}
              onChange={e => setForm({ ...form, expiry: e.target.value })}
            />
          </label>

          <button className="primary-button">Add offer</button>
        </form>

        <div className="management-list">
          {offers.map((o, i) => (
            <div className="list-card" key={i}>
              <div>
                <strong>{o.title}</strong>
                <p>{o.description}</p>
                <span className="muted">Expires: {o.expiry || 'Not set'}</span>
              </div>

              <button
                className="delete-action"
                onClick={() => setOffers(offers.filter((_, index) => index !== i))}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// --------------------------------------------------
// TESTIMONIALS
// --------------------------------------------------

function Testimonials({ testimonials, setTestimonials }) {
  const [name, setName] = useState('')
  const [quote, setQuote] = useState('')

  function add(e) {
    e.preventDefault()
    setTestimonials([...testimonials, { name, quote, status: 'Pending' }])
    setName('')
    setQuote('')
  }

  return (
    <>
      <SectionTitle
        eyebrow="PATIENT FEEDBACK"
        title="Testimonials"
        description="Review feedback before displaying it publicly."
      />

      <div className="split-layout">
        <form className="form-card admin-form" onSubmit={add}>
          <h3>Add feedback</h3>

          <label>
            Display name
            <input required value={name} onChange={e => setName(e.target.value)} />
          </label>

          <label>
            Feedback
            <textarea required value={quote} onChange={e => setQuote(e.target.value)} />
          </label>

          <button className="primary-button">Add for review</button>
        </form>

        <div className="management-list">
          {testimonials.map((t, i) => (
            <div className="list-card" key={i}>
              <div>
                <strong>{t.name}</strong>
                <p>“{t.quote}”</p>
                <Status value={t.status} />
              </div>

              <div className="card-actions">
                <button
                  onClick={() =>
                    setTestimonials(
                      testimonials.map((x, index) =>
                        index === i
                          ? {
                              ...x,
                              status: x.status === 'Approved' ? 'Pending' : 'Approved',
                            }
                          : x
                      )
                    )
                  }
                >
                  {t.status === 'Approved' ? 'Move to pending' : 'Approve'}
                </button>

                <button
                  className="delete-action"
                  onClick={() =>
                    setTestimonials(testimonials.filter((_, index) => index !== i))
                  }
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// --------------------------------------------------
// PATIENTS — CURRENT VERSION, TO BE UPGRADED NEXT
// --------------------------------------------------

function Patients({ patients }) {
  const [search, setSearch] = useState('')

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <SectionTitle
        eyebrow="PATIENT DIRECTORY"
        title="Patients"
        description="Patient information associated with appointments."
      />

      <div className="toolbar">
        <input
          placeholder="Search patients..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Recorded visits</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((p, i) => (
              <tr key={i}>
                <td><strong>{p.name}</strong></td>
                <td>{p.phone}</td>
                <td>{p.email}</td>
                <td>{p.visits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="notice">
        This is sample data for interface development. Real patient records will
        require secure authentication, role-based access and appropriate privacy
        safeguards.
      </div>
    </>
  )
}

// --------------------------------------------------
// WEBSITE EDITOR
// --------------------------------------------------

function WebsiteEditor() {
  const [content, setContent] = useState({
    heading: 'Confidence begins with feeling like you.',
    subtitle: 'A considered approach to beauty and care.',
  })

  const [saved, setSaved] = useState(false)

  return (
    <>
      <SectionTitle
        eyebrow="PUBLIC WEBSITE"
        title="Website Editor"
        description="Preview editable homepage text settings."
      />

      <div className="form-card admin-form editor-form">
        <h3>Homepage content</h3>

        <label>
          Hero heading
          <textarea
            value={content.heading}
            onChange={e => {
              setContent({ ...content, heading: e.target.value })
              setSaved(false)
            }}
          />
        </label>

        <label>
          Hero subtitle
          <textarea
            value={content.subtitle}
            onChange={e => {
              setContent({ ...content, subtitle: e.target.value })
              setSaved(false)
            }}
          />
        </label>

        <div className="preview-box">
          <span className="eyebrow">LIVE CONTENT PREVIEW</span>
          <h2>{content.heading}</h2>
          <p>{content.subtitle}</p>
        </div>

        <button className="primary-button" onClick={() => setSaved(true)}>
          Save preview
        </button>

        {saved && (
          <p className="success-message">
            Saved in this session preview only. Website publishing will be
            connected to the backend later.
          </p>
        )}
      </div>
    </>
  )
}

// --------------------------------------------------
// AI ASSISTANT
// --------------------------------------------------

function Assistant() {
  const [faqs, setFaqs] = useState([
    {
      question: 'How can I book an appointment?',
      answer: 'Contact the clinic through its approved booking channel.',
    },
  ])

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  function add(e) {
    e.preventDefault()
    setFaqs([...faqs, { question, answer }])
    setQuestion('')
    setAnswer('')
  }

  return (
    <>
      <SectionTitle
        eyebrow="CLINIC COMMUNICATION"
        title="AI Assistant"
        description="Manage clinic-approved information for the future AI receptionist."
      />

      <div className="notice">
        The AI is not connected yet. It must only answer from verified clinic
        information and must not diagnose or prescribe.
      </div>

      <div className="split-layout">
        <form className="form-card admin-form" onSubmit={add}>
          <h3>Add an approved FAQ</h3>

          <label>
            Question
            <input required value={question} onChange={e => setQuestion(e.target.value)} />
          </label>

          <label>
            Approved answer
            <textarea required value={answer} onChange={e => setAnswer(e.target.value)} />
          </label>

          <button className="primary-button">Add FAQ</button>
        </form>

        <div className="management-list">
          {faqs.map((f, i) => (
            <div className="list-card" key={i}>
              <div>
                <strong>{f.question}</strong>
                <p>{f.answer}</p>
              </div>

              <button
                className="delete-action"
                onClick={() => setFaqs(faqs.filter((_, index) => index !== i))}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// --------------------------------------------------
// SETTINGS
// --------------------------------------------------

function Settings() {
  const [language, setLanguage] = useState('English')
  const [clinicName, setClinicName] = useState('Dr. Manal Haidar')
  const [hours, setHours] = useState('Please confirm clinic hours')
  const [phone, setPhone] = useState('+961 3 831 415')
  const [email, setEmail] = useState('manalmoussahaidar@hotmail.com')
  const [location, setLocation] = useState(
    'https://maps.google.com/maps?q=33.88197326660156%2C35.484676361083984&z=17&hl=en'
  )
  const [saved, setSaved] = useState(false)

  return (
    <>
      <SectionTitle
        eyebrow="PREFERENCES"
        title="Settings"
        description="Manage general clinic information and contact details."
      />

      <div className="form-card admin-form editor-form">
        <h3>Clinic information</h3>

        <label>
          Clinic display name
          <input
            value={clinicName}
            onChange={e => {
              setClinicName(e.target.value)
              setSaved(false)
            }}
          />
        </label>

        <label>
          Phone / WhatsApp
          <input
            value={phone}
            onChange={e => {
              setPhone(e.target.value)
              setSaved(false)
            }}
          />
        </label>

        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={e => {
              setEmail(e.target.value)
              setSaved(false)
            }}
          />
        </label>

        <label>
          Google Maps link
          <input
            value={location}
            onChange={e => {
              setLocation(e.target.value)
              setSaved(false)
            }}
          />
        </label>

        <label>
          Default language
          <select
            value={language}
            onChange={e => {
              setLanguage(e.target.value)
              setSaved(false)
            }}
          >
            <option>English</option>
            <option>العربية</option>
          </select>
        </label>

        <label>
          Clinic hours
          <input
            value={hours}
            onChange={e => {
              setHours(e.target.value)
              setSaved(false)
            }}
          />
        </label>

        <div className="preview-box">
          <span className="eyebrow">CONTACT PREVIEW</span>
          <h2>{clinicName}</h2>
          <p>Phone: <a href={`tel:${phone}`}>{phone}</a></p>
          <p>Email: <a href={`mailto:${email}`}>{email}</a></p>
          <p>
            <a href={location} target="_blank" rel="noreferrer">
              Open clinic location in Google Maps ↗
            </a>
          </p>
        </div>

        <button className="primary-button" onClick={() => setSaved(true)}>
          Save settings preview
        </button>

        {saved && (
          <p className="success-message">
            Settings saved in this session preview only.
          </p>
        )}
      </div>

      <div className="notice">
        These settings are currently a frontend preview. Permanent saving and
        website synchronization will be connected through the backend later.
      </div>
    </>
  )
}

// --------------------------------------------------
// OVERVIEW
// --------------------------------------------------

function Overview({ appointments, treatments, patients, setPage }) {
  const pending = appointments.filter(a => a.status === 'Pending').length
  const confirmed = appointments.filter(a => a.status === 'Confirmed').length

  return (
    <>
      <SectionTitle
        eyebrow="CLINIC OVERVIEW"
        title="Good morning, Doctor."
        description="Here is a summary of your clinic workspace."
        action={<span className="date-label">Clinic dashboard</span>}
      />

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total appointments</span>
          <strong>{appointments.length}</strong>
          <small>Recorded in this session</small>
          <span className="stat-icon">▦</span>
        </div>

        <div className="stat-card">
          <span>Pending requests</span>
          <strong>{pending}</strong>
          <small>Awaiting confirmation</small>
          <span className="stat-icon">◷</span>
        </div>

        <div className="stat-card">
          <span>Confirmed</span>
          <strong>{confirmed}</strong>
          <small>Scheduled appointments</small>
          <span className="stat-icon">✓</span>
        </div>

        <div className="stat-card">
          <span>Patient records</span>
          <strong>{patients.length}</strong>
          <small>Sample records</small>
          <span className="stat-icon">♙</span>
        </div>
      </div>

      <div className="dashboard-columns">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">SCHEDULE</span>
              <h3>Recent appointments</h3>
            </div>
            <button onClick={() => setPage('appointments')}>View all →</button>
          </div>

          {appointments.slice(0, 4).map((a, i) => (
            <div className="appointment-row" key={i}>
              <div className="patient-avatar">{a.name.charAt(0)}</div>

              <div className="appointment-person">
                <strong>{a.name}</strong>
                <span>{a.service}</span>
              </div>

              <div className="appointment-time">
                <strong>{a.time}</strong>
                <span>{a.date}</span>
              </div>

              <Status value={a.status} />
            </div>
          ))}
        </div>

        <div className="panel quick-panel">
          <span className="eyebrow">QUICK ACCESS</span>
          <h3>Manage your clinic</h3>

          <button onClick={() => setPage('treatments')}>
            ✧
            <span>
              <strong>Treatments</strong>
              <small>Manage clinic services</small>
            </span>
            →
          </button>

          <button onClick={() => setPage('gallery')}>
            ▧
            <span>
              <strong>Before & After</strong>
              <small>Manage result photos</small>
            </span>
            →
          </button>

          <button onClick={() => setPage('offers')}>
            ◇
            <span>
              <strong>Offers</strong>
              <small>Update promotions</small>
            </span>
            →
          </button>

          <button onClick={() => setPage('editor')}>
            ▤
            <span>
              <strong>Website editor</strong>
              <small>Update website content</small>
            </span>
            →
          </button>
        </div>
      </div>

      <div className="panel treatment-summary">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">YOUR SERVICES</span>
            <h3>Treatment overview</h3>
          </div>
          <button onClick={() => setPage('treatments')}>Manage →</button>
        </div>

        {treatments.map((t, i) => (
          <div className="treatment-line" key={t.id || i}>
            <span>{t.name}</span>
            <Status value={t.status} />
          </div>
        ))}
      </div>
    </>
  )
}

// --------------------------------------------------
// ADMIN APPLICATION
// --------------------------------------------------

export default function Admin() {
  const [page, setPage] = useState('overview')
  const [appointments, setAppointments] = useState(initialAppointments)

  const [treatments, setTreatments] = useState(() => {
    const saved = getTreatments()

    return saved.map((t, index) => ({
      ...t,
      id: t.id || `treatment-${index + 1}`,
      categoryId:
        t.categoryId ||
        (t.category || '').toLowerCase() ||
        'skin',
      shortDescription: t.shortDescription || t.description || '',
      description: t.description || '',
      image: t.image || t.imageUrl || '',
      status: t.status || 'Draft',
      featured: t.featured !== false,
      order: t.order || index + 1,
    }))
  })

  const [categories, setCategories] = useState(() => getCategories())
  const [patients] = useState(initialPatients)
  const [offers, setOffers] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [mobileMenu, setMobileMenu] = useState(false)

  const titles = {
    overview: 'Overview',
    appointments: 'Appointments',
    patients: 'Patients',
    treatments: 'Treatments',
    gallery: 'Before & After',
    offers: 'Offers',
    testimonials: 'Testimonials',
    editor: 'Website Editor',
    assistant: 'AI Assistant',
    settings: 'Settings',
  }

  function renderPage() {
    switch (page) {
      case 'appointments':
        return (
          <Appointments
            appointments={appointments}
            setAppointments={setAppointments}
          />
        )

      case 'patients':
        return <Patients patients={patients} />

      case 'treatments':
        return (
          <Treatments
            treatments={treatments}
            setTreatments={setTreatments}
            categories={categories}
            setCategories={setCategories}
          />
        )

      case 'gallery':
        return <Gallery />

      case 'offers':
        return <Offers offers={offers} setOffers={setOffers} />

      case 'testimonials':
        return (
          <Testimonials
            testimonials={testimonials}
            setTestimonials={setTestimonials}
          />
        )

      case 'editor':
        return <WebsiteEditor />

      case 'assistant':
        return <Assistant />

      case 'settings':
        return <Settings />

      default:
        return (
          <Overview
            appointments={appointments}
            treatments={treatments}
            patients={patients}
            setPage={setPage}
          />
        )
    }
  }

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="admin-brand">
          <img
            src={clinicLogo}
            alt="Clinic logo"
            className="admin-brand-logo"
          />

          <div>
            <strong>DR. MANAL HAIDAR</strong>
            <span>CLINIC MANAGEMENT</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav>
          {menu.map((item, i) =>
            item.section ? (
              <div className="nav-section" key={i}>
                {item.section}
              </div>
            ) : (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? 'active' : ''}`}
                onClick={() => {
                  setPage(item.id)
                  setMobileMenu(false)
                }}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </button>
            )
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="doctor-avatar">M</div>

          <div>
            <strong>Clinic Administrator</strong>
            <span>Management workspace</span>
          </div>

          <span className="online-dot" />
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation menu"
          >
            ☰
          </button>

          <div className="breadcrumb">
            Clinic / <strong>{titles[page]}</strong>
          </div>

          <div className="topbar-right">
            <span className="topbar-date">Dr. Manal Haidar</span>
            <div className="topbar-avatar">M</div>
          </div>
        </header>

        <div className="admin-content">{renderPage()}</div>

        <footer className="admin-footer">
          <span>Clinic Management System</span>
          <span>Private administrative workspace</span>
        </footer>
      </main>
    </div>
  )
}
