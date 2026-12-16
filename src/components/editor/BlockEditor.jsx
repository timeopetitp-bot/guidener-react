import Field from './Field.jsx'

// onChange(changes) : fusionne "changes" dans le bloc (le parent s'en occupe)
export default function BlockEditor({ block, index, total, onChange, onMove, onRemove }) {
  const tiers = block.tiers || []

  // Mises à jour des rangs : on fabrique un NOUVEAU tableau, jamais de modification sur place
  function updateTier(tierIndex, changes) {
    onChange({
      tiers: tiers.map((tier, i) => (i === tierIndex ? { ...tier, ...changes } : tier)),
    })
  }
  function removeTier(tierIndex) {
    onChange({ tiers: tiers.filter((_, i) => i !== tierIndex) })
  }
  function addTier() {
    onChange({ tiers: [...tiers, { label: 'New', color: '#9aa0ab', items: [] }] })
  }

  return (
    <div className="block-card">
      <div className="block-head">
        <strong>{block.type}</strong>
        <button className="btn-small" type="button" disabled={index === 0}
          onClick={() => onMove(-1)} aria-label="Move up">↑</button>
        <button className="btn-small" type="button" disabled={index === total - 1}
          onClick={() => onMove(1)} aria-label="Move down">↓</button>
        <button className="btn-small" type="button"
          onClick={onRemove} aria-label="Delete block">✕</button>
      </div>

      {(block.type === 'heading' || block.type === 'text') && (
        <>
          <Field
            label="Text"
            as={block.type === 'text' ? 'textarea' : 'input'}
            value={block.text ?? ''}
            onChange={(e) => onChange({ text: e.target.value })}
          />
          <Field
            label="Color"
            type="color"
            value={block.color || '#e6e8ec'}
            onChange={(e) => onChange({ color: e.target.value })}
          />
          <Field
            label="Size (px)"
            type="number"
            min="8"
            max="80"
            value={block.size ?? ''}
            onChange={(e) => onChange({ size: Number(e.target.value) || undefined })}
          />
        </>
      )}

      {block.type === 'image' && (
        <>
          {(block.url || '').startsWith('data:') ? (
            <p className="editor-note">Pasted image (stored inside this guide).</p>
          ) : (
            <Field
              label="Image URL (https://...)"
              value={block.url ?? ''}
              onChange={(e) => onChange({ url: e.target.value })}
            />
          )}
          <Field
            label="Caption"
            value={block.caption ?? ''}
            onChange={(e) => onChange({ caption: e.target.value })}
          />
          <Field
            label="Width (%)"
            type="range"
            min="10"
            max="100"
            value={block.width ?? 100}
            onChange={(e) => onChange({ width: Number(e.target.value) })}
          />
        </>
      )}

      {block.type === 'tierlist' && (
        <>
          {tiers.map((tier, tierIndex) => (
            <div className="block-card" key={tierIndex}>
              <div className="block-head">
                <strong>Tier {tier.label || '?'}</strong>
                <button className="btn-small" type="button"
                  onClick={() => removeTier(tierIndex)} aria-label="Delete tier">✕</button>
              </div>
              <Field
                label="Label"
                value={tier.label ?? ''}
                onChange={(e) => updateTier(tierIndex, { label: e.target.value })}
              />
              <Field
                label="Color"
                type="color"
                value={tier.color || '#9aa0ab'}
                onChange={(e) => updateTier(tierIndex, { color: e.target.value })}
              />
              <Field
                label="Items (one per line)"
                as="textarea"
                value={(tier.items || []).join('\n')}
                onChange={(e) => updateTier(tierIndex, { items: e.target.value.split('\n') })}
              />
            </div>
          ))}
          <button className="btn-small" type="button" onClick={addTier}>
            + Add tier
          </button>
        </>
      )}
    </div>
  )
}