import * as T from 'three'
import { Kit } from './kit'
import { buildStreets } from './avenue'
import { beachWalk } from './coast'
import { variantAt, visibleTiles } from './district-grid'

interface Layout {
  copies: T.Group[]
  animate: (time: number) => void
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
  for (let i = 0; i < 16; i++) {
    const kit = new Kit(48117 + i * 5231)
    buildStreets(kit, i < 8, i % 8)
    if (i < 8) beachWalk(kit, i)
    const group = kit.build()
    for (const child of group.children) {
      if (child instanceof T.InstancedMesh && !child.boundingSphere) child.computeBoundingSphere()
      if (child instanceof T.Mesh && child.material.map) renderer.initTexture(child.material.map)
    }
    group.visible = false
    scene.add(group)
    layouts.push({ copies: [group], animate: group.animate, used: 0 })
  }

  return (focus: T.Vector3, camera: T.OrthographicCamera, azimuth: number, polar: number, elapsed: number) => {
    // Project the orthographic view through the ground and rooftop planes.
    // A margin keeps trees and shadow casters just outside the view resident.
    const slope = Math.tan(polar)
    const shift = (24 - focus.y) * slope
    const halfW = camera.right / camera.zoom + 20
    const halfD = camera.top / camera.zoom / Math.cos(polar) + 31 * slope + 20
    const tiles = visibleTiles(focus.x, focus.z, shift, halfW, halfD, Math.sin(azimuth), Math.cos(azimuth))
    for (const layout of layouts) layout.used = 0
    for (const tile of tiles) {
      const layout = layouts[variantAt(tile.col, tile.row) + (tile.row === 0 ? 0 : 8)]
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
