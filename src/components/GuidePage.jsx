import { safeUrl } from '../lib/safe-url.js'
import Block from './Block.jsx'

export default function GuidePage({ guide }) {
  const theme = guide.theme || {}
  const blocks = guide.blocks || []
  const bgUrl = safeUrl(theme.backgroundImage || '')

  // En React, "style" est un objet : propriétés en camelCase (backgroundColor, pas background-color)
  const style = {
    backgroundColor: theme.background,
    backgroundImage: bgUrl ? `url("${bgUrl}")` : undefined,
    color: theme.textColor,
    fontSize: (theme.fontSize || 16) + 'px',
    '--guide-accent': theme.accentColor || '#b3262e', // variable CSS, lue par le CSS
  }

  return (
    <article className="guide-page" style={style}>
      {guide.game?.name && (
        <p className="guide-meta">
          {guide.game.name}
          {guide.category?.name && ` · ${guide.category.name}`}
        </p>
      )}
      <h1>{guide.title || 'Untitled guide'}</h1>
      {blocks.map((block, index) => (
        <Block key={block.id ?? index} block={block} />
      ))}
    </article>
  )
}