import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mouse, sig, isSargam } from '../lib'

const mobile = typeof window !== 'undefined' && window.innerWidth < 768
const SIGS = mobile ? 70 : 110, GLY = mobile ? 14 : 26

const NV = `attribute float aSize, aT, aK; uniform float uTime, uScale; uniform vec3 uA, uB; varying vec3 vCol; varying float vA;
void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
  float tw = .9+.1*sin(uTime*.6+position.x*2.+position.y*3.);
  gl_PointSize = min(aSize*uScale/(-mv.z)*tw, 36.); vCol = mix(uA,uB,aT)*aK;
  vA = smoothstep(48.,6.,-mv.z)*smoothstep(.15,1.,-mv.z); }`
const NF = `varying vec3 vCol; varying float vA;
void main(){ float a = smoothstep(.5,0.,length(gl_PointCoord-.5)); gl_FragColor = vec4(vCol*1.1, a*a*vA); }`
const PV = `attribute float aT; uniform float uScale; uniform vec3 uA, uB; varying vec3 vCol; varying float vA;
void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
  gl_PointSize = min(.11*uScale/(-mv.z), 30.); vCol = mix(uA,uB,aT); vA = smoothstep(48.,6.,-mv.z)*smoothstep(.15,1.,-mv.z); }`
const PF = `varying vec3 vCol; varying float vA;
void main(){ float d = smoothstep(.5,0.,length(gl_PointCoord-.5)); gl_FragColor = vec4(vCol*1.8, d*d*.9*vA); }`
const GV = `attribute float aIdx; uniform float uScale, uMode, uMin; varying float vI, vA;
void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
  gl_PointSize = clamp(.7*uScale/(-mv.z), uMin, 110.); vI = aIdx; vA = uMode*smoothstep(48.,8.,-mv.z)*smoothstep(1.,3.,-mv.z); }`
const GF = `uniform sampler2D uAtlas; varying float vI, vA;
void main(){ vec2 p = gl_PointCoord; float g = texture2D(uAtlas, vec2((vI+p.x)/7., 1.-p.y)).a; gl_FragColor = vec4(vec3(.82,.6,.3), g*.7*vA); }`

// Lateral brain outline (frontal lobe at +x): frontal pole, crown, occipital pole, underside, temporal lobe
const OUT: [number, number][] = [[4.4, .2], [4.1, 1.6], [3.2, 2.6], [1.8, 3.2], [0, 3.4], [-1.8, 3.1], [-3.2, 2.3], [-4, 1], [-4.2, -.4], [-3.6, -1.4], [-2.2, -1.7], [-.6, -1.6], [.4, -2], [1.6, -2.3], [2.8, -2], [3.2, -1.5], [3.4, -.9], [3.9, -.7]]
const pal = { A: new THREE.Color('#00f0ff'), B: new THREE.Color('#7b2cbf'), burst: 0 }

