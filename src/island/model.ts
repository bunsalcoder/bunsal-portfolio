import * as T from 'three'
import { chapters } from './chapters'

const ivory = 0xfff2cf, white = 0xfffdf5, red = 0xf34b29, tile = 0xbb3825
const blue = 0x23455a, glass = 0x226480, teal = 0x139b99, gold = 0xffb32e
const wood = 0x9e5631, sand = 0xffcf85, green = 0x459842
const tau = Math.PI * 2
export const pier = { x: 5.48, start: 3.48, deck: .565 }

// Model in local coordinates; batch repeated shapes once, after all transforms.
export function makeIsland() {
  const world = new T.Group()
  const clay = new T.MeshStandardMaterial({ roughness: .85 })
  const light = new T.MeshStandardMaterial({ emissive: 0xffac40, emissiveIntensity: 0 })
  const shapes = new Map<string, T.BufferGeometry>()
  const cube = new T.BoxGeometry()
  const sphere = new T.SphereGeometry(1, 12, 8)
  const stone = new T.DodecahedronGeometry(1)
  const landmarks: T.Group[] = []
  let seed = 413
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function group(parent: T.Group, x: number, y: number, z: number, angle = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    g.rotation.y = angle
    parent.add(g)
    return g
  }
  function shape(g: T.Group, geo: T.BufferGeometry, color: number, x: number, y: number, z: number, w: number, h: number, d: number, lit = false) {
    const m = new T.Mesh(geo, lit ? light : clay)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    m.userData.tint = color
    g.add(m)
    return m
  }
  function box(g: T.Group, color: number, x: number, y: number, z: number, w: number, h: number, d: number, lit = false) {
    return shape(g, cube, color, x, y, z, w, h, d, lit)
  }
  function ball(g: T.Group, color: number, x: number, y: number, z: number, w: number, h = w, d = w, lit = false) {
    return shape(g, sphere, color, x, y, z, w, h, d, lit)
  }
  function drum(g: T.Group, color: number, x: number, y: number, z: number, r: number, h: number, taper = 1, sides = 24) {
    const key = `${taper}/${sides}`
    if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(taper, 1, 1, sides))
    return shape(g, shapes.get(key)!, color, x, y, z, r, h, r)
  }
  function batch(root: T.Group, castShadow = true) {
    const batches = new Map<string, T.Mesh[]>()
    root.updateMatrixWorld()
    root.traverse(m => {
      if (!(m instanceof T.Mesh)) return
      const key = `${m.geometry.id}/${m.material.id}`
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key)!.push(m)
    })
    root.clear()
    for (const items of batches.values()) {
      const mesh = new T.InstancedMesh(items[0].geometry, items[0].material, items.length)
      items.forEach((m, i) => {
        mesh.setMatrixAt(i, m.matrixWorld)
        mesh.setColorAt(i, new T.Color(m.userData.tint))
      })
      mesh.castShadow = castShadow
      mesh.receiveShadow = true
      root.add(mesh)
    }
  }

  const segments = 128
  function shoreline(a: number) {
    return 1 + .046 * Math.sin(5 * a) + .027 * Math.cos(8 * a) + .015 * Math.cos(13 * a)
  }

  // Narrow the beach at the pier so its outer posts stand in the water.
  function beachPoint(a: number, t: number) {
    const width = 1 - .78 * Math.max(0, Math.cos(a + .96)) ** 26
    const r = shoreline(a)
    return new T.Vector3(
      (8.22 + 1.77 * t * width) * r * Math.cos(a),
      .23 - .35 * t,
      -(6.24 + 1.56 * t * width) * r * Math.sin(a),
    )
  }

  // A single sand surface ends at sea level, with no outer wall.
  const beach = new T.RingGeometry(0, 1, segments, 2)
  const positions = beach.getAttribute('position')
  for (let i = 0; i <= segments; i++) {
    const a = i * tau / segments
    positions.setXYZ(i, 0, .23, 0)
    for (const t of [0, 1]) {
      const { x, y, z } = beachPoint(a, t)
      positions.setXYZ((t + 1) * (segments + 1) + i, x, y, z)
    }
  }
  beach.computeVertexNormals()
  shape(world, beach, 0xffd38a, 0, 0, 0, 1, 1, 1)
  // Scatter a few patches of coarse sand without changing the island's random seed.
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4
    const { x, y, z } = beachPoint(a, .56 + .29 * Math.sin(i * 7.3))
    const color = i % 3 ? 0xeeb567 : ivory
    ball(world, color, x, y + .012, z, .074, .023, .045)
    ball(world, color, x + .12, y + .018, z - .06, .039, .018, .03)
  }

  function coast(rx: number, rz: number, y: number, color: number) {
    const outline = new T.Shape()
    for (let i = 0; i < segments; i++) {
      const a = i * tau / segments
      const r = shoreline(a)
      const x = rx * r * Math.cos(a), z = rz * r * Math.sin(a)
      if (!i) outline.moveTo(x, z)
      else outline.lineTo(x, z)
    }
    const m = shape(world, new T.ExtrudeGeometry(outline, {
      depth: .3, bevelSize: .13, bevelThickness: .1, bevelSegments: 3,
    }), color, 0, y - .4, 0, 1, 1, 1)
    m.rotation.x = -Math.PI / 2
  }
  coast(8.35, 6.33, .38, 0xe8ad60)
  coast(8.22, 6.24, .52, 0x88c947)
  const land = group(world, 0, .52, 0)
  // Paved promenade across the island and connecting paths.
  box(land, sand, 0, .016, 1.78, 13.7, .04, 1.02)
  for (const x of [-2.7, 2.7]) box(land, sand, x, .018, .4, .94, .04, 8.15)
  for (let i = 0; i < 30; i++) box(land, ivory, i * .44 - 6.4, .05, 1.78, .39, .015, .6)
  for (let i = 0; i < 86; i++) {
    const a = i * tau / 86
    if (Math.sin(a) > .72 || random() < .22) continue
    const r = .2 + random() * .53
    const rock = shape(land, stone, [0x95928a, 0xc6ae94, 0x817b77, 0xa9a498][i % 4],
      8.4 * Math.cos(a), -.21, 6.46 * Math.sin(a), r, r * 1.2, r * .93)
    rock.rotation.set(.3, a, random())
  }

  function building(i: number, width: number, depth: number) {
    const { x, z, angle, height } = chapters[i]
    const g = group(land, x, 0, z, angle)
    g.userData.index = i
    g.userData.bounds = new T.Box3(
      new T.Vector3(-width * .6, 0, -depth * .65),
      new T.Vector3(width * .6, height + .5, depth * .65),
    )
    landmarks.push(g)
    box(g, ivory, 0, .1, 0, width + .24, .2, depth + .24)
    return g
  }
  function windows(g: T.Group, n: number, w: number, y: number, z: number, h: number) {
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * w / n
      box(g, white, x, y, z, w / n * .78, h + .12, .09)
      box(g, glass, x, y, z + .055, w / n * .63, h, .06, true)
      box(g, ivory, x, y, z + .095, .035, h, .03)
      box(g, ivory, x, y + h * .21, z + .095, w / n * .63, .04, .03)
    }
  }
  function roof(g: T.Group, y: number, width: number, depth: number, h: number, color: number, trim = white) {
    const cap = drum(g, color, 0, y + h / 2, 0, width / Math.SQRT2, h, .28, 4)
    cap.rotation.y = Math.PI / 4
    // Scale the square in parent space to form a rectangular hip roof.
    const pivot = group(g, 0, 0, 0)
    pivot.add(cap)
    pivot.scale.z = depth / width
    box(g, trim, 0, y, 0, width + .04, .105, depth + .04)
    box(g, color, 0, y + h, 0, width * .31, .09, depth * .31)
  }
  function flag(g: T.Group, x: number, y: number, z: number) {
    drum(g, wood, x, y + .55, z, .027, 1.1)
    box(g, red, x + .33, y + .88, z, .65, .36, .034)
    box(g, white, x + .33, y + .88, z, .65, .09, .04)
  }
  const villa = building(1, 2.95, 2.18)
  box(villa, 0xffce79, 0, 1.26, 0, 2.85, 2.2, 2.05)
  for (const y of [.71, 1.8]) {
    windows(villa, 3, 2.62, y, 1.03, .68)
    for (const sign of [-1, 1]) windows(group(villa, sign * 1.43, 0, 0, sign * Math.PI / 2), 2, 1.85, y, 0, .68)
  }
  box(villa, teal, 0, .69, 1.14, .65, 1.08, .12)
  box(villa, ivory, 0, .12, 1.49, 1.95, .18, .9)
  box(villa, wood, 0, .225, 1.49, .77, .035, .37)
  box(villa, glass, 0, .77, 1.21, .49, .53, .025, true)
  ball(villa, gold, .24, .59, 1.24, .048)
  for (const s of [-1, 1]) {
    const x = 1.13 * s
    drum(villa, tile, x, .29, 1.39, .14, .37, 1.4)
    drum(villa, wood, x, .5, 1.39, .044, .24)
    ball(villa, green, x, .73, 1.39, .245, .31, .245)
    box(villa, wood, x * .78, 1.57, 1.19, .72, .15, .26)
    for (let j = -2; j <= 2; j++) {
      ball(villa, green, x * .78 + j * .13, 1.66, 1.19, .107)
      ball(villa, j % 2 ? 0xff688b : white, x * .78 + j * .13, 1.72, 1.25, .065)
    }
  }
  box(villa, white, 0, 1.32, 0, 3.02, .13, 2.26)
  roof(villa, 2.36, 3.36, 2.57, .94, red)
  for (let row = 1; row <= 5; row++) {
    const t = row / 6
    box(villa, 0xdd4226, 0, 2.36 + t * .94, 1.285 * (1 - .72 * t), 3.36 * (1 - .72 * t), .025, .036)
  }
  box(villa, ivory, -.92, 3, -.48, .4, .96, .45)
  box(villa, tile, -.92, 3.46, -.48, .51, .15, .54)
  for (let i = -5; i <= 5; i++) {
    const color = i % 2 ? teal : ivory
    box(villa, color, i * .24, 1.3, 1.39, .24, .08, .72).rotation.x = .29
    ball(villa, color, i * .24, 1.15, 1.72, .12, .13, .055)
  }

  const tower = building(2, 2.55, 2.3)
  for (let i = 0; i < 5; i++) {
    const r = 1.29 - i * .08, y = .25 + i * .81
    drum(tower, white, 0, y, 0, r + .1, .2, 1, 32)
    drum(tower, i % 2 ? 0x2086af : 0x209fc0, 0, y + .41, 0, r, .7, 1, 32)
    for (let j = 0; j < 14; j++) {
      const a = tau * j / 14
      drum(tower, ivory, r * Math.cos(a), y + .41, r * Math.sin(a), .046, .74, 1, 6)
    }
  }
  drum(tower, white, 0, 4.3, 0, 1.03, .2)
  ball(tower, 0x61d4e5, 0, 4.39, 0, .8, .72, .8, true)
  for (let j = 0; j < 16; j++) {
    const edge = group(tower, 0, 0, 0, j * tau / 16)
    box(edge, blue, 0, 4.48, .97, .028, .32, .028)
    box(edge, white, 0, 4.65, .97, .4, .035, .035)
    if (j % 2 === 0) box(edge, teal, 0, .31, 1.33, .32, .08, .08, true)
  }
  drum(tower, blue, .7, 4.83, 0, .03, 1.16)
  ball(tower, red, .7, 5.42, 0, .09)
  const entrance = group(tower, 0, 0, 0, 2.05)
  box(entrance, ivory, 0, .63, 1.27, 1.08, 1.08, .24)
  box(entrance, blue, 0, .63, 1.41, .88, 1, .06)
  for (const x of [-.2, .2]) box(entrance, glass, x, .64, 1.46, .34, .81, .04, true)
  box(entrance, teal, 0, 1.2, 1.51, 1.24, .1, .78)
  box(entrance, ivory, 0, .09, 1.62, 1.19, .16, .45)
  for (const s of [-1, 1]) {
    const rack = group(entrance, s * .89, 0, 1.1, s * .55)
    box(rack, blue, 0, .66, 0, .44, 1, .34)
    for (let k = 0; k < 5; k++) {
      box(rack, glass, 0, .33 + k * .16, .18, .38, .11, .04)
      ball(rack, k % 2 ? 0x46ffcf : gold, -.12, .33 + k * .16, .208, .035, .035, .03, true)
    }
  }

  const theater = building(3, 3.05, 1.91)
  box(theater, 0xffae37, 0, 1.4, 0, 2.95, 2.48, 1.81)
  box(theater, ivory, 0, 2.66, 0, 3.12, .19, 2)
  box(theater, teal, 0, 2.8, 0, 2.86, .12, 1.81)
  windows(theater, 4, 2.72, .7, .92, .9)
  box(theater, red, 0, 1.33, 1.18, 3.25, .23, .87)
  for (let j = -7; j <= 7; j++) ball(theater, ivory, j * .21, 1.34, 1.62, .055, .055, .055, true)
  box(theater, ivory, 0, 2.28, .99, 2.43, 1.42, .21)
  box(theater, blue, 0, 2.28, 1.11, 2.24, 1.25, .05)
  box(theater, 0x5bf5cf, 0, 2.28, 1.16, .115, .85, .06).rotation.z = -.31
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) box(theater, white, .57 * s, 2.28 + t * .14, 1.16, .5, .115, .08).rotation.z = -s * t * .67
    box(theater, red, s * 1.35, 2.12, .95, .12, 1.29, .12)
  }
  flag(theater, -.99, 2.8, -.34)

  const clock = building(4, 1.85, 1.85)
  box(clock, 0xffbf64, 0, 1.96, 0, 1.71, 3.76, 1.71)
  for (const y of [.24, 1.5, 2.53, 3.91]) box(clock, ivory, 0, y, 0, 1.97, .16, 1.97)
  for (let i = 0; i < 4; i++) {
    const side = group(clock, 0, 0, 0, i * Math.PI / 2)
    windows(side, 2, 1.37, 1.97, .86, .64)
    windows(side, 2, 1.37, .9, .86, .8)
    for (const s of [-1, 1]) box(side, ivory, s * .79, 2, .86, .14, 3.6, .09)
    ball(side, blue, 0, 3.22, .88, .57, .57, .08)
    ball(side, white, 0, 3.22, .94, .49, .49, .06, true)
    for (let tick = 0; tick < 12; tick++) {
      const a = tick * tau / 12
      box(side, blue, .421 * Math.sin(a), 3.22 + .421 * Math.cos(a), .98,
        .023, tick % 3 === 0 ? .092 : .053, .026).rotation.z = -a
    }
    for (const x of [-.6, .6]) {
      drum(side, wood, x, .36, 1.06, .14, .38, 1.25, 8)
      ball(side, green, x, .71, 1.06, .22, .38, .22)
    }
  }
  roof(clock, 3.98, 2.34, 2.34, 1.04, teal)
  drum(clock, gold, 0, 5.34, 0, .18, .7, 0)

  // Layered Khmer-inspired pavilion with swept eaves, gilded ridges and a central spire.
  const hall = building(5, 3.9, 3.02)
  for (let i = 0; i < 4; i++) {
    box(hall, i % 2 ? ivory : 0xe6a149, 0, .2 + i * .2, 0, 4.4 - .2 * i, .22, 3.25 - .14 * i)
    box(hall, ivory, 0, .21 + i * .2, 2.07 - i * .15, 1.52, .2, .51)
  }
  box(hall, 0xda6035, 0, 1.72, 0, 3.22, 1.81, 2.27)
  for (const s of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const x = i * .85
      box(hall, blue, x * .78, 1.6, s * 1.15, .47, 1.33, .11, true)
      drum(hall, ivory, x, 1.68, s * 1.31, .115, 1.73, .83, 8)
      for (const y of [.96, 2.43]) drum(hall, gold, x, y, s * 1.31, .18, .2, 1, 8)
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = 2.57 + i * .69, w = 4.73 - i * .87, d = 3.61 - i * .69
    roof(hall, y, w, d, 1.04, i === 1 ? tile : red, gold)
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      const ridge = group(hall, s * w / 2, y, t * d / 2, Math.atan2(-s * w, -t * d))
      const length = .36 * Math.hypot(w, d)
      box(ridge, gold, 0, .52, length / 2, .11, .11, Math.hypot(length, 1.04)).rotation.x = -Math.atan2(1.04, length)
      drum(ridge, gold, 0, .23, -.086, .108, .61, 0, 8).rotation.x = -.43
    }
  }
  for (let j = 0; j < 5; j++) {
    drum(hall, gold, 0, 5.03 + j * .21, 0, .64 - j * .09, .28, .7, 8)
  }
  drum(hall, gold, 0, 6.3, 0, .23, 1.21, 0, 8)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (1.08 + j * .28)
      drum(hall, gold, x, 1.13, 1.58, .052, .6, 1, 8)
      ball(hall, gold, x, 1.45, 1.58, .082)
    }
    box(hall, gold, 1.51 * s, 1.36, 1.58, 1.04, .065, .086)
  }

  const beacon = building(6, 1.83, 1.82)
  for (let i = 0; i < 5; i++) drum(beacon, i % 2 ? red : white, 0, .48 + .6 * i, 0, .86 - i * .077, .61, .9)
  box(beacon, blue, 0, .56, .8, .47, .88, .08)
  for (const y of [1.69, 2.71]) ball(beacon, blue, 0, y, .84 - y * .126, .15, .2, .08)
  drum(beacon, blue, 0, 3.24, 0, .85, .18)
  drum(beacon, red, 0, 3.38, 0, .58, .18)
  ball(beacon, gold, 0, 3.71, 0, .46, .55, .46, true)
  for (let j = 0; j < 8; j++) {
    const a = tau * j / 8
    drum(beacon, blue, Math.cos(a) * .49, 3.77, Math.sin(a) * .49, .037, .84, 1, 6)
    const rail = group(beacon, 0, 0, 0, a)
    box(rail, blue, 0, 3.48, .79, .03, .32, .03)
    box(rail, blue, 0, 3.64, .79, .67, .036, .036)
  }
  drum(beacon, red, 0, 4.36, 0, .76, .71, 0)
  ball(beacon, gold, 0, 4.74, 0, .11)
  const postbox = group(beacon, 1.58, 0, .56, .85)
  drum(postbox, blue, 0, .35, 0, .074, .7)
  box(postbox, red, 0, .88, 0, .64, .54, .42)
  drum(postbox, tile, 0, 1.15, 0, .212, .64).rotation.z = Math.PI / 2
  box(postbox, blue, 0, .98, .216, .48, .082, .025)
  box(postbox, ivory, 0, .79, .216, .27, .13, .025)
  for (let j = 0; j < 14; j++) {
    const z = pier.start + j * .26
    box(world, j % 2 ? wood : 0xc77a40, pier.x, pier.deck - .075, z, 1.32, .15, .23)
    if (j % 4 === 1) for (const s of [-1, 1]) drum(land, wood, pier.x + s * .65, -.16, z, .095, 1.06)
  }

  // A curved, ridged leaf used for all palm crowns.
  const leaf = new T.BufferGeometry()
  const vertices = [], indices = []
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, width = Math.sin(Math.PI * t) * .19, y = .38 * Math.sin(3.7 * t)
    vertices.push(-width, y, t, 0, y + width * .55, t, width, y, t)
    const k = i * 3
    if (i < 8) indices.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5)
  }
  leaf.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  leaf.setIndex(indices)
  leaf.computeVertexNormals()
  // Keep the three foreground gardens separate so they can recede during close-ups.
  const gardens = new Map<number, T.Group>()
  function garden(x: number, z: number) {
    const index = x < -3 && z > 2 ? 1 : x > 4 && z < -1 ? 2 : x < -5 && z < 0 ? 4 : 0
    if (!index) return land
    if (!gardens.has(index)) gardens.set(index, new T.Group())
    return gardens.get(index)!
  }
  const palmColors = [0x218346, 0x55ab30, 0x84c632, 0x398f28]
  function palm(x: number, z: number, h: number) {
    const trunk = group(garden(x, z), x, 0, z, random() * tau)
    trunk.rotation.z = .16
    drum(trunk, wood, 0, h / 2, 0, .065 * h, h, .51, 8)
    for (let i = 0; i < 11; i++) {
      const size = h * (.55 + random() * .26)
      const f = shape(trunk, leaf, palmColors[i % 4], 0, h, 0, size, size, size)
      f.rotation.order = 'YXZ'
      f.rotation.set(i % 2 ? .23 : -.28, i * 2.4, 0)
    }
    for (let i = -1; i <= 1; i++) ball(trunk, 0xbe8536, .13 * i, h - .1, .096, .115)
  }
  for (const [x, z, h] of [[-7.51, -.86, 2.58], [-7.35, 2.45, 1.9], [-3.82, 4, 2.1],
    [-3.62, 4.85, 1.36], [2.13, 4.66, 2.01], [3.92, 3.54, 2.46], [7.47, .42, 2.4],
    [6.5, -2, 1.97], [-2.27, -4.98, 2.62], [2.81, -4.97, 2.84], [3.29, .47, 1.89]]) palm(x, z, h)

  function shrub(x: number, z: number, size: number, pink = false) {
    const colors = pink ? [0xfa6b80, 0xff9ca0, 0xffb1ac] : [0x267c43, green, 0x73b62f, 0xa4cb35]
    for (let j = 0; j < 5; j++) {
      const r = size * (.58 + random() * .33)
      const color = colors[Math.floor(random() * colors.length)]
      ball(garden(x, z), color, x + size * Math.sin(j * 2.4) * .64, r * .64 + j * .13 * size,
        z + size * Math.cos(j * 2.4) * .62, r, r * 1.12, r)
    }
  }
  for (let i = 0; i < 54; i++) {
    const a = i * tau / 54
    if (Math.sin(a) > .61 || (Math.sin(a) > 0 && Math.cos(a) > 0)) continue
    const nearClock = Math.cos(a) < -.77 && Math.sin(a) < -.28
    shrub(7.28 * Math.cos(a), 5.63 * Math.sin(a), .44 + random() * (Math.sin(a) < 0 && !nearClock ? .93 : .21), i % 9 === 1)
  }
  for (const [x, z] of [[-3.65, .25], [-3.6, -1.74], [3.75, -.13], [5.2, .42], [1.17, 3.56], [-5.74, 3.22], [3.17, 4.1], [-2.93, 4.61]]) {
    shrub(x, z, .62, x === -3.65 || x === 5.2)
  }
  for (let i = 0; i < 105; i++) {
    const x = random() * 13 - 6.5, z = random() * 2.37 + 2.42
    if (x > -3 && x < .85 || x * x + z * z * 1.8 > 54) continue
    ball(land, [white, red, gold][i % 3], x, .12, z, .072)
    ball(land, green, x, .05, z, .13, .071, .13)
  }
  for (const x of [-4.11, -1.93, 1.83, 4.12]) {
    drum(land, blue, x, .56, 2.13, .038, 1.12, 1, 8)
    ball(land, ivory, x, 1.13, 2.13, .138, .16, .138, true)
    drum(land, blue, x, 1.29, 2.13, .2, .16, 0, 8)
  }
  for (const [x, z] of [[1.56, 2.68], [-1.23, 1.12]]) {
    for (const s of [-1, 1]) box(land, blue, x + s * .071, .15, z, .1, .29, .14)
    ball(land, x > 0 ? red : teal, x, .39, z, .18, .23, .14)
    ball(land, 0xefad75, x, .68, z, .19)
    ball(land, 0x392627, x, .77, z - .036, .2, .16, .2)
    for (const s of [-1, 1]) ball(land, blue, x + s * .078, .67, z + .168, .021)
  }
  // A striped parasol and two deck chairs on the south beach.
  const parasol = group(land, -2.78, -.3, 5.97, -.5)
  drum(parasol, wood, 0, .6, 0, .027, 1.2)
  const panel = new T.CylinderGeometry(.001, .79, .4, 1, 1, true, 0, tau / 10)
  for (let i = 0; i < 10; i++) {
    shape(parasol, panel, i % 2 ? ivory : red, 0, 1.15, 0, 1, 1, 1).rotation.y = tau * i / 10
  }
  for (const x of [-.58, .58]) {
    box(parasol, ivory, x, .13, 0, .43, .12, 1.04)
    box(parasol, teal, x, .22, -.31, .38, .11, .51).rotation.x = .53
  }

  // Slatted seats along the water, facing away from the buildings.
  function bench(x: number, z: number, angle: number, paint = 0xd88342) {
    const seat = group(land, x, 0, z, angle)
    for (const s of [-1, 1]) {
      const frame = group(seat, s * .47, 0, 0)
      box(frame, blue, 0, .14, 0, .071, .28, .34)
      box(frame, blue, 0, .39, -.18, .065, .55, .065)
      box(frame, blue, 0, .417, 0, .066, .06, .38)
      box(frame, blue, 0, .342, .147, .063, .155, .063)
      box(seat, paint, 0, .258, s * .096, 1.21, .069, .176)
      box(seat, paint, 0, .517 + s * .091, -.14, 1.22, .145, .063)
    }
    return seat
  }
  bench(-5.22, 4.36, -.39)
  const frontSeat = bench(-.34, 5.56, .1, teal)
  bench(4, 4.94, .21)

  // Keep only the heads and tails articulated. Bodies share the static island batches.
  const pets: { body: T.Group; head: T.Group; tail: T.Group; cat: boolean }[] = []
  function pet(parent: T.Group, x: number, y: number, z: number, angle: number, coat: number, cat = false) {
    const body = group(parent, x, y, z, angle)
    const head = new T.Group(), tail = new T.Group()
    const ink = 0x202232
    ball(body, coat, 0, .249, 0, .154, .17, .266)
    ball(body, ivory, 0, .24, .17, .133, .147, .115)
    for (const s of [-1, 1]) {
      for (const end of [-1, 1]) {
        ball(body, coat, .086 * s, .13, .144 * end, .062, .114, .069)
        ball(body, white, .086 * s, .045, .144 * end + .014, .067, .048, .082)
      }
    }
    drum(body, cat ? teal : red, 0, .35, .171, .144, .062, 1, 12)
    ball(body, gold, 0, .335, .312, .038)
    ball(head, coat, 0, 0, 0, .203, .184, .179)
    ball(head, ivory, 0, -.056, .138, .119, .085, cat ? .064 : .119)
    ball(head, cat ? 0xcf6661 : ink, 0, -.025, cat ? .201 : .252, .041, .029, .028)
    for (const s of [-1, 1]) {
      ball(head, ink, s * .083, .025, .161, .027, .034, .023)
      if (cat) {
        drum(head, coat, s * .123, .164, 0, .094, .195, 0, 4).rotation.z = -s * .24
        ball(head, 0xffad98, s * .122, .154, .049, .047, .061, .022)
      } else {
        ball(head, coat === white ? ink : 0x874529, s * .182, -.008, -.017, .077, .164, .102).rotation.z = s * .19
      }
    }
    if (!cat) ball(head, white, 0, .084, .134, .048, .098, .039)
    ball(tail, coat, 0, .111, 0, .052, .157, .052)
    ball(tail, ivory, 0, .244, 0, .053, .075, .053)
    batch(head)
    batch(tail)
    head.position.set(0, .495, .207)
    tail.position.set(0, .258, -.214)
    pets.push({ body, head, tail, cat })
    return body
  }
  pet(frontSeat, .21, .296, .006, -1.08, 0xee882c, true).scale.setScalar(.84)
  pet(land, 1.03, 0, 5.41, .95, 0xda843c)
  pet(world, pier.x - .317, pier.deck, pier.start + 2.65, -.45, white).scale.setScalar(.86)

  // Retain a local pivot per landmark so the focused building can respond independently.
  for (const landmark of landmarks) {
    landmark.removeFromParent()
    const parts = new T.Group()
    parts.add(...landmark.children)
    batch(parts)
    landmark.add(parts)
  }
  batch(world)
  // The bench and pier are now baked into the terrain. Reuse their world transforms.
  const joints = pets.map(({ body, head, tail, cat }) => {
    const pivot = new T.Group()
    body.matrixWorld.decompose(pivot.position, pivot.quaternion, pivot.scale)
    pivot.add(head, tail)
    world.add(pivot)
    return { head, tail, cat }
  })
  world.add(...landmarks)
  for (const landmark of landmarks) landmark.position.y = .52
  for (const plants of gardens.values()) {
    batch(plants)
    plants.position.y = .52
    world.add(plants)
  }

  // Ground contact softens the join between the miniatures and landscape.
  const shade = new T.MeshBasicMaterial({ transparent: true, opacity: .105, depthWrite: false, color: 0x193738 })
  const shadows = [...chapters.slice(1).map(c => [c.x, c.z, c.height > 6 ? 3 : 2.1]),
    [-3.82, 4, .89], [2.13, 4.66, 1.12], [3.92, 3.54, 1.19], [-7.35, 2.45, 1.02]]
  const shadowMesh = new T.InstancedMesh(new T.CircleGeometry(1, 32), shade, shadows.length * 5)
  const matrix = new T.Matrix4()
  shadows.forEach(([x, z, size], i) => {
    for (let j = 0; j < 5; j++) {
      const r = size * (1.1 - j * .13)
      matrix.makeRotationX(-Math.PI / 2).scale(new T.Vector3(r, r * .72, 1)).setPosition(x + .13, .59, z)
      shadowMesh.setMatrixAt(i * 5 + j, matrix)
    }
  })
  world.add(shadowMesh)

  const boat = new T.Group()
  const hull = drum(boat, red, 0, .1, 0, .35, .34, 1.4, 16)
  hull.scale.x *= 2.34
  ball(boat, ivory, 0, .27, 0, 1.16, .1, .5)
  drum(boat, wood, 0, 1.26, 0, .038, 2.13)
  for (const s of [-1, 1]) {
    const sail = new T.Shape()
    sail.moveTo(.065, .52)
    sail.lineTo(.065, s > 0 ? 2.24 : 1.91)
    sail.quadraticCurveTo(.76, 1.43, .93, .59)
    sail.lineTo(.065, .52)
    const m = shape(boat, new T.ExtrudeGeometry(sail, { depth: .04, bevelEnabled: false }), s > 0 ? ivory : 0xff9b32, 0, 0, 0, 1, 1, 1)
    if (s < 0) m.rotation.y = Math.PI
  }
  box(boat, red, .19, 2.31, 0, .46, .2, .05)
  for (let i = 0; i < 9; i++) {
    const a = i * tau / 9
    ball(boat, i % 3 ? 0xbbfff6 : 0x34bed0, 1.18 * Math.cos(a), -.052, .65 * Math.sin(a),
      .21 + random() * .26, .016, .055).rotation.y = Math.cos(a) * .4
  }
  batch(boat)
  const shuttle = new T.Group()
  box(shuttle, red, 0, .23, 0, .96, .25, .48)
  box(shuttle, blue, -.05, .45, 0, .71, .22, .44)
  box(shuttle, white, -.05, .59, 0, .77, .08, .5)
  box(shuttle, ivory, -.03, .45, 0, .05, .23, .45)
  for (const s of [-1, 1]) {
    ball(shuttle, ivory, .48, .25, .14 * s, .045, .06, .06, true)
    for (const x of [-.3, .3]) drum(shuttle, blue, x, .12, .23 * s, .125, .1, 1, 12).rotation.x = Math.PI / 2
  }
  batch(shuttle)

  function makeFish(coat: { body: number; stripe: number; fin: number }) {
    const fish = new T.Group()
    ball(fish, coat.body, 0, 0, 0, .39, .21, .15)
    ball(fish, coat.stripe, .115, 0, 0, .076, .212, .154)
    ball(fish, coat.stripe, -.195, 0, 0, .058, .192, .139)
    ball(fish, coat.body, -.055, .186, 0, .139, .087, .038)
    for (const s of [-1, 1]) {
      ball(fish, blue, .265, .042, s * .109, .04)
      ball(fish, coat.fin, -.067, -.04, s * .14, .11, .05, .04).rotation.z = .45
      ball(fish, coat.body, -.445, s * .076, 0, .165, .078, .05).rotation.z = -s * .56
    }
    batch(fish, false)
    return fish
  }
  function makeSplash() {
    const splash = new T.InstancedMesh(sphere, clay, 18)
    splash.frustumCulled = false
    splash.visible = false
    for (let i = 0; i < splash.count; i++) splash.setColorAt(i, new T.Color(i % 3 ? white : 0x96fcff))
    world.add(splash)
    return splash
  }
  const pointScale = new T.Vector3()

  // Jumping fish around the island, with a pair that sometimes breaches together.
  const jumpers = [
    { coat: { body: 0xff681e, stripe: ivory, fin: gold }, size: 1, jumps: [
      { start: 2.2, x: -9, z: 8.5, dx: 2.65, dz: 1 },
      { start: 13.4, x: 9.7, z: 6.4, dx: -2.2, dz: 1.7 },
      { start: 24.6, x: -6.2, z: 9.6, dx: -2.8, dz: -2.3 },
    ]},
    { coat: { body: 0x3ec4d8, stripe: 0xe8fbff, fin: 0xffd56a }, size: .84, jumps: [
      { start: 2.55, x: 10.15, z: 5.15, dx: -1.55, dz: 1.85 },
      { start: 16.7, x: -10.25, z: 5.35, dx: 2.15, dz: 1.45 },
      { start: 27.3, x: 7.55, z: 8.7, dx: -2.35, dz: -.85 },
    ]},
    { coat: { body: 0xffc14a, stripe: ivory, fin: 0xff7a3a }, size: .76, jumps: [
      { start: 6.5, x: -9.55, z: 7.05, dx: 2.25, dz: 1.45 },
      { start: 19.1, x: 10.35, z: 7.15, dx: -2.45, dz: -.35 },
      { start: 30.1, x: -.85, z: 10.45, dx: 2.55, dz: .28 },
    ]},
    { coat: { body: 0xff6d8c, stripe: ivory, fin: gold }, size: .9, jumps: [
      { start: 9.35, x: 8.95, z: 8.15, dx: -2.05, dz: 1.15 },
      { start: 21.6, x: -10.4, z: 6.75, dx: 2.35, dz: .92 },
    ]},
  ].map(({ coat, size, jumps }) => {
    const fish = makeFish(coat)
    world.add(fish)
    fish.visible = false
    return { fish, splash: makeSplash(), size, jumps }
  })

  function paintSplash(splash: T.InstancedMesh, x: number, z: number, p: number) {
    splash.visible = true
    splash.position.set(x, -.12, z)
    for (let i = 0; i < splash.count; i++) {
      const drop = i >= 12
      const angle = tau * i / (drop ? 6 : 12)
      const radius = .15 + p * (drop ? .62 : .88)
      const h = drop ? Math.max(0, 4 * p * (.74 - p)) * (.7 + i % 3 * .35) : 0
      const size = drop ? .075 * Math.min(1, h * 6) : .07 * (1 - p)
      matrix.makeRotationY(-angle).scale(pointScale.set(size, size, drop ? size : size * 3.2))
      matrix.setPosition(radius * Math.cos(angle), h, radius * Math.sin(angle))
      splash.setMatrixAt(i, matrix)
    }
    splash.instanceMatrix.needsUpdate = true
  }

  function animateFish(t: number) {
    const time = t % 32
    const flight = 1.15
    for (const { fish, splash, size, jumps } of jumpers) {
      fish.visible = splash.visible = false
      const jump = jumps.find(({ start }) => time >= start && time < start + flight + .8)
      if (!jump) continue
      const { start, x, z, dx, dz } = jump
      const u = (time - start) / flight
      if (u < 1) {
        fish.visible = true
        fish.position.set(x + dx * u, -.12 + 5 * u * (1 - u), z + dz * u)
        // Pitch along the tangent of the arc, nose first on re-entry.
        fish.rotation.set(.2 * Math.sin(u * tau * 3), -Math.atan2(dz, dx),
          Math.atan2(5 * (1 - 2 * u), Math.hypot(dx, dz)), 'YZX')
        fish.scale.setScalar(size * T.MathUtils.smoothstep(Math.min(u, 1 - u), 0, .1))
      }
      // Reuse the same foam ring and spray for takeoff and landing.
      const landing = u >= 1
      const p = (time - start - (landing ? flight : 0)) / .8
      if (p < 1) paintSplash(splash, landing ? x + dx : x, landing ? z + dz : z, p)
    }
  }
  // A small flock follows the coast, banking and alternating flaps with glides.
  const gulls = Array.from({ length: 3 }, () => {
    const bird = new T.Group()
    ball(bird, white, 0, 0, 0, .084, .073, .206)
    ball(bird, white, 0, .063, .15, .083)
    ball(bird, gold, 0, .052, .237, .037, .031, .077)
    batch(bird)
    const wings = [-1, 1].map(s => {
      const wing = new T.Group()
      ball(wing, white, s * .206, .066, 0, .228, .043, .107).rotation.z = s * .32
      ball(wing, 0x334c61, s * .45, .089, -.025, .136, .026, .069).rotation.z = -s * .32
      batch(wing)
      bird.add(wing)
      return wing
    })
    // The sun's shadow map is cached between camera moves.
    bird.traverse(part => { part.castShadow = false })
    world.add(bird)
    return { bird, wings }
  })
  function animateWildlife(t: number) {
    animateFish(t)
    joints.forEach(({ head, tail, cat }, i) => {
      const look = t * 1.55 + i * 2
      head.rotation.set(.06 * Math.cos(look), .36 * Math.sin(look), .14 * Math.sin(look * .71))
      tail.rotation.set(cat ? -.32 : -.65, 0, .65 * Math.sin(t * (cat ? 2 : 8) + i))
    })
    gulls.forEach(({ bird, wings }, i) => {
      const a = t * .176 + 3.61 - i * .142
      const r = 8.67 + (i % 2) * .69
      bird.position.set(r * Math.cos(a), 4.56 + .41 * Math.sin(t * .87 + i * 2), r * .84 * Math.sin(a))
      bird.rotation.set(0, Math.atan2(-Math.sin(a), .84 * Math.cos(a)), .16 * Math.sin(a), 'YXZ')
      const flap = Math.sin(t * 6.4 + i) * (.25 + .21 * Math.cos(t * 1.41 + i))
      wings[0].rotation.z = -flap
      wings[1].rotation.z = flap
    })
  }
  return { world, boat, shuttle, landmarks, gardens, light, clay, shade, animateWildlife }
}
