import { safeUrl } from '../lib/safe-url.js'
import Block from './Block.jsx'
import EditableText from './EditableText.jsx'

// Garde uniquement les fichiers image d'une liste de fichiers
function imageFilesOf(fileList) {
  return [...fileList].filter((file) => file.type.startsWith('image/'))
}

// Retrouve l'identifiant du bloc qui contient l'élément visé (ou null s'il n'y en a pas)
function blockIdOf(target) {
  const el = target instanceof Element ? target.closest('[data-block-id]') : null
  return el ? el.dataset.blockId : null // data-block-id devient dataset.blockId
}

// editable, onTitleChange, onBlockChange, onInsertImages : utilisés par l'éditeur.
// La page de lecture appelle simplement <GuidePage guide={guide} />.
export default function GuidePage({
  guide,
  editable = false,
  onTitleChange,
  onBlockChange,
  onInsertImages,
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

  function handlePaste(e) {
    if (!onInsertImages) return
    const files = imageFilesOf(e.clipboardData.files)
    // Pas d'image, ou du texte présent dans le presse-papiers (par exemple copié depuis
    // Excel, qui ajoute aussi une image) : on laisse le collage normal faire son travail.
    if (files.length === 0 || e.clipboardData.getData('text/plain').trim()) return
    e.preventDefault() // on annule le collage normal : c'est nous qui gérons l'image
    onInsertImages(files, blockIdOf(e.target))
  }

  function handleDragOver(e) {
    // Sans preventDefault, le navigateur interdit le "drop". On ne l'autorise que pour des
    // fichiers, pour ne pas gêner le déplacement de texte.
    if (onInsertImages && e.dataTransfer.types.includes('Files')) e.preventDefault()
  }

  function handleDrop(e) {
    if (!onInsertImages) return
    const files = imageFilesOf(e.dataTransfer.files)
    if (files.length === 0) return
    e.preventDefault() // sinon le navigateur ouvrirait l'image dans l'onglet
    onInsertImages(files, blockIdOf(e.target))
  }

  return (
    <article
      className="guide-page"
      style={style}
      tabIndex={editable ? 0 : undefined} // cliquer dans le vide donne le focus : on peut coller
      onPaste={handlePaste}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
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
        <div className="guide-block" data-block-id={block.id} key={block.id ?? index}>
          <Block
            block={block}
            editable={editable}
            onChange={(changes) => onBlockChange(block.id, changes)}
          />
        </div>
      ))}
    </article>
  )
}