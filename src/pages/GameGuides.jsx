import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { listGuidesByGame } from '../lib/guide-store.js'
import GuideCard from '../components/GuideCard.jsx'

// Fonction "pure" hors du composant : elle regroupe les guides par type.
// Même logique que dans guide-browser.js (une Map : slug du type -> groupe).
function groupByCategory(guides) {
  const groups = new Map()
  guides.forEach((guide) => {
    const { slug, name } = guide.category
    if (!groups.has(slug)) {
      groups.set(slug, { slug, name, guides: [] })
    }
    groups.get(slug).guides.push(guide)
  })
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export default function GameGuides() {
  const { gameSlug } = useParams()
  const [guides, setGuides] = useState(undefined) // undefined = chargement

  useEffect(() => {
    let cancelled = false
    listGuidesByGame(gameSlug).then((result) => {
      if (!cancelled) setGuides(result)
    })
    return () => {
      cancelled = true
    }
  }, [gameSlug])

  if (guides === undefined) return <p>Loading…</p>

  if (guides.length === 0) {
    return (
      <>
        <p>No guides for this game.</p>
        <Link className="back-link" to="/guides">← All games</Link>
      </>
    )
  }

  const groups = groupByCategory(guides) // calculé à chaque affichage, pas besoin d'état

  return (
    <>
      <Link className="back-link" to="/guides">← All games</Link>
      <h1>{guides[0].game.name}</h1>
      {groups.map((group) => (
        <section key={group.slug}>
          <h2 className="category-title">{group.name}</h2>
          <div className="guide-grid">
            {group.guides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}