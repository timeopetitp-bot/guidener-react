import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { getGuide } from '../lib/guide-store.js'
import GuidePage from '../components/GuidePage.jsx'

export default function GuideView() {
  const { id } = useParams() // lit ":id" dans l'adresse /guides/:gameSlug/:id

  // Trois états possibles pour "guide" :
  //   undefined = en cours de chargement, null = introuvable, objet = trouvé
  const [guide, setGuide] = useState(undefined)

  useEffect(() => {
    let cancelled = false
    getGuide(id).then((result) => {
      if (!cancelled) setGuide(result)
    })
    // Fonction de nettoyage : si on quitte la page (ou si l'id change) avant la
    // réponse, on ignore le résultat. Indispensable quand Supabase répondra
    // avec un délai.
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
        <Link to="/guides">← Back to guides</Link>
      </>
    )
  }
    return (
    <>
      <Link className="back-link" to={`/guides/${guide.game.slug}`}>
        ← {guide.game.name}
      </Link>
      <GuidePage guide={guide} />
    </>
  )
}