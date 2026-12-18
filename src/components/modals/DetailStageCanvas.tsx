import { useEffect, useRef } from 'react'
import type { Element } from '../../game/types'
import type * as THREEType from 'three'

// v151: bệ 3D THẬT bằng Three.js như demo Nữ Hoàng — đĩa trụ, vòng torus,
// tinh thể khối, đèn + camera nhìn nghiêng. Thân bệ và tinh thể đứng yên,
// chỉ nhóm mặt trên (vòng kẻ, vạch chia, bông tuyết) xoay quanh trục đứng.
// Three.js nạp lười (dynamic import) khi mở chi tiết tem GIF.
const PALETTE: Record<Element, { body: number; top: number; rim: number; line: number; crystal: number; glow: number }> = {
  water: { body: 0x164e7e, top: 0x2f7fc4, rim: 0xc9973f, line: 0xa5f3fc, crystal: 0x9fdcff, glow: 0x38bdf8 },
  fire: { body: 0x7c2d12, top: 0xc2410c, rim: 0xf59e0b, line: 0xffedd5, crystal: 0xffc79f, glow: 0xf97316 },
  lightning: { body: 0x4c1d95, top: 0x7c3aed, rim: 0xfacc15, line: 0xede9fe, crystal: 0xd6c2ff, glow: 0xa78bfa },
}

export default function DetailStageCanvas({ element }: { element: Element }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let disposed = false
    let cleanup = () => {}
    import('three').then((THREE) => {
      if (disposed) return
      const pal = PALETTE[element]
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(canvas.clientWidth || 560, canvas.clientHeight || 240, false)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(42, (canvas.clientWidth || 560) / (canvas.clientHeight || 240), 0.1, 100)
      camera.position.set(0.55, 2.35, 5.6)
      camera.lookAt(0, -0.1, 0)
      scene.add(new THREE.HemisphereLight(0xbfe9ff, 0x1e3a5f, 1.25))
      const sun = new THREE.DirectionalLight(0xffffff, 2.2)
      sun.position.set(5, 9, 6); sun.castShadow = true; scene.add(sun)
      const glow = new THREE.PointLight(pal.glow, 14, 12)
      glow.position.set(0, 2.2, 2.6); scene.add(glow)
      const std = (c: number, r = 0.35, m = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m })
      const add = (geo: THREEType.BufferGeometry, mat: THREEType.Material, x = 0, y = 0, z = 0, parent: InstanceType<typeof THREE.Object3D> = scene) => {
        const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o
      }
      // thân bệ đứng yên
      add(new THREE.CylinderGeometry(2.35, 2.56, 0.3, 48), std(pal.body, 0.25), 0, -0.15, 0)
      add(new THREE.CylinderGeometry(2.16, 2.16, 0.05, 48), std(pal.top, 0.22), 0, 0.02, 0)
      const rim = add(new THREE.TorusGeometry(2.34, 0.04, 10, 96), std(pal.rim, 0.3, 0.65), 0, 0.03, 0)
      rim.rotation.x = Math.PI / 2
      // nhóm mặt trên xoay
      const top = new THREE.Group(); scene.add(top)
      const lineMat = new THREE.MeshBasicMaterial({ color: pal.line, transparent: true, opacity: 0.9 })
      for (const r of [0.88, 1.16, 1.49]) {
        const ring = add(new THREE.TorusGeometry(r, 0.018, 8, 96), lineMat, 0, 0.07, 0, top)
        ring.rotation.x = Math.PI / 2
      }
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2
        const rune = add(new THREE.BoxGeometry(0.14, 0.025, 0.045), lineMat, Math.cos(a) * 1.32, 0.07, Math.sin(a) * 1.32, top)
        rune.rotation.y = -a
      }
      // hoa văn giữa mặt bệ đổi theo hệ: Nước bông tuyết, Lửa ngọn lửa, Sét tia sét
      const motif = new THREE.Group(); motif.position.y = 0.07; top.add(motif)
      if (element === 'water') {
        for (let i = 0; i < 6; i++) {
          const arm = new THREE.Group(); arm.rotation.y = (i * Math.PI) / 3; motif.add(arm)
          add(new THREE.BoxGeometry(0.05, 0.025, 0.72), lineMat, 0, 0, -0.36, arm)
          for (const sd of [-1, 1]) {
            const branch = add(new THREE.BoxGeometry(0.04, 0.025, 0.3), lineMat, sd * 0.11, 0, -0.5, arm)
            branch.rotation.y = sd * 0.7
          }
        }
      } else if (element === 'fire') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          const flame = add(new THREE.ConeGeometry(0.13, 0.62, 4), lineMat, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, motif)
          flame.rotation.set(Math.PI / 2, 0, 0); flame.rotation.y = -a + Math.PI / 2; flame.scale.y = 1
          flame.rotation.order = 'YXZ'; flame.rotation.x = Math.PI / 2
        }
        const core = add(new THREE.ConeGeometry(0.2, 0.5, 4), lineMat, 0, 0, 0, motif)
        core.rotation.x = Math.PI / 2; core.scale.z = 0.25
      } else {
        for (let i = 0; i < 6; i++) {
          const arm = new THREE.Group(); arm.rotation.y = (i * Math.PI) / 3; motif.add(arm)
          const seg1 = add(new THREE.BoxGeometry(0.07, 0.025, 0.42), lineMat, 0.08, 0, -0.24, arm); seg1.rotation.y = 0.45
          const seg2 = add(new THREE.BoxGeometry(0.07, 0.025, 0.42), lineMat, -0.06, 0, -0.58, arm); seg2.rotation.y = -0.45
        }
      }
      // tinh thể đứng im quanh mép
      const ice = new THREE.MeshPhysicalMaterial({ color: pal.crystal, roughness: 0.15, transparent: true, opacity: 0.9, emissive: pal.glow, emissiveIntensity: 0.35 })
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8
        const front = Math.max(0, Math.sin(a))
        const h = 0.3 + front * 0.16
        const c = add(new THREE.OctahedronGeometry(h, 0), ice, Math.cos(a) * 2.48, h * 0.55, Math.sin(a) * 2.48)
        c.scale.set(0.42, 1.5, 0.42)
      }
      let raf = 0
      const draw = (t: number) => {
        top.rotation.y = (t / 9000) * Math.PI * 2 // mặt trên xoay 1 vòng / 9 giây
        renderer.render(scene, camera)
        raf = requestAnimationFrame(draw)
      }
      raf = requestAnimationFrame(draw)
      cleanup = () => { cancelAnimationFrame(raf); renderer.dispose() }
    }).catch(() => {})
    return () => { disposed = true; cleanup() }
  }, [element])
  return <canvas ref={ref} width={560} height={240} className="detail-stage-canvas" aria-hidden />
}
