import { safeUrl } from '../lib/safe-url.js'
import TierList from './TierList.jsx'

// Petit composant interne (non exporté) pour le bloc image
function ImageBlock({ block }) {
  const src = safeUrl(block.url || '')
  // URL vide ou refusée par safeUrl : on n'affiche rien
  // (un <img src=""> déclencherait un avertissement React)
  if (!src) return null

  return (
    <figure>
      <img
        src={src}
        alt={block.caption || ''}
        style={{ width: (block.width || 100) + '%' }}
      />
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  )
}

export default function Block({ block }) {
  // Couleur et taille personnalisées : ajoutées seulement si elles existent
  const style = {}
  if (block.color) style.color = block.color
  if (block.size) style.fontSize = block.size + 'px'

  switch (block.type) {
    case 'heading':
      return <h2 style={style}>{block.text}</h2>
    case 'text':
      // pre-wrap : conserve les retours à la ligne tapés par l'auteur
      return <p style={{ ...style, whiteSpace: 'pre-wrap' }}>{block.text}</p>
    case 'image':
      return <ImageBlock block={block} />
    case 'tierlist':
      return <TierList block={block} />
    default:
      return null // type inconnu : on n'affiche rien
  }
}