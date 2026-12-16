import { useRef, useLayoutEffect } from 'react'

// Un élément de texte modifiable directement dans la page.
//  - as : la balise à utiliser ('h1', 'h2', 'p'…)
//  - value / onChange : le texte et la fonction appelée à chaque frappe
//  - singleLine : true pour un titre (la touche Entrée est bloquée)
export default function EditableText({
  as: Tag = 'p',
  value,
  onChange,
  singleLine = false,
  style,
  ...props
}) {
  const ref = useRef(null) // donnera accès à l'élément réel de la page

  // Quand "value" change (par exemple depuis le champ de gauche), on réécrit le texte
  // affiché... SAUF si l'utilisateur est en train de taper dedans : le texte est déjà
  // à jour, et le réécrire ferait sauter le curseur.
  // useLayoutEffect s'exécute avant l'affichage, donc pas de "clignotement" au départ.
  useLayoutEffect(() => {
    const el = ref.current
    if (el && document.activeElement !== el) {
      el.textContent = value
    }
  }, [value])

  function handleInput(e) {
    // innerText respecte les retours à la ligne. On remplace les espaces insécables
    // (U+00A0) que le navigateur peut insérer par de vrais espaces.
    let text = e.currentTarget.innerText.replace(/\u00A0/g, ' ')
    if (singleLine) text = text.replace(/\n/g, ' ')
    onChange(text)
  }

  function handleKeyDown(e) {
    if (singleLine && e.key === 'Enter') e.preventDefault()
  }

  return (
    <Tag
      ref={ref}
      contentEditable="plaintext-only" // texte brut uniquement : un collage Word ne ramène aucune mise en forme
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      style={{ whiteSpace: 'pre-wrap', ...style }}
      {...props}
    />
  )
}