---
name: r3f-performance
description: Performance and safety rules for React Three Fiber scenes. Use when creating or editing any Canvas, 3D model, shader or scene.
---

# R3F performance and safety

- Import the Canvas component with `next/dynamic` and `ssr: false`. Show a lightweight placeholder while loading.
- Detect WebGL support; render a static image or CSS fallback when unavailable or on very low-end devices.
- `<Canvas dpr={[1, 2]} frameloop="demand">`; call `invalidate()` when something changes. Use `always` only for continuous animation.
- Models: GLB, compressed with gltf-transform (Draco/meshopt, resized textures), under 2 MB each. Load with `useGLTF` and `useGLTF.preload`.
- Reuse geometries and materials. Use `<Instances>` for repeated meshes (for example contribution bars).
- No allocations inside `useFrame` (no `new Vector3()` per frame). No React state updates per frame.
- Keep lights few. Prefer baked or environment lighting from drei `<Environment>` over many dynamic lights.
- Dispose of resources on unmount; check for leaks when routes change.
- Respect `prefers-reduced-motion`: render a still frame, no camera travel.
- Test at 390px width and with CPU throttling 4x. Target 60fps desktop, 30fps minimum on mobile.
