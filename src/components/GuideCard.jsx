import { Link } from 'react-router'

export default function GuideCard({ guide }) {
  return (
    <Link className="guide-card" to={`/guides/${guide.game.slug}/${guide.id}`}>
      <i className={'fas ' + guide.icon}></i>
      <span>{guide.title}</span>
    </Link>
  )
}