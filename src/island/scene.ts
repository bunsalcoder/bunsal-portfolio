import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { chapters, islandWidths } from './chapters'
import { addLandmarkMotion } from './landmarkMotion'
import { makeIsland } from './model'

export type View = { chapter: number; night: boolean; orbit: boolean; paused: boolean }
type Overlays = { pins: HTMLElement[]; speech: HTMLElement; marker: HTMLElement }

// Approach the rear landmarks around the outside of the island.
const bearings = [.085, -.48, 2.28, .14, -1.27, -.24, .55]
const elevations = [.56, .51, .45, .32, .43, .52, .49]
// Projected limits relative to each foundation, including awnings, steps and rooftop details.
const silhouettes = [[0, 0], [-.66, 3.77], [-.6, 5.66], [-.48, 4.09],
  [-.54, 5.81], [-1.08, 6.6], [-.36, 5.06]]

export function createScene(canvas: HTMLCanvasElement, { pins, speech, marker }: Overlays, select: (index: number) => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 120)
  const orbit = new OrbitControls(camera, canvas)
  orbit.enablePan = false
  orbit.dampingFactor = .11
  orbit.rotateSpeed = .65
  orbit.zoomSpeed = .75
  orbit.minPolarAngle = .35
  orbit.maxPolarAngle = 1.29
  orbit.minZoom = .72
  orbit.maxZoom = 4
  orbit.enabled = false
  const { world, boat, shuttle, landmarks, gardens, light, clay, shade, animateWildlife } = makeIsland()
  const motion = addLandmarkMotion(landmarks, world)
  const nightSky = new T.Color(0x7298ff), nightGround = new T.Color(0x824ca1)
  const moon = new T.Color(0x7caaff)
  const sky = new T.HemisphereLight(0xe6f5ff, 0xffddb8, 1.9)
  const sun = new T.DirectionalLight(0xfff2d2, 2.38)
  sun.position.set(-9, 15, 8)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: .5, far: 42 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = .022
  sun.shadow.bias = -.00021
  scene.add(sky, sun, world, boat, shuttle)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const target = new T.Vector3()
  const spherical = new T.Spherical(42, Math.PI / 2 - elevations[0], bearings[0])
  const point = new T.Vector3()
  const ray = new T.Raycaster()
  const cursor = new T.Vector2()
  const pointer = new T.Vector2()
  const peek = new T.Vector2()
  const inverse = new T.Matrix4(), localRay = new T.Ray()
  let view: View = { chapter: 0, orbit: false, night: false, paused: false }
  let width = 0, height = 0, span = 0, offset = 0, vertical = 0
  let night = 0, nightFrom = 0, nightGoal = 0, nightStarted = 0, nightReady = false
  let updated = true, hover = 0, orbitZoom = 0
  let transition = 1, flightZoom = 1
  let last = 0, frame = 0, elapsed = 0
  let intro: HTMLElement | null = null, banner: HTMLElement | null = null
  let islandZoom = 1, islandOffset = 0

  function fitIsland() {
    const extent = islandWidths[view.chapter]
    if (!extent || !intro || !banner) return
    // Fit the complete coastline in the space left by the card, not around the
    // selected foundation. Portrait layouts put the text underneath the map.
    const occupied = offset ? (intro.offsetLeft + intro.offsetWidth) / width : 0
    islandOffset = occupied / 2
    const available = 1 - occupied - (offset ? .052 : .035)
    const fitWidth = Math.max(extent / available, (offset ? 18.7 : 16.8) * width / height)
    islandZoom = span / fitWidth
    // Pull height-limited views toward the card instead of leaving a wide gap.
    if (offset) islandOffset -= Math.min(.035, (available - extent / fitWidth) / 3)
    const { x, z } = chapters[view.chapter]
    const angle = bearings[view.chapter]
    const projected = .5 + islandOffset + (x * Math.cos(angle) - z * Math.sin(angle)) / fitWidth
    const margin = Math.min(width / 2, banner.offsetWidth / 2 + 36)
    banner.style.left = `${T.MathUtils.clamp(projected * width, margin, width - margin)}px`
    banner.style.setProperty('--map-top', `${height * .54 - 7.9 * width / fitWidth}px`)
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const compact = matchMedia('(max-width: 800px) and (orientation: portrait)').matches
    span = Math.max(compact ? 21.45 : 30.8, (compact ? 15 : 16.2) * width / height)
    offset = compact ? 0 : .144
    vertical = compact ? .055 : .047
    const half = span * height / width / 2
    Object.assign(camera, { left: -span / 2, right: span / 2, top: half, bottom: -half })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75, 2400 / width))
    renderer.setSize(width, height, false)
    fitIsland()
    updated = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    if (view.paused || (!updated && reduced.matches)) return
    const dt = Math.min((now - last) / 1000, .08)
    last = now
    const instant = reduced.matches || !now
    if (!instant) elapsed += dt
    const t = reduced.matches ? 0 : elapsed
    const traveling = transition < 1
    transition = instant ? 1 : Math.min(1, transition + dt / 1.18)
    if (traveling && transition === 1) renderer.shadowMap.needsUpdate = true
    const lerp = instant ? 1 : 1 - Math.exp(-(2 + 8 * transition) * dt)
    const c = chapters[view.chapter]
    const home = view.chapter === 0
    const wide = !!islandWidths[view.chapter]
    if (!view.orbit) {
      const [base, top] = silhouettes[view.chapter]
      const pitch = elevations[view.chapter]
      const travel = Math.sin(transition * Math.PI)
      if (wide) target.set(0, 1.68, 0)
      else target.set(c.x, home ? 1.55 : .52 + (base + top) / (2 * Math.cos(pitch)), c.z)
      const parallax = reduced.matches ? 0 : home || wide ? .038 : .095
      const angle = bearings[view.chapter] + pointer.x * parallax + peek.x
      const elevation = pitch + pointer.y * parallax * .5 + peek.y + .18 * travel
      const delta = angle - spherical.theta
      spherical.theta += Math.atan2(Math.sin(delta), Math.cos(delta)) * lerp
      spherical.phi += (Math.PI / 2 - elevation - spherical.phi) * lerp
      orbit.target.lerp(target, lerp)
      camera.position.setFromSpherical(spherical).add(orbit.target)
      camera.lookAt(orbit.target)
      const fill = offset ? .59 : .64
      const zoom = wide ? islandZoom : home ? 1 : Math.min(span / 6.7, span * height / width * fill / (top - base))
      const arrival = T.MathUtils.smootherstep(transition, .06, 1)
      camera.zoom = T.MathUtils.lerp(flightZoom, zoom, arrival) * (1 - .29 * travel * travel)
    } else {
      orbit.enableDamping = !reduced.matches
      if (orbitZoom) {
        camera.zoom += (orbitZoom - camera.zoom) * lerp
        if (Math.abs(camera.zoom - orbitZoom) < .001) orbitZoom = 0
      }
      orbit.update()
      spherical.setFromVector3(point.subVectors(camera.position, orbit.target))
    }
    // Optical framing leaves space for the editorial text without skewing the scene.
    const x = view.orbit ? 0 : wide ? islandOffset : home ? offset : offset * 1.07
    const y = view.orbit ? .02 : wide ? .04 : home ? vertical : offset ? .057 : .067
    const prevX = camera.view?.offsetX ?? -x * width
    const prevY = camera.view?.offsetY ?? -y * height
    camera.setViewOffset(width, height, T.MathUtils.lerp(prevX, -x * width, lerp),
      T.MathUtils.lerp(prevY, -y * height, lerp), width, height)
    if (instant) night = nightGoal
    else if (nightStarted) {
      const t = Math.min(1, (now - nightStarted) / 1100)
      night = nightFrom + (nightGoal - nightFrom) * (t * t * (3 - 2 * t))
      if (t >= 1) nightStarted = 0
    }
    landmarks.forEach((building, i) => {
      const active = !view.orbit && view.chapter === i + 1
      const scale = active ? (wide ? 1.16 : 1.085) : hover === i + 1 && !reduced.matches ? 1.048 : 1
      building.scale.setScalar(T.MathUtils.lerp(building.scale.x, scale, lerp))
      // Clear the sightline to the stairs when approaching the pavilion from the south.
      const foreground = !view.orbit && view.chapter === 5 && i === 2
      building.position.y = T.MathUtils.lerp(building.position.y, foreground ? -2.9 : .52, lerp)
    })
    gardens.forEach((plants, index) => {
      const active = !view.orbit && view.chapter === index
      plants.scale.y = T.MathUtils.lerp(plants.scale.y, active ? (wide ? .57 : .18) : 1, lerp)
    })
    sky.intensity = 1.92 - 1.36 * night
    sky.color.set(0xe6f5ff).lerp(nightSky, night)
    sky.groundColor.set(0xffdfc1).lerp(nightGround, night)
    sun.color.set(0xfff2d7).lerp(moon, night)
    sun.intensity = 2.32 - 1.26 * night
    light.emissiveIntensity = night * 1.9
    boat.position.set(3.15 + Math.sin(t * .27) * 1.22, -.02 + Math.sin(t * 1.8) * .052, 8.32)
    boat.rotation.set(0, -.44, Math.sin(t * 1.82) * .065)
    shuttle.position.set(3.14 * Math.sin(t * .46), .59, 1.77 + .22 * Math.cos(t * .46))
    shuttle.rotation.y = Math.atan2(.22 * Math.sin(t * .46), 3.14 * Math.cos(t * .46))
    animateWildlife(t)
    motion.animate(t, dt, view.orbit ? 0 : view.chapter, night, reduced.matches, transition)
    renderer.render(scene, camera)
    if (!view.orbit && (home || wide)) {
      if (wide) {
        const building = landmarks[view.chapter - 1]
        building.localToWorld(point.set(0, c.height + .45, 0)).project(camera)
        marker.style.translate = `${(point.x + 1) * width / 2}px ${(1 - point.y) * height / 2}px`
        marker.style.opacity = String(T.MathUtils.smoothstep(transition, .76, 1))
      }
      motion.host.localToWorld(point.set(0, 1, 0)).project(camera)
      const x = (point.x + 1) * width / 2
      let y = (1 - point.y) * height / 2
      const below = !offset && y + 1.15 * width * camera.zoom / span + 58 < height
      if (below) y += 1.15 * width * camera.zoom / span
      speech.classList.toggle('below', below)
      speech.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      const margin = width < 800 ? 98 : 120
      speech.style.setProperty('--shift', `${(T.MathUtils.clamp(x, margin, width - margin) - x).toFixed(1)}px`)
    }
    if (home && !view.orbit) {
      pins.forEach((pin, i) => {
        const ch = chapters[i + 1]
        point.set(ch.x, ch.height + .73, ch.z).project(camera)
        const x = ((point.x + 1) * width / 2).toFixed(1)
        const y = ((1 - point.y) * height / 2).toFixed(1)
        pin.style.translate = `calc(${x}px - 50%) calc(${y}px - 100% - var(--stem))`
      })
    }
    updated = false
  }
  tick(0)
  orbit.saveState()
  const invalidate = () => { updated = true }
  orbit.addEventListener('change', invalidate)
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    cursor.set((e.clientX - rect.left) / width * 2 - 1, 1 - (e.clientY - rect.top) / height * 2)
    ray.setFromCamera(cursor, camera)
    let nearest = Infinity, index = 0
    for (const landmark of landmarks) {
      inverse.copy(landmark.matrixWorld).invert()
      localRay.copy(ray.ray).applyMatrix4(inverse)
      if (!localRay.intersectsBox(landmark.userData.bounds)) continue
      const intersection = ray.intersectObject(landmark)[0]
      if (intersection && intersection.distance < nearest) {
        nearest = intersection.distance
        index = landmark.userData.index
      }
    }
    return index
  }
  function highlight(index: number) {
    if (hover === index) return
    if (hover) pins[hover - 1].classList.remove('highlight')
    hover = index
    if (hover) pins[hover - 1].classList.add('highlight')
    updated = true
  }
  let startX = 0, startY = 0, dragging = false
  function pointerDown(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    dragging = !view.orbit && e.pointerType === 'mouse'
    if (dragging) canvas.setPointerCapture(e.pointerId)
    startX = e.clientX
    startY = e.clientY
  }
  function pointerUp(e: PointerEvent) {
    dragging = false
    peek.set(0, 0)
    updated = true
    canvas.style.cursor = 'grab'
    if (e.type === 'pointercancel' || !e.isPrimary || e.button !== 0 || Math.hypot(e.clientX - startX, e.clientY - startY) > 8) return
    const index = hit(e)
    if (index) select(index)
  }
  function pointerMove(e: PointerEvent) {
    if (dragging) {
      peek.set(T.MathUtils.clamp((startX - e.clientX) / width * 3, -1.1, 1.1),
        T.MathUtils.clamp((e.clientY - startY) / height, -.19, .35))
      highlight(0)
      canvas.style.cursor = 'grabbing'
      updated = true
      return
    }
    const index = hit(e)
    if (e.pointerType === 'mouse') pointer.copy(cursor)
    highlight(index)
    canvas.style.cursor = index ? 'pointer' : 'grab'
  }
  function pointerLeave() {
    pointer.set(0, 0)
    highlight(0)
  }
  canvas.addEventListener('pointerdown', pointerDown)
  canvas.addEventListener('pointerup', pointerUp)
  canvas.addEventListener('pointermove', pointerMove)
  canvas.addEventListener('pointercancel', pointerUp)
  canvas.addEventListener('pointerleave', pointerLeave)
  return {
    highlight,
    currentProject: motion.currentProject,
    zoomBy(factor: number) {
      orbitZoom = T.MathUtils.clamp((orbitZoom || camera.zoom) * factor, orbit.minZoom, orbit.maxZoom)
      updated = true
    },
    resetView() {
      orbitZoom = 0
      orbit.reset()
      updated = true
    },
    update(next: View, card: HTMLElement | null, ribbon: HTMLElement | null) {
      if (next.chapter !== view.chapter || next.orbit !== view.orbit) {
        flightZoom = camera.zoom
        transition = 0
        orbitZoom = 0
        highlight(0)
        canvas.style.cursor = 'grab'
      }
      orbit.enabled = next.orbit
      const goal = Number(next.night)
      if (!nightReady) {
        night = nightFrom = nightGoal = goal
        nightReady = true
      } else if (goal !== nightGoal) {
        nightFrom = night
        nightGoal = goal
        nightStarted = performance.now()
      }
      view = next
      if (intro !== card || banner !== ribbon) {
        intro = card
        banner = ribbon
        fitIsland()
      }
      updated = true
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', pointerDown)
      canvas.removeEventListener('pointerup', pointerUp)
      canvas.removeEventListener('pointermove', pointerMove)
      canvas.removeEventListener('pointercancel', pointerUp)
      canvas.removeEventListener('pointerleave', pointerLeave)
      orbit.dispose()
      motion.dispose()
      scene.traverse(m => {
        if (m instanceof T.InstancedMesh) {
          m.dispose()
          m.geometry.dispose()
        }
      })
      light.dispose()
      clay.dispose()
      shade.dispose()
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
