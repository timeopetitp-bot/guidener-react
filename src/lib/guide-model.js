import { slugify } from './guide-store.js'

export const DEFAULT_THEME = {
  background: '#1a1d24',
  backgroundImage: '',
  textColor: '#e6e8ec',
  accentColor: '#b3262e',
  fontSize: 16,
}

export function newGuide() {
  return {
    id: crypto.randomUUID(),
    title: '',
    game: { name: '', slug: '' },
    category: { name: '', slug: '' },
    icon: 'fa-book',
    theme: { ...DEFAULT_THEME },
    blocks: [],
  }
}

// Fabrique un bloc vide du type demandé, avec un identifiant stable
export function createBlock(type) {
  const id = crypto.randomUUID()
  switch (type) {
    case 'heading':
      return { id, type, text: 'New heading', color: '', size: 28 }
    case 'text':
      return { id, type, text: '', color: '', size: 16 }
    case 'image':
      return { id, type, url: '', caption: '', width: 100 }
    case 'tierlist':
      return {
        id,
        type,
        tiers: [
          { label: 'S', color: '#ff7f7f', items: [] },
          { label: 'A', color: '#ffbf7f', items: [] },
          { label: 'B', color: '#ffdf7f', items: [] },
        ],
      }
    default:
      return null
  }
}

// À l'enregistrement : nettoie le nom, recalcule le slug, et réutilise l'orthographe
// d'un jeu/type déjà existant ("elden ring" devient "Elden Ring").
export function finalizeRef(ref, known) {
  const name = ref.name.trim()
  const slug = slugify(name)
  const existing = known.find((k) => k.slug === slug)
  return existing ? { name: existing.name, slug: existing.slug } : { name, slug }
}

// À l'enregistrement : retire les lignes vides des tier lists
export function cleanBlock(block) {
  if (block.type !== 'tierlist') return block
  return {
    ...block,
    tiers: block.tiers.map((tier) => ({
      ...tier,
      items: tier.items.map((item) => item.trim()).filter(Boolean),
    })),
  }
}