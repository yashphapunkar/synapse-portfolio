import { useEffect, useState, ReactNode } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { P, PILLARS, EXP, PROJECTS, SKILLS, EDU, GATE, Proj } from '../data'
import { train, scrollToId, toggleSargam, useSargam } from '../lib'

const NAV = ['about', 'experience', 'projects', 'skills', 'education', 'contact']

export function Nav() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-5 md:px-12 py-4 backdrop-blur-md bg-ink/40">
      <button onClick={() => scrollToId('hero')} className="font-mono text-sm text-syn">YP</button>
      <div className="hidden md:flex gap-7 text-sm text-white/70">
        {NAV.map(n => <button key={n} onClick={() => scrollToId(n)} className="hover:text-syn capitalize">{n}</button>)}
      </div>
    </nav>
  )
}

export function Hud() {
  const [e, setE] = useState(0), [hist, setH] = useState<number[]>([2.3])
  useEffect(() => {
    const id = setInterval(() => setE(v => (v + 1) % 120), 450)
    return () => clearInterval(id)
  }, [])
  const loss = Math.max(0.04, 0.05 + 2.2 * Math.exp(-e / 28) + (Math.random() - 0.5) * 0.04)
  const acc = Math.min(0.99, 0.97 - 0.62 * Math.exp(-e / 30) + (Math.random() - 0.5) * 0.01)
  const lr = 1e-3 * 0.5 * (1 + Math.cos((Math.PI * e) / 120))
  useEffect(() => { train.progress = e / 120; setH(h => (e === 0 ? [loss] : [...h.slice(-39), loss])) }, [e]) // eslint-disable-line
  const max = Math.max(...hist), pts = hist.map((v, i) => `${(i / 39) * 120},${28 - (v / max) * 26}`).join(' ')
  return (
    <div className="hidden md:block fixed bottom-6 right-6 z-40 panel p-4 font-mono text-[11px] w-56 text-white/80">
      <div className="text-syn mb-2">train.py — running</div>
      <div className="grid grid-cols-2 gap-y-1"><span>epoch</span><span className="text-right">{e + 1}/120</span>
        <span>loss</span><span className="text-right text-gold">{loss.toFixed(4)}</span>
        <span>accuracy</span><span className="text-right text-syn">{(acc * 100).toFixed(1)}%</span>
        <span>lr</span><span className="text-right">{lr.toExponential(1)}</span></div>
      <svg viewBox="0 0 120 30" className="w-full mt-2"><polyline points={pts} fill="none" stroke="#00f0ff" strokeWidth="1.5" /></svg>
    </div>
  )
}

function Sec({ id, title, sub, children }: { id: string; title: string; sub: string; children: ReactNode }) {
  return (
    <section id={id} className="px-5 md:px-16 py-24 max-w-6xl mx-auto">
      <p className="font-mono text-xs text-syn mb-2">{sub}</p>
      <h2 className="text-3xl md:text-4xl font-bold mb-10">{title}</h2>
      {children}
    </section>
  )
}
function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 200, damping: 20 })
  return (
    <motion.div className={className} style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }}
      onMouseMove={ev => { const r = ev.currentTarget.getBoundingClientRect(); x.set((ev.clientX - r.left) / r.width - 0.5); y.set((ev.clientY - r.top) / r.height - 0.5) }}
      onMouseLeave={() => { x.set(0); y.set(0) }}>{children}</motion.div>
  )
}

export function Hero() {
  return (
    <section id="hero" className="min-h-screen flex items-end px-5 md:px-16 pb-20">
      <div className="[text-shadow:0_2px_24px_rgba(5,6,10,.95)]">
        <p className="font-mono text-sm text-syn mb-3">Inside the mind of an AI engineer</p>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">{P.name}</h1>
        <p className="text-xl md:text-2xl text-gold mt-2">{P.title}</p>
        <button onClick={() => scrollToId('about')} className="mt-8 border border-syn text-syn px-6 py-3 rounded-full font-mono text-sm hover:bg-syn/10">Enter Mind</button>
      </div>
    </section>
  )
}

export function About() {
  const sg = useSargam()
  return (
    <Sec id="about" title="The Architecture" sub="about">
      <div className="panel p-6 md:p-8 max-w-3xl leading-relaxed text-white/85">{P.summary}</div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {PILLARS.map(([h, t]) => h.startsWith('Hindustani')
          ? <button key={h} onClick={toggleSargam} aria-pressed={sg} className={`panel p-5 text-left transition ${sg ? 'border-gold! shadow-[0_0_30px_rgba(255,183,3,.3)]' : ''}`}>
              <h3 className="text-gold font-semibold mb-2">{h}</h3><p className="text-sm text-white/70">{t}</p>
              <p className="font-mono text-xs text-syn mt-3">{sg ? 'Sargam is flowing through the neurons. Click to hide it.' : 'Click to bring the sargam back'}</p></button>
          : <div key={h} className="panel p-5"><h3 className="text-gold font-semibold mb-2">{h}</h3><p className="text-sm text-white/70">{t}</p></div>)}
      </div>
    </Sec>
  )
}

