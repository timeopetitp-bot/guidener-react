import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { listGames } from '../lib/guide-store.js'
import { addTestGuides } from '../lib/test-data.js'

export default function Guides() {
  // undefined = en cours de chargement, sinon le tableau des jeux
  const [games, setGames] = useState(undefined)

  useEffect(() => {
    listGames().then(setGames)
  }, [])

  async function handleAddTestGuides() {
    await addTestGuides()
    setGames(await listGames())
  }

  // On prépare ce qu'on va afficher selon l'état (loading / vide / liste)
  let content
  if (games === undefined) {
    content = <p>Loading…</p>
  } else if (games.length === 0) {
    content = <p>No guides yet.</p>
  } else {
    content = (
      <div className="game-grid">
        {games.map((game) => (
          <Link className="game-card" to={`/guides/${game.slug}`} key={game.slug}>
            <strong>{game.name}</strong>
            <span>
              {game.count} {game.count > 1 ? 'guides' : 'guide'}
            </span>
          </Link>
        ))}
      </div>
    )
  }

  return (
    <>
      <section className="hero">
        <h1>Guides</h1>
        <p>Pick a game to browse its guides.</p>
        <Link className="btn-guidener mr-2" to="/editor">+ New guide</Link>
        {/* Ce bouton n'existe qu'avec "npm run dev" (jamais en production) */}
        {import.meta.env.DEV && (
          <button className="btn-guidener" type="button" onClick={handleAddTestGuides}>
            Add test guides (dev only)
          </button>
        )}
      </section>
      {content}
    </>
  )
}