function build() {
  const q = mobile ? 0.5 : 1, P: number[] = [], T: number[] = [], K: number[] = [], S: number[] = []
  const add = (x: number, y: number, z: number, k: number, sz: number, t?: number) => { P.push(x, y, z); K.push(k); S.push(sz); T.push(t ?? Math.min(1, Math.max(0, (x + 4.5) / 9 + (Math.random() - .5) * .25))) }
  const outline = new THREE.CatmullRomCurve3(OUT.map(([x, y]) => new THREE.Vector3(x, y, 0)), true).getSpacedPoints(320)
  const poly = outline.map(p => [p.x, p.y])
  const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }
  const dist = (x: number, y: number) => { let m = 1e9; for (const [px, py] of poly) { const d = (px - x) ** 2 + (py - y) ** 2; if (d < m) m = d } return Math.sqrt(m) }
  const th = (d: number) => 2.9 * Math.sqrt(Math.min(1, Math.max(0, d) / 2.4))
  outline.forEach((p, i) => { const dx = -p.x, dy = .4 - p.y, l = Math.hypot(dx, dy) || 1
    for (let r = 0; r < Math.ceil(3 * q); r++) { const off = .07 + .09 * (Math.sin(i * .8) + .5 * Math.sin(i * 2.1 + 1)) + Math.random() ** 2 * .35
      add(p.x + dx / l * off, p.y + dy / l * off, (Math.random() < .5 ? 1 : -1) * th(off + .05) * (.75 + .25 * Math.random()), 1.5, .065) } })
  const sulcus = (pts: [number, number][], k: number) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))).getSpacedPoints(Math.round(70 * q)).forEach((p, i) => {
    const x = p.x + Math.sin(i * .7) * .06, y = p.y; for (const sg of [1, -1]) add(x, y, sg * th(dist(x, y)) * .97, k, .06) })
  sulcus([[3.3, -.9], [2.2, -.5], [.9, -.1], [-.4, .5], [-1.4, 1.3]], 1.6) // Sylvian fissure
  sulcus([[.7, 3.2], [.4, 2.2], [.9, 1.2], [.6, .2]], 1.4)                 // central sulcus
  sulcus([[-2.5, 2.9], [-2, 1.8], [-2.8, .6]], 1.3)                        // parieto-occipital
  sulcus([[2.6, 2.8], [2.3, 1.6], [3, .6]], 1.2)                           // frontal
  for (let f = 0; f < 15 * q; f++) { // meandering gyri
    let x = 0, y = 0; do { x = -4 + Math.random() * 8.4; y = -1.5 + Math.random() * 4.8 } while (!inside(x, y) || dist(x, y) < .5)
    let a = Math.random() * 6.28; const s0 = Math.random() < .5 ? 1 : -1
    for (let k = 0; k < 40; k++) { a += (Math.random() - .5); const nx = x + Math.cos(a) * .13, ny = y + Math.sin(a) * .13
      if (!inside(nx, ny) || dist(nx, ny) < .3) { a += Math.PI * (.6 + Math.random() * .8); continue }
      x = nx; y = ny; const z = s0 * th(dist(x, y)) * .97; add(x, y, z, 1, .05); add(x + .02, y, z, 1, .045) } }
  for (let c = 0; c < 900 * q;) { const x = -4.4 + Math.random() * 8.9, y = -2.5 + Math.random() * 6; if (!inside(x, y)) continue
    const d = dist(x, y); if (d < .45) continue; c++; add(x, y, (Math.random() * 2 - 1) * th(d) * .9, .45, .04) }
  const cx = -2.7, cy = -2.45, rx = 1.6, ry = .85 // cerebellum folia
  for (let k = -3; k <= 3; k++) { const dy = k * .24, w = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2))
    for (let i = 0; i < 34 * q; i++) { const u = i / (34 * q - 1) * 2 - 1, x = cx + u * w, z = 1.3 * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2 - ((x - cx) / rx) ** 2))
      for (const sg of [1, -1]) add(x, cy + dy + .03 * Math.sin(i * .9), sg * z, 1.2, .05, .95) } }
  for (let i = 0; i < 110 * q; i++) { const t = Math.random(), a = Math.random() * 6.28; add(-.9 - t * .6 + Math.cos(a) * .25, -1.6 - t * 2.6, Math.sin(a) * .28, .9, .05, .15) }
  const n = P.length / 3, adj: number[][] = Array.from({ length: n }, () => []), seen = new Set<number>(), L: number[] = []
  for (let i = 0; i < n; i++) {
    const bd = [1e9, 1e9, 1e9], bj = [-1, -1, -1]
    for (let j = 0; j < n; j++) {
      if (j === i) continue
      const dx = P[i * 3] - P[j * 3], dy = P[i * 3 + 1] - P[j * 3 + 1], dz = P[i * 3 + 2] - P[j * 3 + 2], d = dx * dx + dy * dy + dz * dz
      if (d < bd[2]) { let k = 2; while (k > 0 && bd[k - 1] > d) { bd[k] = bd[k - 1]; bj[k] = bj[k - 1]; k-- } bd[k] = d; bj[k] = j }
    }
    bj.forEach(j => { const key = i < j ? i * n + j : j * n + i
      if (!seen.has(key)) { seen.add(key); adj[i].push(j); adj[j].push(i); L.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], P[j * 3], P[j * 3 + 1], P[j * 3 + 2]) } })
  }
  return { n, pos: new Float32Array(P), t: new Float32Array(T), k: new Float32Array(K), size: new Float32Array(S), adj, lines: new Float32Array(L) }
}

