import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { getGuide } from '../lib/guide-store.js'
import GuidePage from '../components/GuidePage.jsx'

export default function GuideView() {
  const { id } = useParams()

  // undefined = chargement, null = introuvable, objet = trouvé
  const [guide, setGuide] = useState(undefined)

  useEffect(() => {
    let cancelled = false
    getGuide(id).then((result) => {
      if (!cancelled) setGuide(result)
    })
    return () => {
      cancelled = true
    }
  }, [id])

  // Titre de l'onglet du navigateur
  useEffect(() => {
    if (guide) document.title = `Guidener - ${guide.title}`
    return () => {
      document.title = 'Guidener'
    }
  }, [guide])

  if (guide === undefined) return <p>Loading…</p>
  if (guide === null) {
    return (
      <>
        <p>Guide not found.</p>
        <Link className="back-link" to="/guides">← Back to guides</Link>
      </>
    )
  }

  return (
    <>
      <Link className="back-link" to={`/guides/${guide.game.slug}`}>
        ← {guide.game.name}
      </Link>
      <Link className="back-link ml-3" to={`/editor/${guide.id}`}>
        Edit this guide
      </Link>
      <GuidePage guide={guide} />
    </>
  )
}