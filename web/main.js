import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import D from './data.json'
import { paying, bestSplit } from './model.js'

const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const rs = x => '₹' + Math.round(x).toLocaleString('en-IN'), lakh = x => '₹' + (x / 1e5).toFixed(1) + ' lakh', col = { 'Search ads': '#2f80ed', 'Social video': '#e84393', 'Creator codes': '#f2a900', 'Cashback apps': '#8e5cd9', 'Friend invites': '#12a37f' }
const names = D.names, total = names.reduce((s, k) => s + D.now[k], 0)
let spend = { ...D.now }, kyc = 0, focus = null
const lift = () => 1 + kyc / 100
const installs = k => D.installs[k] * (spend[k] / D.now[k]) ** D.fade
const share = (k, s) => D.share[k][s] * (s >= 2 ? lift() : 1), end = k => D.paying[k] * (spend[k] / D.now[k]) ** D.fade * lift()

// scene
// Without 3D graphics, show a picture and keep the panel working.
const flat = () => { const d = document.createElement('div'); d.style.padding = '24px'; d.innerHTML = '<p>This browser cannot show the 3D view, so here is a picture. The panel still works.</p><img src="scene.jpg" alt="A picture of the 3D view" style="width:100%;border-radius:6px">'; for (const c of $('stage').children) c.style.display = 'none'; $('stage').append(d); $('stage').style.overflow = 'auto'; return { domElement: $('gl'), shadowMap: {}, setPixelRatio() { }, setSize() { }, setAnimationLoop() { }, render() { }, capabilities: { getMaxAnisotropy: () => 1 } } }
const gl = (() => { try { return new T.WebGLRenderer({ canvas: $('gl'), antialias: true }) } catch { return flat() } })(); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene(); scene.background = new T.Color('#ffe9d2')
const cam = new T.PerspectiveCamera(36, 1, 1, 400), orb = new OrbitControls(cam, gl.domElement); orb.target.set(1, 9, 0); orb.enableDamping = !calm; orb.minDistance = 18; orb.maxDistance = 110; orb.maxPolarAngle = 1.52; orb.enablePan = false
scene.add(new T.HemisphereLight('#ffffff', '#e8b98c', 2)); const sun = new T.DirectionalLight('#ffffff', 2.4); sun.position.set(14, 40, 26); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -20 }); scene.add(sun)
const m = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .55, ...o }), add = (g, mt, x, y, z, p = scene) => { const o = new T.Mesh(g, mt); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
const floor = new T.Mesh(new T.CircleGeometry(70, 64), m('#ffd9b0')); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor)

// five wooden lanes; each has five slopes with a gate at the foot of every slope
const S = 5, LEN = 5.2, DROP = 2.6, TOP = 17, Z = i => (i - 2) * 3.3, X0 = -13
const wood = m('#c98d54'), rail = m('#a96f3b'), post = m('#8c5a2d')
const lanes = names.map((k, i) => {
  const g = new T.Group(); scene.add(g); const paint = m(col[k])
  for (let s = 0; s < S; s++) {
    const x = X0 + s * LEN + LEN / 2, y = TOP - s * DROP - DROP * .32, tilt = -Math.atan(DROP * .62 / LEN), L = LEN - .55
    const bed = add(new T.BoxGeometry(L, .18, 2.3), wood, x - .2, y, Z(i), g); bed.rotation.z = tilt
    for (const d of [-1.2, 1.2]) { const r = add(new T.BoxGeometry(L, .55, .14), paint, x - .2, y + .2, Z(i) + d, g); r.rotation.z = tilt }
    add(new T.BoxGeometry(.24, y, .24), post, x + 1.4, y / 2 - .2, Z(i) - 1.2, g); add(new T.BoxGeometry(.24, y, .24), post, x + 1.4, y / 2 - .2, Z(i) + 1.2, g)
    const gx = X0 + (s + 1) * LEN - .1, gy = TOP - (s + 1) * DROP + .55; add(new T.BoxGeometry(.2, 1.9, .2), rail, gx, gy + .9, Z(i) - 1.25, g); add(new T.BoxGeometry(.2, 1.9, .2), rail, gx, gy + .9, Z(i) + 1.25, g); add(new T.BoxGeometry(.24, .34, 2.7), paint, gx, gy + 1.85, Z(i), g)
  }
  const box = add(new RoundedBoxGeometry(3, 2.6, 2.7, 4, .25), paint, X0 - 1.8, TOP + .8, Z(i), g)
  const glass = add(new T.CylinderGeometry(1.25, 1.25, 7, 32, 1, true), m('#ffffff', { transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false }), X0 + S * LEN + 2.2, 3.5, Z(i), g); glass.castShadow = false
  const fill = add(new T.CylinderGeometry(1.12, 1.12, 1, 32), paint, X0 + S * LEN + 2.2, .5, Z(i), g), late = add(new T.CylinderGeometry(1.14, 1.14, 1, 32), m('#24313f'), X0 + S * LEN + 2.2, .5, Z(i), g)
  g.traverse(o => o.userData.k = k); return { g, fill, late, paint, box }
})
const sign = (t, x, y, z, w = 5.4, dark) => { const c = document.createElement('canvas'); c.width = 640; c.height = 120; const q = c.getContext('2d'); q.font = '700 62px "Trebuchet MS",sans-serif'; q.fillStyle = dark ? '#24313f' : '#fff'; const tw = q.measureText(t).width + 50; q.beginPath(); q.roundRect(320 - tw / 2, 8, tw, 104, 22); q.fill(); q.fillStyle = dark ? '#fff' : '#24313f'; q.textAlign = 'center'; q.fillText(t, 320, 82); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false })); s.scale.set(w, w * 120 / 640, 1); s.position.set(x, y, z); s.renderOrder = 5; scene.add(s); return s }
D.stages.slice(1).forEach((t, s) => sign(t, X0 + (s + 1) * LEN, TOP - (s + 1) * DROP + 3.9, Z(0) - 2, 5.2, true))
names.forEach((k, i) => sign(k, X0 - 3.4, TOP + 3, Z(i), 5))

