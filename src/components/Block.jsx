import { safeUrl } from '../lib/safe-url.js'
import EditableText from './EditableText.jsx'
import TierList from './TierList.jsx'

// Petit composant interne (non exporté) pour le bloc image
function ImageBlock({ block }) {
  const src = safeUrl(block.url || '')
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

// editable : true dans l'éditeur. onChange(changes) : appelée avec ce qui a changé ({ text })
export default function Block({ block, editable = false, onChange }) {
  const style = {}
  if (block.color) style.color = block.color
  if (block.size) style.fontSize = block.size + 'px'

  switch (block.type) {
    case 'heading':
      return editable ? (
        <EditableText
          as="h2"
          singleLine
          style={style}
          value={block.text ?? ''}
          onChange={(text) => onChange({ text })}
        />
      ) : (
        <h2 style={style}>{block.text}</h2>
      )
    case 'text':
      return editable ? (
        <EditableText
          as="p"
          style={style}
          value={block.text ?? ''}
          onChange={(text) => onChange({ text })}
        />
      ) : (
        <p style={{ ...style, whiteSpace: 'pre-wrap' }}>{block.text}</p>
      )
    case 'image':
      return <ImageBlock block={block} />
    case 'tierlist':
      return <TierList block={block} />
    default:
      return null
  }
}