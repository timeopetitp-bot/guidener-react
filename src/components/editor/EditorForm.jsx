import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  GUIDE_ICONS,
  listGames,
  listCategories,
  saveGuide,
  slugify,
  uploadImage,
} from '../../lib/guide-store.js'
import { DEFAULT_THEME, createBlock, finalizeRef, cleanBlock } from '../../lib/guide-model.js'
import GuidePage from '../GuidePage.jsx'
import Field from './Field.jsx'
import BlockEditor from './BlockEditor.jsx'

const BLOCK_TYPES = [
  ['heading', '+ Heading'],
  ['text', '+ Text'],
  ['image', '+ Image'],
  ['tierlist', '+ Tier list'],
]

export default function EditorForm({ initialGuide }) {
  const { id: routeId } = useParams() // undefined tant que le guide n'est pas enregistré
  const navigate = useNavigate()

  // L'état unique : le guide en cours d'édition.
  // La fonction passée à useState ne s'exécute qu'au premier affichage.
  const [guide, setGuide] = useState(() => ({
    ...initialGuide,
    theme: { ...DEFAULT_THEME, ...initialGuide.theme },
  }))
  const [status, setStatus] = useState(null) // null | { kind: 'error' | 'saved', text? }
  const [knownGames, setKnownGames] = useState([])
  const [knownCategories, setKnownCategories] = useState([])
  const fileInput = useRef(null) // le <input type="file"> caché du bouton "+ Upload image"

  // Suggestions : les jeux et types déjà utilisés par d'autres guides
  useEffect(() => {
    let cancelled = false
    Promise.all([listGames(), listCategories()]).then(([games, categories]) => {
      if (cancelled) return
      setKnownGames(games)
      setKnownCategories(categories)
    })
    return () => {
      cancelled = true
    }
  }, [])

  /* ---------- Modifications du guide ---------- */

  // Toute modification passe par change() : elle met à jour le guide ET efface
  // le message ("Saved!" n'est plus vrai dès qu'on modifie quelque chose).
  // "updater" est une fonction (ancien guide) => nouveau guide.
  function change(updater) {
    setGuide(updater)
    setStatus(null)
  }

  function updateGuide(changes) {
    change((g) => ({ ...g, ...changes }))
  }

  function updateTheme(changes) {
    change((g) => ({ ...g, theme: { ...g.theme, ...changes } }))
  }

  function updateBlock(id, changes) {
    change((g) => ({
      ...g,
      blocks: g.blocks.map((b) => (b.id === id ? { ...b, ...changes } : b)),
    }))
  }

  function addBlock(type) {
    change((g) => ({ ...g, blocks: [...g.blocks, createBlock(type)] }))
  }

  function removeBlock(id) {
    change((g) => ({ ...g, blocks: g.blocks.filter((b) => b.id !== id) }))
  }

  function moveBlock(id, delta) {
    change((g) => {
      const index = g.blocks.findIndex((b) => b.id === id)
      const target = index + delta
      if (index === -1 || target < 0 || target >= g.blocks.length) return g
      const blocks = [...g.blocks]
      const [moved] = blocks.splice(index, 1) // on retire le bloc...
      blocks.splice(target, 0, moved) // ...et on le remet à sa nouvelle place
      return { ...g, blocks }
    })
  }

  // Insère des images (collées, déposées ou choisies) juste après le bloc "afterBlockId",
  // ou à la fin si c'est null. uploadImage les réduit d'abord : c'est asynchrone.
  async function insertImages(files, afterBlockId) {
    let newBlocks
    try {
      const urls = await Promise.all(files.map((file) => uploadImage(file)))
      newBlocks = urls.map((url) => ({ ...createBlock('image'), url }))
    } catch (error) {
      setStatus({ kind: 'error', text: error.message })
      return
    }
    // Pendant l'attente, le guide a pu changer : on part donc de l'état LE PLUS RÉCENT (g)
    change((g) => {
      const index = g.blocks.findIndex((b) => b.id === afterBlockId)
      const position = index === -1 ? g.blocks.length : index + 1
      const next = [...g.blocks]
      next.splice(position, 0, ...newBlocks)
      return { ...g, blocks: next }
    })
  }

  /* ---------- Enregistrement ---------- */

  async function handleSave() {
    const title = guide.title.trim()
    const game = finalizeRef(guide.game, knownGames)
    const category = finalizeRef(guide.category, knownCategories)

    if (!title || !game.slug || !category.slug) {
      setStatus({
        kind: 'error',
        text: 'Please fill in the title, the game and the guide type (use letters or numbers).',
      })
      return
    }

    const cleaned = { ...guide, title, game, category, blocks: guide.blocks.map(cleanBlock) }

    try {
      await saveGuide(cleaned)
    } catch {
      // En général : le localStorage est plein (environ 5 Mo)
      setStatus({ kind: 'error', text: 'Could not save: storage is full.' })
      return
    }

    setGuide(cleaned)
    setStatus({ kind: 'saved' })
    // Premier enregistrement : l'adresse devient /editor/<id> (un F5 rouvre ce guide)
    if (!routeId) navigate(`/editor/${cleaned.id}`, { replace: true })
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 m-0">Guide editor</h1>
        <div>
          {status?.kind === 'error' && <span className="editor-error">{status.text}</span>}
          {status?.kind === 'saved' && (
            <span className="mr-3">
              Saved! <Link to={`/guides/${guide.game.slug}/${guide.id}`}>View guide</Link>
            </span>
          )}
          <button className="btn-guidener" type="button" onClick={handleSave}>
            Save guide
          </button>
        </div>
      </div>

      <div className="editor-layout">
        <div className="editor-panel">
          <h3 className="editor-section">Guide settings</h3>
          <Field
            label="Title"
            value={guide.title}
            onChange={(e) => updateGuide({ title: e.target.value })}
          />
          <Field
            label="Game (pick one or type a new one)"
            list="gamesList"
            autoComplete="off"
            value={guide.game.name}
            onChange={(e) =>
              updateGuide({ game: { name: e.target.value, slug: slugify(e.target.value) } })
            }
          />
          <Field
            label="Guide type (pick one or type a new one)"
            list="categoriesList"
            autoComplete="off"
            value={guide.category.name}
            onChange={(e) =>
              updateGuide({ category: { name: e.target.value, slug: slugify(e.target.value) } })
            }
          />
          <Field
            label="Icon"
            as="select"
            value={guide.icon}
            onChange={(e) => updateGuide({ icon: e.target.value })}
          >
            {Object.entries(GUIDE_ICONS).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </Field>
          <Field
            label="Background color"
            type="color"
            value={guide.theme.background}
            onChange={(e) => updateTheme({ background: e.target.value })}
          />
          <Field
            label="Background image URL"
            value={guide.theme.backgroundImage}
            onChange={(e) => updateTheme({ backgroundImage: e.target.value })}
          />
          <Field
            label="Text color"
            type="color"
            value={guide.theme.textColor}
            onChange={(e) => updateTheme({ textColor: e.target.value })}
          />
          <Field
            label="Accent color"
            type="color"
            value={guide.theme.accentColor}
            onChange={(e) => updateTheme({ accentColor: e.target.value })}
          />
          <Field
            label="Base font size (px)"
            type="number"
            min="12"
            max="28"
            value={guide.theme.fontSize}
            onChange={(e) => updateTheme({ fontSize: Number(e.target.value) || '' })}
          />

          <h3 className="editor-section">Content</h3>
          {guide.blocks.map((block, index) => (
            <BlockEditor
              key={block.id}
              block={block}
              index={index}
              total={guide.blocks.length}
              onChange={(changes) => updateBlock(block.id, changes)}
              onMove={(delta) => moveBlock(block.id, delta)}
              onRemove={() => removeBlock(block.id)}
            />
          ))}
          <div className="add-bar">
            {BLOCK_TYPES.map(([type, label]) => (
              <button key={type} className="btn-small" type="button" onClick={() => addBlock(type)}>
                {label}
              </button>
            ))}
                        <button
              className="btn-small"
              type="button"
              onClick={() => fileInput.current.click()}
            >
              + Upload image
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              hidden
              onChange={(e) => {
                insertImages([...e.target.files], null) // on copie la liste d'abord...
                e.target.value = '' // ...puis on vide le champ, pour pouvoir re-choisir le même fichier
              }}
            />
          </div>
        </div>

        <GuidePage
          guide={guide}
          editable
          onTitleChange={(title) => updateGuide({ title })}
          onBlockChange={updateBlock}
          onInsertImages={insertImages}
        />
      </div>

      <datalist id="gamesList">
        {knownGames.map((g) => (
          <option key={g.slug} value={g.name} />
        ))}
      </datalist>
      <datalist id="categoriesList">
        {knownCategories.map((c) => (
          <option key={c.slug} value={c.name} />
        ))}
      </datalist>
    </>
  )
}