// marbles: one marble stands for about 100 installs a month
const MAX = 900, ball = new T.InstancedMesh(new T.SphereGeometry(.24, 14, 10), new T.MeshStandardMaterial({ roughness: .25, metalness: .05 }), MAX), q = new T.Object3D(), c3 = new T.Color(); ball.castShadow = true; ball.frustumCulled = false; scene.add(ball)
const pool = Array.from({ length: MAX }, () => ({ on: false })), rate = {}, owed = {}
function spawn(k) { const b = pool.find(b => !b.on); if (!b) return; const i = names.indexOf(k), r = Math.random(); let s = 0; while (s < 5 && r < share(k, s + 1)) s++; Object.assign(b, { on: true, k, i, stop: s, t: 0, z: Z(i) + (Math.random() - .5) * 1.7, v: .85 + Math.random() * .4, fall: 0, slot: b.slot ?? pool.indexOf(b) }); ball.setColorAt(b.slot, c3.set(col[k])); ball.instanceColor.needsUpdate = true }
const lane = u => { const s = Math.min(S - 1e-4, u), n = Math.floor(s), f = s - n, slope = Math.min(1, f / .9); return [X0 + s * LEN - .2, TOP - n * DROP - slope * DROP * .62 + .42 - (f > .9 ? (f - .9) * 10 * DROP * .38 : 0)] }
function move(dt) {
  for (const k of names) { owed[k] = (owed[k] ?? 0) + installs(k) / 100 * dt / 14; while (owed[k] > 1) { owed[k]--; spawn(k) } }
  for (const b of pool) {
    if (b.slot === undefined) continue; if (!b.on) { q.scale.setScalar(0); q.updateMatrix(); ball.setMatrixAt(b.slot, q.matrix); continue }
    const gate = b.stop + .93
    if (b.stop < 5 && b.t >= gate) { b.fall += dt; const [x, y] = lane(gate); q.position.set(x + b.fall * .8, y - 9 * b.fall ** 2, b.z + (b.z > Z(b.i) ? 1 : -1) * Math.min(1, b.fall * 2.6)); if (q.position.y < .24) { q.position.y = .24; if (b.fall > 2.6) b.on = false } }
    else { b.t += dt * b.v * .62; const [x, y] = lane(b.t); if (b.t >= 5) { const e = b.t - 5; q.position.set(X0 + S * LEN + Math.min(2.2, e * 4), Math.max(1, y - e * e * 14), Z(b.i) + (b.z - Z(b.i)) * .5); if (e > .8) b.on = false } else q.position.set(x, y, b.z) }
    q.rotation.z = -b.t * 9; q.scale.setScalar(focus && focus !== b.k ? .55 : 1); q.updateMatrix(); ball.setMatrixAt(b.slot, q.matrix)
  }
  ball.instanceMatrix.needsUpdate = true
}

