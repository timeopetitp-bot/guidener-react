import { saveGuide, slugify } from './guide-store.js'

// Transforme "Elden Ring" en { name: 'Elden Ring', slug: 'elden-ring' }
function ref(name) {
  return { name, slug: slugify(name) }
}

// [jeu, type de guide, icône, titre]
const SAMPLES = [
  ['Elden Ring', 'Gameplay guides', 'fa-gamepad', 'Combat basics'],
  ['Elden Ring', 'Gameplay guides', 'fa-map', 'Exploring Limgrave'],
  ['Elden Ring', 'Strategy guides', 'fa-chess', 'Boss strategy'],
  ['Elden Ring', 'Build guides', 'fa-hammer', 'Weapon tier list'],
  ['Dota 2', 'Strategy guides', 'fa-chess', 'Laning phase'],
  ['Dota 2', 'Unit guides', 'fa-users', 'Hero tier list'],
  ['Hades', 'Gameplay guides', 'fa-fire', 'First escape'],
]

export async function addTestGuides() {
  // Destructuration dans la boucle : chaque ligne du tableau est "déballée" en 4 variables
  for (const [game, category, icon, title] of SAMPLES) {
    await saveGuide({
      id: crypto.randomUUID(),
      title,
      game: ref(game),
      category: ref(category),
      icon,
      theme: {
        background: '#1a1d24',
        backgroundImage: '',
        textColor: '#e6e8ec',
        accentColor: '#b3262e',
        fontSize: 16,
      },
      blocks: [
        { type: 'heading', text: title, color: '', size: 28 },
        { type: 'text', text: 'Sample content for ' + game + '.', color: '', size: 16 },
      ],
    })
  }
}