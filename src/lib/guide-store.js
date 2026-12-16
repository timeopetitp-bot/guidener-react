const STORAGE_KEY = 'guidener_guides'
const MAX_IMAGE_WIDTH = 1200

// Icônes proposées dans l'éditeur (clé = classe Font Awesome, valeur = nom affiché)
export const GUIDE_ICONS = {
  'fa-book': 'Book',
  'fa-gamepad': 'Gamepad',
  'fa-chess': 'Chess',
  'fa-users': 'Units',
  'fa-shield-alt': 'Shield',
  'fa-skull': 'Skull',
  'fa-star': 'Star',
  'fa-fire': 'Fire',
  'fa-map': 'Map',
  'fa-hammer': 'Hammer',
  'fa-dragon': 'Dragon',
  'fa-hat-wizard': 'Wizard',
}

// "Elden Ring !" -> "elden-ring"
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // retire les accents
    .replace(/[^a-z0-9]+/g, '-') // tout le reste devient un tiret
    .replace(/^-+|-+$/g, '') // pas de tiret au début ou à la fin
}

// Met un guide (même ancien) au format actuel. Fonction PRIVÉE : pas de "export".
function normalizeGuide(raw) {
  const guide = { ...raw }

  if (typeof guide.game === 'string') {
    guide.game = { name: guide.game, slug: slugify(guide.game) }
  }
  if (!guide.game || !guide.game.slug) {
    guide.game = { name: 'Other', slug: 'other' }
  }
  if (!guide.category || !guide.category.slug) {
    guide.category = { name: 'General', slug: 'general' }
  }
  if (!GUIDE_ICONS[guide.icon]) {
    guide.icon = 'fa-book'
  }
    guide.blocks = (guide.blocks || []).map((block) =>
    block.id ? block : { ...block, id: crypto.randomUUID() },
  )
  return guide
}

function readAll() {
  try {
    const guides = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    return guides.map(normalizeGuide)
  } catch {
    return []
  }
}

function writeAll(guides) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(guides))
}

// Liste les jeux (ou les types) distincts, avec le nombre de guides de chacun.
// key vaut 'game' ou 'category'.
function distinctRefs(guides, key) {
  const map = new Map()
  guides.forEach((g) => {
    const ref = g[key]
    if (!ref.slug) return
    const entry = map.get(ref.slug) || { name: ref.name, slug: ref.slug, count: 0 }
    entry.count++
    map.set(ref.slug, entry)
  })
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

// Fonctions "async" : avec Supabase, seul leur intérieur changera.
export async function listGuides() {
  return readAll()
}

export async function listGames() {
  return distinctRefs(readAll(), 'game')
}

export async function listCategories() {
  return distinctRefs(readAll(), 'category')
}

export async function listGuidesByGame(gameSlug) {
  return readAll().filter((g) => g.game.slug === gameSlug)
}

export async function getGuide(id) {
  return readAll().find((g) => g.id === id) || null
}

export async function saveGuide(guide) {
  const guides = readAll()
  const index = guides.findIndex((g) => g.id === guide.id)
  guide.updatedAt = new Date().toISOString()
  if (index === -1) {
    guides.push(guide)
  } else {
    guides[index] = guide
  }
  writeAll(guides)
  return guide
}

export async function deleteGuide(id) {
  writeAll(readAll().filter((g) => g.id !== id))
}

// Transforme un File en élément <img> chargé en mémoire
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('This file is not a valid image.'))
    }
    img.src = url
  })
}

// Réduit l'image puis renvoie une data URL.
// Avec Supabase : on enverra le fichier au stockage et on renverra son URL.
export async function uploadImage(file) {
  if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
    throw new Error('Only PNG, JPEG, WebP and GIF images are supported.')
  }
  const img = await loadImage(file)

  const scale = Math.min(1, MAX_IMAGE_WIDTH / img.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)

  const webp = canvas.toDataURL('image/webp', 0.85)
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85)
}