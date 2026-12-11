
const TREATMENTS_KEY = 'drManalClinicTreatments'
const CATEGORIES_KEY = 'drManalClinicCategories'

export const initialCategories = [
  {
    id: 'skin',
    name: 'Skin',
    description: 'Personalized skin care and rejuvenation.',
  },
  {
    id: 'laser',
    name: 'Laser',
    description: 'Professional laser treatment options.',
  },
  {
    id: 'aesthetic',
    name: 'Aesthetic',
    description: 'Personalized aesthetic care.',
  },
]

export const initialTreatments = [
  {
    id: 'treatment-skin',
    name: 'Skin Treatments',
    categoryId: 'skin',
    shortDescription: 'Personalized skin care treatments.',
    description: 'Explore personalized treatments designed around individual skin needs and goals.',
    image: '',
    status: 'Published',
    featured: true,
    order: 1,
  },
  {
    id: 'treatment-laser',
    name: 'Laser Treatments',
    categoryId: 'laser',
    shortDescription: 'Professional laser treatment options.',
    description: 'Discover professional laser treatment options and personalized consultations.',
    image: '',
    status: 'Published',
    featured: true,
    order: 2,
  },
  {
    id: 'treatment-aesthetic',
    name: 'Aesthetic Treatments',
    categoryId: 'aesthetic',
    shortDescription: 'Personalized aesthetic care.',
    description: 'Explore aesthetic care options centered around your individual needs.',
    image: '',
    status: 'Draft',
    featured: true,
    order: 3,
  },
]

function readData(key, fallback) {
  try {
    const saved = localStorage.getItem(key)

    if (!saved) {
      return fallback
    }

    const parsed = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function getCategories() {
  return readData(CATEGORIES_KEY, initialCategories)
}

export function getTreatments() {
  return readData(TREATMENTS_KEY, initialTreatments)
}

export function saveCategories(categories) {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories))
  notifyClinicUpdate()
}

export function saveTreatments(treatments) {
  localStorage.setItem(TREATMENTS_KEY, JSON.stringify(treatments))
  notifyClinicUpdate()
}

function notifyClinicUpdate() {
  window.dispatchEvent(new Event('clinic-data-updated'))
}

export function subscribeClinicData(callback) {
  window.addEventListener('clinic-data-updated', callback)
  window.addEventListener('storage', callback)

  return () => {
    window.removeEventListener('clinic-data-updated', callback)
    window.removeEventListener('storage', callback)
  }
}
