import { useEffect } from 'react'
import Scene from './components/Scene'
import { Nav, Hud, Hero, About, Experience, Projects, Skills, Education, Contact } from './components/UI'
import { initScroll } from './lib'

export default function App() {
  useEffect(() => { initScroll() }, [])
  return (
    <>
      <div className="fixed inset-0 z-0"><Scene /></div>
      <div className="fixed inset-0 z-[1] pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, transparent 35%, #05060a 100%)' }} />
      <Nav />
      <main className="relative z-10 pointer-events-none">
        <Hero /><About /><Experience /><Projects /><Skills /><Education /><Contact />
      </main>
      <Hud />
    </>
  )
}
