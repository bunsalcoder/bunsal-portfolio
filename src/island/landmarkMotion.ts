import * as T from 'three'
import { projects } from '../data/projects'
import { pier } from './model'

const tau = 2 * Math.PI
const navy = 0x16354b, paper = 0xfff5da, coral = 0xf04929, gold = 0xffbc39

// The moving parts share the tour's render loop, clock and reduced-motion setting.
export function addLandmarkMotion(landmarks: T.Group[], world: T.Group) {
  const [studio, tower, arcade, station, pavilion, harbor] = landmarks
  const cube = new T.BoxGeometry()
  const sphere = new T.SphereGeometry(1, 16, 12)
  const paints = new Map<number, T.MeshStandardMaterial>()
  const geometries = new Set<T.BufferGeometry>()
  function pivot(parent: T.Group, x: number, y: number, z: number) {
    const part = new T.Group()
    part.position.set(x, y, z)
    parent.add(part)
    return part
  }
  function piece(parent: T.Group, shape: T.BufferGeometry, color: number, x: number, y: number, z: number,
    width: number, height = width, depth = width) {
    if (!paints.has(color)) paints.set(color, new T.MeshStandardMaterial({ color }))
    const mesh = new T.Mesh(shape, paints.get(color))
    mesh.position.set(x, y, z)
    mesh.scale.set(width, height, depth)
    parent.add(mesh)
    geometries.add(shape)
    return mesh
  }

  // Stand on the pier independently of the lighthouse's hover and focus scale.
  const host = pivot(world, pier.x + .159, pier.deck, pier.start + 2.39)
  host.rotation.y = -.35
  host.scale.setScalar(1.15)
  const skin = 0xe7a26e
  for (const s of [-1, 1]) {
    piece(host, cube, navy, .073 * s, .137, 0, .11, .24, .13)
    piece(host, sphere, paper, .073 * s, .05, .032, .08, .052, .116)
    piece(host, sphere, navy, .078 * s, .625, .161, .018, .029, .017)
  }
  piece(host, sphere, 0x168c89, 0, .35, 0, .17, .226, .135)
  piece(host, sphere, skin, 0, .641, 0, .203, .204, .178)
  piece(host, sphere, 0x392633, -.008, .752, -.031, .215, .145, .197).rotation.z = -.18
  piece(host, sphere, gold, 0, .835, -.029, .223, .112, .21)
  piece(host, sphere, gold, 0, .801, .154, .197, .026, .12)
  piece(host, sphere, skin, -.185, .32, 0, .054, .127, .06)
  const arm = pivot(host, .14, .445, 0)
  piece(arm, sphere, 0x168c89, 0, .08, 0, .065, .113, .07)
  piece(arm, sphere, skin, 0, .219, 0, .063, .1, .066)
  const vapor = new T.MeshBasicMaterial({ transparent: true, opacity: .48, depthWrite: false })
  const smoke = Array.from({ length: 4 }, () => {
    const puff = new T.Mesh(sphere, vapor)
    studio.add(puff)
    return puff
  })

  // Satellite orbits draw the eye to the observatory dome.
  const satellites = pivot(tower, 0, 4.81, 0)
  const path = new T.TorusGeometry(1.16, .018, 6, 66)
  const nodes = [0x51e6ff, gold, 0xf8795d].map((color, i) => {
    const track = pivot(satellites, 0, 0, 0)
    track.rotation.set(.92, i * tau / 3, 0, 'YXZ')
    piece(track, path, paper, 0, 0, 0, 1)
    return piece(track, sphere, color, 0, 0, 0, .117)
  })

  // The marquee shows the actual project that opens when the arcade is selected.
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 432
  const ctx = canvas.getContext('2d')!
  const poster = new T.CanvasTexture(canvas)
  poster.colorSpace = T.SRGBColorSpace
  const screen = new T.Mesh(new T.PlaneGeometry(2.24, 1.25), new T.MeshBasicMaterial({ map: poster }))
  screen.position.set(0, 2.28, 1.25)
  arcade.add(screen)
  let project = 0, slideTime = 0, drawn = -1
  function drawPoster() {
    const item = projects[project]
    const accent = ['#80f2dc', '#ffce78', '#77c5ff', '#ff8e75'][project]
    ctx.fillStyle = '#10263d'
    ctx.fillRect(0, 0, 768, 432)
    ctx.textAlign = 'center'
    ctx.fillStyle = accent
    ctx.font = 'bold 92px monospace'
    ctx.fillText(['{…}', '>_', '[ ]', 'git'][project] ?? '</>', 384, 140)
    ctx.fillStyle = '#fff8e4'
    ctx.font = 'bold 72px "DM Sans", sans-serif'
    ctx.fillText(item.name, 384, 252, 685)
    ctx.font = '500 32px "DM Sans", sans-serif'
    ctx.fillStyle = accent
    ctx.fillText(item.technologies.slice(0, 3).join('   ·   '), 384, 322, 660)
    projects.forEach((_, i) => {
      ctx.fillStyle = i === project ? accent : '#506077'
      ctx.fillRect(384 + (i - projects.length / 2) * 46 + 4, 378, 38, 7)
    })
    poster.needsUpdate = true
    drawn = project
  }

  // All four faces use Phnom Penh time (UTC+7, no daylight saving).
  const hands = Array.from({ length: 4 }, (_, i) => {
    const face = pivot(station, 0, 3.22, 0)
    face.rotation.y = i * Math.PI / 2
    piece(face, sphere, gold, 0, 0, 1.055, .052)
    return [.26, .37, .41].map((length, j) => {
      const hand = pivot(face, 0, 0, 1.01 + j * .014)
      piece(hand, cube, j === 2 ? coral : navy, 0, length / 2, 0, [.062, .038, .016][j], length, .012)
      return hand
    })
  })
  const pendulum = pivot(station, 0, 2.55, 0)
  pendulum.rotation.y = -Math.PI / 2
  const bob = pivot(pendulum, 0, 0, 1.1)
  piece(bob, cube, navy, 0, -.32, 0, .045, .68, .048)
  piece(bob, sphere, gold, 0, -.68, 0, .168, .168, .062)

  const lamps = [-1, 1].map(s => {
    const lamp = pivot(pavilion, 1.82 * s, 2.54, 1.74)
    piece(lamp, cube, navy, 0, -.14, 0, .03, .31, .03)
    piece(lamp, sphere, coral, 0, -.47, 0, .188, .25, .188)
    for (const y of [-.26, -.68]) piece(lamp, cube, gold, 0, y, 0, .23, .067, .23)
    piece(lamp, cube, gold, 0, -.85, 0, .036, .34, .036)
    return lamp
  })
  const scroll = pivot(pavilion, 0, 1.7, 1.88)
  piece(scroll, cube, paper, 0, 0, 0, .89, 1.13, .05)
  const roll = new T.CylinderGeometry(.075, .075, 1.11, 12)
  for (const s of [-1, 1]) piece(scroll, roll, gold, 0, .55 * s, 0, 1).rotation.z = Math.PI / 2
  for (let i = 0; i < 4; i++) piece(scroll, cube, navy, 0, .32 - i * .121, .033, i === 0 ? .34 : .61, .032, .016)
  piece(scroll, sphere, coral, .18, -.27, .047, .13, .13, .052)

  // Taper the light to transparency instead of drawing a solid cone across the harbor.
  const rotor = pivot(harbor, 0, 3.74, 0)
  const beamGeo = new T.CylinderGeometry(.12, .87, 4.8, 32, 1, true)
  const beamMaterial = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { strength: { value: .4 } },
    vertexShader: `varying float fade;
      void main() { fade = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying float fade; uniform float strength;
      void main() { gl_FragColor = vec4(1., .76, .27, fade * fade * strength); }`,
  })
  const beam = new T.Mesh(beamGeo, beamMaterial)
  beam.position.x = 2.77
  beam.rotation.z = Math.PI / 2
  beam.raycast = () => {}
  rotor.add(beam)
  const letter = pivot(harbor, 1.58, 1.62, .56)
  piece(letter, cube, paper, 0, 0, 0, .62, .39, .06)
  for (const s of [-1, 1]) piece(letter, cube, coral, .14 * s, .066, .038, .35, .027, .014).rotation.z = .61 * s
  piece(letter, sphere, coral, 0, -.031, .035, .055)

  return {
    host,
    currentProject: () => project,
    animate(t: number, dt: number, chapter: number, night: number, still: boolean, flight: number) {
      const reveal = T.MathUtils.smootherstep(flight, .46, .96)
      arm.rotation.z = -.76 + Math.sin(t * 5) * .41
      host.rotation.z = Math.sin(t * 2.5) * .034
      smoke.forEach((puff, i) => {
        const phase = (t * .38 + i / smoke.length) % 1
        puff.visible = chapter === 1 && reveal > 0
        puff.position.set(-.92 - phase * .54, 3.54 + phase * 1.06, -.48)
        puff.scale.setScalar(.17 * reveal * Math.sin(phase * Math.PI))
      })
      satellites.visible = chapter === 2
      satellites.scale.setScalar(.01 + .99 * reveal)
      satellites.rotation.y = t * .31
      nodes.forEach((node, i) => {
        const a = t * 1.3 + i * tau / 3
        node.position.set(Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0)
      })
      screen.visible = chapter === 3
      if (screen.visible) {
        if (!still && flight === 1) slideTime += dt
        if (slideTime >= 4) {
          project = (project + 1) % projects.length
          slideTime = 0
        }
        if (drawn !== project) drawPoster()
        screen.scale.y = reveal * T.MathUtils.smoothstep(4 - slideTime, 0, .25)
        if (!still && project !== 0) screen.scale.y *= T.MathUtils.smoothstep(slideTime, 0, .25)
      } else {
        slideTime = 0
        project = 0
      }
      const seconds = Date.now() / 1000 + 7 * 3600
      for (const [hour, minute, second] of hands) {
        hour.rotation.z = -tau * (seconds % 43200) / 43200
        minute.rotation.z = -tau * (seconds % 3600) / 3600
        second.rotation.z = -tau * (seconds % 60) / 60
      }
      bob.rotation.z = .45 * Math.sin(t * Math.PI)
      lamps.forEach((lamp, i) => { lamp.rotation.z = .13 * Math.sin(t * 1.9 + i) })
      scroll.visible = chapter === 5
      scroll.scale.y = .01 + .99 * reveal
      scroll.position.y = 1.78 + Math.sin(t * 2.1) * .074
      scroll.rotation.set(-.29, .15 * Math.sin(t * 1.4), 0)
      rotor.rotation.y = t * .93
      beam.visible = chapter === 6 || night > .1
      beamMaterial.uniforms.strength.value = .36 + .48 * night
      letter.visible = chapter === 6
      letter.scale.setScalar(.01 + .99 * reveal)
      letter.position.y = 1.14 + reveal * (.64 + .12 * Math.sin(t * 2.6))
      letter.rotation.set(-.12, .75, .12 * Math.sin(t * 1.8), 'YXZ')
    },
    dispose() {
      paints.forEach(m => m.dispose())
      geometries.forEach(g => g.dispose())
      vapor.dispose()
      poster.dispose()
      screen.geometry.dispose()
      screen.material.dispose()
      beamGeo.dispose()
      beamMaterial.dispose()
    },
  }
}
