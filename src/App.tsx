import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { isAboutUnlocked, rememberAboutUnlock } from './aboutAccess.ts'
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
  const [unlocked, setUnlocked] = useState(isAboutUnlocked)
  const [promptOpen, setPromptOpen] = useState(
    () => !isAboutUnlocked() && location.pathname === '/about',
  )
  const pathRef = useRef(location.pathname)

  useLayoutEffect(() => {
    if (pathRef.current === location.pathname) return
    pathRef.current = location.pathname
    if (location.pathname === '/about' && !unlocked) setPromptOpen(true)
  }, [location.pathname, unlocked])

  function requestAbout() {
    if (unlocked) return
    setPromptOpen(true)
  }

  function unlockAbout() {
    rememberAboutUnlock()
    setUnlocked(true)
    setPromptOpen(false)
    if (location.pathname !== '/about') navigate('/about')
  }

  return (
    <>
      <div inert={promptOpen}>
        <ScrollWithRoute />
        <Nav aboutUnlocked={unlocked} onAboutRequest={requestAbout} />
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
