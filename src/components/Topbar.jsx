import { Link } from 'react-router'

export default function Topbar() {
  return (
    <div className="topbar">
      <button className="topbar-search" type="button" aria-label="Search Guidener">
        <i className="fas fa-search"></i>
        <span>Search Guidener</span>
      </button>
      <Link className="topbar-signin" to="/login">
        <i className="far fa-user"></i>
        <span>Sign In</span>
      </Link>
    </div>
  )
}