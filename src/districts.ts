import * as T from 'three'
import { Kit } from './kit'
import { buildStreets } from './avenue'
import { beachWalk } from './coast'
import { variantAt, visibleTiles } from './district-grid'
import { districtAt, type Destination } from './boulevard'
import { buildDestination } from './landmarks'

interface Layout {
  copies: T.Group[]
  animate: (time: number) => void
  perform?: ReturnType<typeof buildDestination>['animate']
  used: number
}

// Every layout is built during loading. The visible copies share the original
// vertex buffers, instance attributes, materials and painted shop signs.
function duplicate(source: T.Group) {
  const group = new T.Group()
  for (const child of source.children) {
    if (child instanceof T.InstancedMesh) {
      const mesh = new T.InstancedMesh(child.geometry, child.material, 0)
      mesh.instanceMatrix = child.instanceMatrix
      mesh.instanceColor = child.instanceColor
      mesh.boundingSphere = child.boundingSphere
      mesh.count = child.count
      mesh.castShadow = child.castShadow
      mesh.receiveShadow = child.receiveShadow
      group.add(mesh)
    } else group.add(child.clone())
  }
  return group
}

export function neighbourhoods(scene: T.Scene, renderer: T.WebGLRenderer) {
  const layouts: Layout[] = []
  const destinations = new Map<Destination, Layout>()
  function prepare(i: number, district?: Destination) {
    const kit = new Kit(48117 + i * 5231)
    buildStreets(kit, i < 8, i % 8, district)
    if (i < 8) beachWalk(kit, i)
    const special = district && buildDestination(kit, district)
    const group = kit.build()
    for (const child of group.children) {
      if (child instanceof T.InstancedMesh && !child.boundingSphere) child.computeBoundingSphere()
      if (child instanceof T.Mesh && child.material.map) renderer.initTexture(child.material.map)
    }
    if (special) group.add(special.moving)
    group.visible = false
    scene.add(group)
    const layout = { copies: [group], animate: group.animate, used: 0, perform: special?.animate }
    layouts.push(layout)
    if (district) destinations.set(district, layout)
  }
  for (let i = 0; i < 16; i++) prepare(i)
  prepare(variantAt(-1, 0), 'neon')
  prepare(8 + variantAt(2, 1), 'downtown')

  return (
    focus: T.Vector3,
    camera: T.OrthographicCamera,
    azimuth: number,
    polar: number,
    elapsed: number,
    hour = 9,
    density = 0.6,
    rain = 0,
    seed = 0,
  ) => {
    // Project the orthographic view through the ground and rooftop planes.
    // A margin keeps trees and shadow casters just outside the view resident.
    const slope = Math.tan(polar)
    const shift = (24 - focus.y) * slope
    const halfW = camera.right / camera.zoom + 20
    const halfD = camera.top / camera.zoom / Math.cos(polar) + 31 * slope + 20
    const tiles = visibleTiles(focus.x, focus.z, shift, halfW, halfD, Math.sin(azimuth), Math.cos(azimuth))
    for (const layout of layouts) layout.used = 0
    for (const tile of tiles) {
      const district = districtAt(tile.col, tile.row)
      const layout = district
        ? destinations.get(district)!
        : layouts[variantAt(tile.col, tile.row) + (tile.row === 0 ? 0 : 8)]
      layout.perform?.(elapsed, hour, density, rain, seed)
      // All visible copies share one set of animated instance matrices.
      if (layout.used === 0) layout.animate(elapsed)
      if (layout.used === layout.copies.length) {
        const copy = duplicate(layout.copies[0])
        scene.add(copy)
        layout.copies.push(copy)
      }
      const group = layout.copies[layout.used++]
      group.position.set(tile.x, 0, tile.row === 0 ? 0 : tile.z)
      group.visible = true
    }
    for (const { copies, used } of layouts) for (let i = used; i < copies.length; i++) copies[i].visible = false
    return { tiles, radius: Math.hypot(halfW, halfD) + Math.abs(shift) }
  }
}
