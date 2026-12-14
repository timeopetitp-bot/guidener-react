import { NavLink } from 'react-router'
import logo from '../assets/guidener_logo_refait-removebg-preview.png'

// Les liens sont décrits comme des DONNÉES, puis transformés en éléments avec map.
const links = [
  { to: '/', label: 'Home', icon: 'fa-home', end: true },
  { to: '/guides', label: 'Guides', icon: 'fa-book' },
  { to: '/about', label: 'About', icon: 'fa-info-circle' },
  { to: '/contact', label: 'Contact', icon: 'fa-envelope' },
]

export default function Sidebar({ onToggle }) {
  return (
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-header">
        <NavLink className="sidebar-brand" to="/">
          <img src={logo} alt="guidener logo" className="logo" />
        </NavLink>
        <button
          className="sidebar-toggle"
          type="button"
          aria-label="Collapse or expand the menu"
          onClick={onToggle}
        >
          <i className="fas fa-bars"></i>
        </button>
      </div>
      <ul className="nav flex-column">
        {links.map(link => (
          <li className="nav-item" key={link.to}>
            <NavLink className="nav-link" to={link.to} end={link.end}>
              <i className={'fas ' + link.icon}></i>
              <span className="label">{link.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  )
}