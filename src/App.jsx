import { Routes, Route } from 'react-router'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Guides from './pages/Guides.jsx'
import GameGuides from './pages/GameGuides.jsx'
import GuideView from './pages/GuideView.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Editor from './pages/Editor.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="guides" element={<Guides />} />
        <Route path="guides/:gameSlug" element={<GameGuides />} />
        <Route path="guides/:gameSlug/:id" element={<GuideView />} />
        <Route path="editor/:id?" element={<Editor />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
      </Route>
    </Routes>
  )
}