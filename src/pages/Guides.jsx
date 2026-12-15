import { useState, useEffect } from 'react'
import { listGames, saveGuide } from '../lib/guide-store.js'

export default function Guides() {
  const [games, setGames] = useState([])

  // Au premier affichage : on charge la liste des jeux.
  // (Le callback d'un useEffect ne peut pas être "async" directement : on utilise .then)
  useEffect(() => {
    listGames().then(setGames)
  }, [])

  async function addTestGuide() {
    await saveGuide({
      id: crypto.randomUUID(),
      title: 'Test guide',
      game: { name: 'Elden Ring', slug: 'elden-ring' },
      category: { name: 'Strategy guides', slug: 'strategy-guides' },
      icon: 'fa-book',
      theme: {},
      blocks: [],
    })
    setGames(await listGames()) // on relit et on met l'état à jour : l'écran se rafraîchit
  }

  return (
    <section className="hero">
      <h1>Guides</h1>
      <button className="btn-guidener" type="button" onClick={addTestGuide}>
        Add a test guide
      </button>
      <ul>
        {games.map((game) => (
          <li key={game.slug}>
            {game.name} : {game.count}
          </li>
        ))}
      </ul>
    </section>
  )
}