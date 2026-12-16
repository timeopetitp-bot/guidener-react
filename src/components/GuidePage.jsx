import { safeUrl } from '../lib/safe-url.js'
import Block from './Block.jsx'
import EditableText from './EditableText.jsx'

// editable, onTitleChange, onBlockChange : utilisés uniquement par l'éditeur.
// La page de lecture appelle simplement <GuidePage guide={guide} />.
export default function GuidePage({
  guide,
  editable = false,
  onTitleChange,
  onBlockChange,
}) {
  const theme = guide.theme || {}
  const blocks = guide.blocks || []
  const bgUrl = safeUrl(theme.backgroundImage || '')

  const style = {
    backgroundColor: theme.background,
    backgroundImage: bgUrl ? `url("${bgUrl}")` : undefined,
    color: theme.textColor,
    fontSize: (theme.fontSize || 16) + 'px',
    '--guide-accent': theme.accentColor || '#b3262e',
  }

  return (
    <article className="guide-page" style={style}>
      {guide.game?.name && (
        <p className="guide-meta">
          {guide.game.name}
          {guide.category?.name && ` · ${guide.category.name}`}
        </p>
      )}

      {editable ? (
        <EditableText as="h1" singleLine value={guide.title} onChange={onTitleChange} />
      ) : (
        <h1>{guide.title || 'Untitled guide'}</h1>
      )}

      {blocks.map((block, index) => (
        <Block
          key={block.id ?? index}
          block={block}
          editable={editable}
          onChange={(changes) => onBlockChange(block.id, changes)}
        />
      ))}
    </article>
  )
}