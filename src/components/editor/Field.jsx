// Un champ = un libellé + un contrôle (input, textarea ou select).
// "as" choisit la balise ; tout le reste (value, onChange, type, min, children…)
// est transmis tel quel au contrôle.
export default function Field({ label, as: Tag = 'input', ...props }) {
  return (
    <label className="editor-field">
      {label}
      <Tag {...props} />
    </label>
  )
}