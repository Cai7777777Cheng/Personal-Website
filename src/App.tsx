import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AboutPrompt } from './components/AboutPrompt.tsx'
import { Nav } from './components/Nav.tsx'
import { About } from './pages/About.tsx'
import { Home } from './pages/Home.tsx'
import { Legal } from './pages/Legal.tsx'
import { Missing } from './pages/Missing.tsx'

function ScrollWithRoute() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    document.title = pathname.startsWith('/terms')
      ? 'Terms & Privacy — Portfolio'
      : pathname.startsWith('/about')
        ? 'About — Portfolio'
        : 'Portfolio'
    const root = document.documentElement
    const previous = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    const id = hash.replace('#', '')
    if (id) {
      document.getElementById(id)?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
    root.style.scrollBehavior = previous
  }, [pathname, hash])

  return null
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [unlocked, setUnlocked] = useState(false)
  const [promptOpen, setPromptOpen] = useState(location.pathname === '/about')
  const locationKeyRef = useRef(location.key)
  // Set only for the navigation that follows a correct password, so that
  // arrival does not immediately lock the page again.
  const skipNextAboutLock = useRef(false)

  useLayoutEffect(() => {
    if (locationKeyRef.current === location.key) return
    locationKeyRef.current = location.key

    if (location.pathname !== '/about') {
      setUnlocked(false)
      setPromptOpen(false)
      return
    }

    if (skipNextAboutLock.current) {
      skipNextAboutLock.current = false
      return
    }

    setUnlocked(false)
    setPromptOpen(true)
  }, [location.key, location.pathname])

  function requestAbout() {
    setUnlocked(false)
    setPromptOpen(true)
  }

  function unlockAbout() {
    setUnlocked(true)
    setPromptOpen(false)
    if (location.pathname !== '/about') {
      skipNextAboutLock.current = true
      navigate('/about')
    }
  }

  return (
    <>
      <div inert={promptOpen}>
        <ScrollWithRoute />
        <Nav onAboutRequest={requestAbout} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/about"
            element={unlocked ? <About /> : <main className="about-locked" />}
          />
          <Route path="/terms" element={<Legal />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </div>
      <AboutPrompt open={promptOpen} onClose={() => setPromptOpen(false)} onSuccess={unlockAbout} />
    </>
  )
}
