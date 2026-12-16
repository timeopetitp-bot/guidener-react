import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { getGuide } from '../lib/guide-store.js'
import { newGuide } from '../lib/guide-model.js'
import EditorForm from '../components/editor/EditorForm.jsx'

export default function Editor() {
  const { id } = useParams() // undefined sur /editor (nouveau guide)
  // undefined = chargement, null = introuvable, objet = guide à éditer
  const [initialGuide, setInitialGuide] = useState(undefined)

  useEffect(() => {
    let cancelled = false
    const loading = id ? getGuide(id) : Promise.resolve(newGuide())
    loading.then((result) => {
      if (!cancelled) setInitialGuide(result)
    })
    return () => {
      cancelled = true
    }
  }, [id])

  if (initialGuide === undefined) return <p>Loading…</p>
  if (initialGuide === null) {
    return (
      <>
        <p>Guide not found.</p>
        <Link className="back-link" to="/guides">← Back to guides</Link>
      </>
    )
  }

  // "key" : si l'id du guide change, React détruit puis recrée tout le formulaire,
  // donc l'état repart de zéro. C'est la façon propre de "réinitialiser" un composant.
  return <EditorForm key={initialGuide.id} initialGuide={initialGuide} />
}