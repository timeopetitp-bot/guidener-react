import { useState, useEffect } from 'react'
import { Outlet } from 'react-router'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function Layout() {
  // État : "le menu est-il réduit ?". La fonction passée à useState ne s'exécute
  // qu'au premier affichage et relit la valeur mémorisée.
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('sidebarCollapsed') === 'true'
  )

  // Effet : à chaque changement de "collapsed", on synchronise avec ce qui est
  // HORS de React (la classe sur <body>, que ton CSS utilise, et le localStorage).
  useEffect(() => {
    document.body.classList.toggle('sidebar-collapsed', collapsed)
    localStorage.setItem('sidebarCollapsed', collapsed)
  }, [collapsed])

  return (
    <>
      <header>
        <Sidebar onToggle={() => setCollapsed(c => !c)} />
        <Topbar />
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}