export function Experience() {
  const [open, setOpen] = useState(true)
  return (
    <Sec id="experience" title="Synaptic Pathways" sub="experience">
      <div className="relative pl-8 border-l border-syn/40">
        <span className="absolute -left-[7px] top-6 w-3 h-3 rounded-full bg-syn shadow-[0_0_14px_#00f0ff]" />
        <div className="panel p-6">
          <button onClick={() => setOpen(!open)} className="w-full text-left" aria-expanded={open}>
            <h3 className="text-xl font-semibold">{EXP.role}, {EXP.org}</h3>
            <p className="font-mono text-xs text-white/60 mt-1">{EXP.when} | {EXP.where}</p>
          </button>
          <motion.ul initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }} className="overflow-hidden space-y-4 mt-4 list-none">
            {EXP.pts.map(([h, t]) => <li key={h}><span className="text-syn font-medium">{h}: </span><span className="text-white/80 text-sm">{t}</span></li>)}
          </motion.ul>
        </div>
      </div>
    </Sec>
  )
}

export function Projects() {
  const [f, setF] = useState<'All' | Proj['cat']>('All')
  const list = PROJECTS.filter(p => f === 'All' || p.cat === f)
  return (
    <Sec id="projects" title="Active Layers" sub="projects">
      <div className="flex gap-2 mb-8">
        {(['All', 'ML', 'Mobile', 'Payments'] as const).map(k => (
          <button key={k} onClick={() => setF(k)} className={`font-mono text-xs px-4 py-1.5 rounded-full border ${f === k ? 'border-gold text-gold bg-gold/10' : 'border-white/20 text-white/60'}`}>{k}</button>))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {list.map(p => (
          <Tilt key={p.name} className={`panel p-6 ${p.cat === 'ML' ? 'md:col-span-2' : ''}`}>
            <h3 className="text-lg font-semibold">{p.name}{p.where && <span className="text-gold font-normal">, {p.where}</span>}</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80 list-disc pl-5">{p.pts.map(t => <li key={t}>{t}</li>)}</ul>
            <div className="flex flex-wrap gap-2 mt-4">{p.tags.map(t => <span key={t} className="chip text-syn">{t}</span>)}</div>
          </Tilt>))}
      </div>
    </Sec>
  )
}

export function Skills() {
  return (
    <Sec id="skills" title="The Tensor Matrix" sub="skills">
      <div className="grid md:grid-cols-2 gap-5">
        {SKILLS.map(([g, items]) => (
          <div key={g} className="panel p-5">
            <h3 className="text-gold font-semibold mb-3">{g}</h3>
            <div className="flex flex-wrap gap-2">{items.map(i => <span key={i} className="chip">{i}</span>)}</div>
          </div>))}
      </div>
    </Sec>
  )
}

export function Education() {
  return (
    <Sec id="education" title="Education & Research" sub="education">
      <div className="grid md:grid-cols-2 gap-5">
        {EDU.map(e => (
          <div key={e.deg} className="panel p-6">
            <h3 className="text-lg font-semibold">{e.deg}</h3>
            <p className="text-sm text-white/70 mt-1">{e.school}</p>
            <p className="font-mono text-xs text-syn mt-2">{e.when} | {e.where}</p>
            {e.extra.length > 0 && <><p className="text-xs text-white/50 mt-4 mb-2">Coursework</p><div className="flex flex-wrap gap-2">{e.extra.map(c => <span key={c} className="chip">{c}</span>)}</div></>}
          </div>))}
        <div className="panel p-6 md:col-span-2"><span className="text-gold font-semibold">{GATE}</span>
          <p className="text-sm text-white/70 mt-2">Research focus: deep learning and computer vision.</p></div>
      </div>
    </Sec>
  )
}

export function Contact() {
  const [m, setM] = useState({ name: '', email: '', msg: '' })
  const send = () => { location.href = `mailto:${P.email}?subject=${encodeURIComponent('Signal from ' + m.name)}&body=${encodeURIComponent(m.msg + '\n\n' + m.name + ' (' + m.email + ')')}` }
  const inp = 'w-full bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-sm focus:border-syn outline-none'
  return (
    <Sec id="contact" title="Establish Connection" sub="contact">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="panel p-6 space-y-3 text-sm">
          <a className="block text-syn hover:underline" href={`mailto:${P.email}`}>{P.email}</a>
          <p className="text-white/80">{P.phone}</p><p className="text-white/80">{P.location}</p>
          <a className="block text-syn hover:underline" href={P.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="block text-syn hover:underline" href={P.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
        </div>
        <form className="panel p-6 space-y-3" onSubmit={e => { e.preventDefault(); send() }}>
          <input className={inp} placeholder="Your name" value={m.name} onChange={e => setM({ ...m, name: e.target.value })} required />
          <input className={inp} type="email" placeholder="Your email" value={m.email} onChange={e => setM({ ...m, email: e.target.value })} required />
          <textarea className={inp} rows={4} placeholder="Message" value={m.msg} onChange={e => setM({ ...m, msg: e.target.value })} required />
          <button className="border border-gold text-gold px-5 py-2 rounded-full font-mono text-sm hover:bg-gold/10">Send Signal</button>
        </form>
      </div>
      <p className="font-mono text-xs text-white/40 mt-16">© {new Date().getFullYear()} {P.name}</p>
    </Sec>
  )
}