// panel
$('lanes').innerHTML = names.map((k, i) => `<div class="lane" style="--c:${col[k]}"><button data-k="${k}">${k}</button><b id="s${i}"></b><input type="range" id="r${i}" aria-label="Monthly spend on ${k}" min="${D.now[k] * .5}" max="${D.now[k] * 1.5}" step="10000"><span id="n${i}"></span></div>`).join('')
names.forEach((k, i) => { $('r' + i).value = spend[k]; $('r' + i).oninput = e => { spend[k] = +e.target.value; draw() } })
document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { focus = focus === b.dataset.k ? null : b.dataset.k; paint(); draw() })
function paint() { lanes.forEach((l, i) => l.g.traverse(o => { if (o.isMesh) o.visible = true })); document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', focus === b.dataset.k)); const i = names.indexOf(focus); aim = focus ? { p: new T.Vector3(22, 21, Z(i) + 26), t: new T.Vector3(1, 8.5, Z(i)) } : home() }
const home = () => { const tall = innerWidth < 760; return { p: tall ? new T.Vector3(44, 30, 50) : new T.Vector3(35, 25, 37), t: new T.Vector3(0.5, 9, 0) } }
let aim = null
function draw() {
  const sum = names.reduce((s, k) => s + spend[k], 0), now = names.reduce((s, k) => s + D.paying[k], 0), got = names.reduce((s, k) => s + end(k), 0), d = got / now - 1, over = sum - total
  $('big').textContent = Math.round(got).toLocaleString('en-IN'); $('delta').textContent = Math.abs(d) < .0005 ? 'the same as today' : `${d > 0 ? '+' : '−'}${Math.abs(d * 100).toFixed(1)}% against today`
  $('sum').textContent = Math.abs(over) < 5000 ? `Total ${lakh(sum)}, the same as today` : `Total ${lakh(sum)}: ${lakh(Math.abs(over))} ${over > 0 ? 'over' : 'under'} today’s budget`; $('sum').className = over > 5000 ? 'bad' : ''
  const most = Math.max(...names.map(k => installs(k) * share(k, 5)))
  names.forEach((k, i) => { $('s' + i).textContent = lakh(spend[k]); $('r' + i).value = spend[k]; $('n' + i).textContent = `${rs(spend[k] / installs(k))} an install, ${rs(spend[k] / end(k))} a paying customer`
    const h = Math.max(.05, 6.6 * installs(k) * share(k, 5) / most), h2 = h * end(k) / (installs(k) * share(k, 5)); lanes[i].fill.scale.y = h; lanes[i].fill.position.y = h / 2; lanes[i].late.scale.y = h2; lanes[i].late.position.y = h2 / 2 })
  if (focus) { const p = D.share[focus], drop = [1, 2, 3, 4, 5].map(s => share(focus, s) / share(focus, s - 1)), w = drop.indexOf(Math.min(...drop)); $('story').textContent = `${focus}: of every 100 installs, ${(share(focus, 5) * 100).toFixed(1)} make a first payment. The narrowest gate is "${D.stages[w + 1].toLowerCase()}", where ${Math.round(100 - drop[w] * 100)}% drop out.` } else $('story').textContent = 'Choose a channel name to follow its marbles. A jar shows first payments. Its dark part shows who still pays at day 60.'
}
$('kyc').oninput = e => { kyc = +e.target.value; $('kycv').textContent = '+' + kyc + '%'; draw() }
$('best').onclick = () => { spend = bestSplit(D.now, D.paying, D.fade, D.most); draw() }; $('reset').onclick = () => { spend = { ...D.now }; kyc = 0; $('kyc').value = 0; $('kycv').textContent = '+0%'; focus = null; paint(); draw() }

const ray = new T.Raycaster(); let dn; gl.domElement.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; aim = null })
gl.domElement.addEventListener('pointerup', e => { if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const b = gl.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = ray.intersectObjects(lanes.map(l => l.g), true)[0]; if (h) { focus = focus === h.object.userData.k ? null : h.object.userData.k; paint(); draw() } })
new ResizeObserver(() => { const b = $('stage').getBoundingClientRect(); gl.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix() }).observe($('stage'))
const h0 = home(); cam.position.copy(h0.p); orb.target.copy(h0.t); draw(); for (let i = 0; i < 260; i++) move(.05)
let last = performance.now(); gl.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!calm) move(dt); if (aim) { const e = calm ? 1 : 1 - Math.exp(-dt * 4); cam.position.lerp(aim.p, e); orb.target.lerp(aim.t, e); if (cam.position.distanceTo(aim.p) < .05) aim = null } orb.update(); gl.render(scene, cam) })