function mkFlow(b: ReturnType<typeof build>, n: number, s0: number, s1: number) {
  const a = new Int32Array(n), nb = new Int32Array(n), t = new Float32Array(n), sp = new Float32Array(n), hop = new Int32Array(n)
  const pos = new Float32Array(n * 3), idx = new Float32Array(n), tc = new Float32Array(n)
  for (let i = 0; i < n; i++) { a[i] = (Math.random() * b.n) | 0; nb[i] = b.adj[a[i]][0]; t[i] = Math.random(); sp[i] = s0 + Math.random() * (s1 - s0); hop[i] = (Math.random() * 7) | 0; tc[i] = Math.random() < 0.3 ? 1 : 0 }
  const step = (dt: number) => { for (let i = 0; i < n; i++) {
    t[i] += dt * sp[i]
    if (t[i] >= 1) { t[i] -= 1; const prev = a[i]; a[i] = nb[i]; const l = b.adj[a[i]]; let nx = l[(Math.random() * l.length) | 0]; if (nx === prev && l.length > 1) nx = l[(Math.random() * l.length) | 0]; nb[i] = nx; hop[i]++ }
    idx[i] = hop[i] % 7
    for (let k = 0; k < 3; k++) { const p0 = b.pos[a[i] * 3 + k]; pos[i * 3 + k] = p0 + (b.pos[nb[i] * 3 + k] - p0) * t[i] } } }
  return { pos, idx, tc, step }
}
function Brain() {
  const b = useMemo(build, [])
  const pg = useRef<THREE.BufferGeometry>(null), gg = useRef<THREE.BufferGeometry>(null), grp = useRef<THREE.Group>(null), lineMat = useRef<THREE.LineBasicMaterial>(null)
  const atlas = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 896; cv.height = 160
    const x = cv.getContext('2d')!, t = new THREE.CanvasTexture(cv)
    const draw = () => { x.clearRect(0, 0, 896, 160); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'
      ;['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि'].forEach((g, i) => { x.font = '500 76px "Noto Sans Devanagari", sans-serif'; x.fillText(g, i * 128 + 64, 60); x.font = '500 30px "JetBrains Mono", monospace'; x.fillText(['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'][i], i * 128 + 64, 132) }); t.needsUpdate = true }
    draw(); document.fonts.load('500 76px "Noto Sans Devanagari"', 'सारेगमपधनि').then(draw); return t
  }, [])
  const nu = useMemo(() => ({ uTime: { value: 0 }, uScale: { value: 800 }, uA: { value: pal.A }, uB: { value: pal.B } }), [])
  const pu = useMemo(() => ({ uScale: { value: 800 }, uA: { value: pal.A }, uB: { value: pal.B } }), [])
  const gu = useMemo(() => ({ uScale: { value: 800 }, uMode: { value: 0 }, uMin: { value: mobile ? 30 : 16 }, uAtlas: { value: atlas } }), [atlas])
  const pulses = useMemo(() => mkFlow(b, SIGS, 1, 2.2), [b]), notes = useMemo(() => mkFlow(b, GLY, 0.5, 1), [b])
  useFrame((s, dt0) => {
    const dt = Math.min(dt0, 0.05), time = s.clock.elapsedTime
    sig.v += ((isSargam() ? 1 : 0) - sig.v) * (1 - Math.exp(-dt * 3))
    const sc = s.gl.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad((s.camera as THREE.PerspectiveCamera).fov) / 2))
    nu.uTime.value = time; nu.uScale.value = sc; pu.uScale.value = sc; gu.uScale.value = sc; gu.uMode.value = sig.v
    pulses.step(dt); notes.step(dt)
    pg.current!.attributes.position.needsUpdate = true; gg.current!.attributes.position.needsUpdate = true; gg.current!.attributes.aIdx.needsUpdate = true
    lineMat.current!.color.copy(pal.A); grp.current!.rotation.y = Math.sin(time * 0.08) * 0.03
  })
  return (
    <group ref={grp}>
      <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[b.lines, 3]} /></bufferGeometry>
        <lineBasicMaterial ref={lineMat} color="#6a3fd0" transparent opacity={0.06} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} /></lineSegments>
      <points frustumCulled={false}><bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[b.pos, 3]} /><bufferAttribute attach="attributes-aT" args={[b.t, 1]} /><bufferAttribute attach="attributes-aK" args={[b.k, 1]} /><bufferAttribute attach="attributes-aSize" args={[b.size, 1]} /></bufferGeometry>
        <shaderMaterial vertexShader={NV} fragmentShader={NF} uniforms={nu} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      <points frustumCulled={false}><bufferGeometry ref={pg}>
        <bufferAttribute attach="attributes-position" args={[pulses.pos, 3]} /><bufferAttribute attach="attributes-aT" args={[pulses.tc, 1]} /></bufferGeometry>
        <shaderMaterial vertexShader={PV} fragmentShader={PF} uniforms={pu} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      <points frustumCulled={false}><bufferGeometry ref={gg}>
        <bufferAttribute attach="attributes-position" args={[notes.pos, 3]} /><bufferAttribute attach="attributes-aIdx" args={[notes.idx, 1]} /></bufferGeometry>
        <shaderMaterial vertexShader={GV} fragmentShader={GF} uniforms={gu} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    </group>
  )
}

