// Khai báo kiểu tối thiểu cho thư viện pixelfx (JS thuần, MIT — xem
// src/pixelfx/LICENSE). Chỉ khai những gì game dùng.
declare module '*/pixelfx/core/index.js' {
  export const createFrame: (w: number, h: number, ox?: number, oy?: number) => unknown
  export const clearFrame: (frame: unknown) => void
  export const createFx: (mod: unknown, opts: Record<string, unknown>) => {
    t: number
    update: (dt: number) => void
    draw: (frame: unknown, layer?: string) => void
    done: () => boolean
  }
  export const composite: (frame: unknown, out: Uint8ClampedArray, bg: null, lightK?: number) => void
}

declare module '*/pixelfx/fx/fire/*.js' {
  export const meta: Record<string, unknown>
  export const create: unknown
  export const draw: unknown
  export const drawBack: unknown
}

declare module '*/pixelfx/fx/water/*.js' {
  export const meta: Record<string, unknown>
  export const create: unknown
  export const draw: unknown
  export const drawBack: unknown
}

declare module '*/pixelfx/fx/lightning/*.js' {
  export const meta: Record<string, unknown>
  export const create: unknown
  export const draw: unknown
  export const drawBack: unknown
}
