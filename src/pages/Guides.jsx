import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { listGuides, saveGuide } from '../lib/guide-store.js'

// Défini HORS du composant : il n'est pas recréé à chaque affichage
const TEST_GUIDE = {
  title: 'Test guide with blocks',
  game: { name: 'Elden Ring', slug: 'elden-ring' },
  category: { name: 'Strategy guides', slug: 'strategy-guides' },
  icon: 'fa-book',
  theme: {
    background: '#1a1d24',
    backgroundImage: '',
    textColor: '#e6e8ec',
    accentColor: '#b3262e',
    fontSize: 16,
  },
  blocks: [
    { type: 'heading', text: 'Getting started', color: '', size: 28 },
    { type: 'text', text: 'First line.\nSecond line, after a line break.', color: '', size: 16 },
    { type: 'image', url: 'https://picsum.photos/id/237/600/300', caption: 'A test image', width: 60 },
    {
      type: 'tierlist',
      tiers: [
        { label: 'S', color: '#ff7f7f', items: ['Sword', 'Bow'] },
        { label: 'A', color: '#ffbf7f', items: ['Shield'] },
        { label: 'B', color: '#ffdf7f', items: [] },
      ],
    },
  ],
}

export default function Guides() {
  const [guides, setGuides] = useState([])

  useEffect(() => {
    listGuides().then(setGuides)
  }, [])

  async function addTestGuide() {
    await saveGuide({ id: crypto.randomUUID(), ...TEST_GUIDE })
    setGuides(await listGuides())
  }

  return (
    <section className="hero">
      <h1>Guides</h1>
      <button className="btn-guidener" type="button" onClick={addTestGuide}>
        Add a test guide
      </button>
      <ul>
        {guides.map((g) => (
          <li key={g.id}>
            <Link to={`/guides/${g.game.slug}/${g.id}`}>{g.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}