// Camera path: outside -> through the frontal lobe -> across the cortex -> past the cerebellum -> back out
const PATH = new THREE.CatmullRomCurve3([[5, 1, 16], [3.5, 1, 9], [5.4, 0.5, 3], [2, 0.6, 1], [-0.5, -0.2, -1], [-2.5, -1, 0.5], [-1.5, -2, 2], [2, 0, 14]].map(a => new THREE.Vector3(...a)))
const IDS = ['hero', 'about', 'experience', 'projects', 'skills', 'education', 'contact']
const PAL = [['#00f0ff', '#7b2cbf'], ['#4d7cff', '#00f0ff'], ['#ffb703', '#ff4d2e'], ['#ff3ea5', '#7b2cbf'], ['#3dffa0', '#00b8ff'], ['#ffd166', '#ff7a9c'], ['#00f0ff', '#7b2cbf']].map(([a, b]) => [new THREE.Color(a), new THREE.Color(b)])
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const pos = new THREE.Vector3(), look = new THREE.Vector3(), ahead = new THREE.Vector3(), O = new THREE.Vector3()
let cur = 0, last = 0, imp = 0
function Rig({ bloom }: { bloom: React.MutableRefObject<any> }) {
  useFrame((s, dt0) => {
    const dt = Math.min(dt0, 0.05)
    const tops = IDS.map(id => document.getElementById(id)?.offsetTop ?? 0), mid = scrollY + innerHeight * 0.5
    let i = 0; while (i < IDS.length - 1 && mid >= tops[i + 1]) i++
    const end = i < IDS.length - 1 ? tops[i + 1] : document.documentElement.scrollHeight
    const frac = sm(0, 1, (mid - tops[i]) / Math.max(1, end - tops[i])), seg = i + frac, j = Math.min(i + 1, IDS.length - 1)
    if (i !== last) { imp = 1; last = i }
    imp *= Math.exp(-dt * 1.5); pal.burst += (imp - pal.burst) * (1 - Math.exp(-dt * 6))
    pal.A.copy(PAL[i][0]).lerp(PAL[j][0], frac); pal.B.copy(PAL[i][1]).lerp(PAL[j][1], frac)
    ;(s.scene.background as THREE.Color).copy(pal.A).multiplyScalar(0.025)
    cur += (Math.min(1, seg / (IDS.length - 1)) - cur) * (1 - Math.exp(-dt * 3))
    PATH.getPoint(cur, pos); PATH.getPoint(Math.min(1, cur + 0.04), ahead)
    const k = sm(0.06, 0.25, cur)
    look.copy(O).lerp(ahead, k).lerp(O, sm(0.82, 1, cur))
    if (!mobile) look.x -= 5.5 * (1 - k); else look.y -= 2.4 * (1 - k)
    pos.x += mouse.x * 0.35; pos.y += mouse.y * 0.2
    const cam = s.camera as THREE.PerspectiveCamera
    cam.position.lerp(pos, 1 - Math.exp(-dt * 5)); cam.lookAt(look); cam.rotateZ(Math.sin(seg * 2.2) * 0.12)
    cam.fov = (mobile ? 82 : 55) + pal.burst * 7; cam.updateProjectionMatrix()
    if (bloom.current) bloom.current.intensity = 0.8 + pal.burst * 1.0
  })
  return null
}
export default function Scene() {
  const bloom = useRef<any>(null)
  return (
    <Canvas dpr={[1, mobile ? 1.25 : 1.75]} camera={{ position: [5, 1, 16], fov: 55, near: 0.05, far: 80 }} gl={{ antialias: false, powerPreference: 'high-performance' }}>
      <color attach="background" args={['#05060a']} />
      <Brain /><Rig bloom={bloom} />
      <EffectComposer multisampling={0}><Bloom ref={bloom} intensity={0.8} luminanceThreshold={0.2} mipmapBlur /></EffectComposer>
    </Canvas>
  )
}
