"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import s from "@/app/home.module.css";

const INITIAL_ROTATION = { x: 0.08, y: -0.22 };
const SPACING_X = 0.215;
const SPACING_Z = 0.3;

function CameraSetup() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const fov = THREE.MathUtils.degToRad(34);
    const narrow = aspect < 1.35;
    const fitWidth = narrow ? 18.7 : 21.6;
    const distance = Math.max(14.5, fitWidth / (2 * Math.tan(fov / 2) * aspect));
    const elevation = narrow ? 0.42 : 0.49;
    const targetY = 0.55;
    camera.position.set(
      0,
      targetY + Math.sin(elevation) * distance,
      Math.cos(elevation) * distance,
    );
    camera.lookAt(0, targetY, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  return null;
}

function Bars({ cells, max, weeks, rotationRef }) {
  const meshRef = useRef(null);
  const groupRef = useRef(null);
  const invalidate = useThree((state) => state.invalidate);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const palette = useMemo(
    () => ({
      empty: new THREE.Color("#E3B505").multiplyScalar(0.12),
      low: new THREE.Color("#E3B505").multiplyScalar(0.5),
      signal: new THREE.Color("#E3B505"),
      hot: new THREE.Color("#E8402C"),
      white: new THREE.Color("#EDEDED"),
    }),
    [],
  );

  const offsetX = ((weeks - 1) * SPACING_X) / 2;
  const offsetZ = (6 * SPACING_Z) / 2;
  const plateWidth = (weeks - 1) * SPACING_X + 1;
  const plateDepth = 6 * SPACING_Z + 1;

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    cells.forEach((cell, index) => {
      const ratio = cell.count > 0 ? Math.sqrt(cell.count / max) : 0;
      const height = cell.count > 0 ? 0.12 + ratio * 2.15 : 0.03;

      dummy.position.set(
        cell.week * SPACING_X - offsetX,
        height / 2,
        cell.day * SPACING_Z - offsetZ,
      );
      dummy.scale.set(1, height, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);

      if (!cell.inRange) {
        color.copy(palette.empty).multiplyScalar(0.35);
      } else if (cell.count === 0) {
        color.copy(palette.empty);
      } else if (ratio < 0.55) {
        color.copy(palette.low).lerp(palette.signal, ratio / 0.55);
      } else {
        color.copy(palette.signal).lerp(palette.hot, ((ratio - 0.55) / 0.45) * 0.9);
      }
      mesh.setColorAt(index, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [cells, max, weeks, offsetX, offsetZ, dummy, color, palette, invalidate]);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.x = rotationRef.current.x;
    groupRef.current.rotation.y = rotationRef.current.y;
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, -0.01, 0]}>
        <boxGeometry args={[plateWidth, 0.04, plateDepth]} />
        <meshStandardMaterial color="#101010" roughness={0.9} metalness={0.08} />
      </mesh>
      <instancedMesh ref={meshRef} args={[undefined, undefined, cells.length]}>
        <boxGeometry args={[SPACING_X * 0.76, 1, SPACING_Z * 0.76]} />
        <meshStandardMaterial roughness={0.34} metalness={0.18} />
      </instancedMesh>
    </group>
  );
}

function Scene({ cells, max, weeks, rotationRef, invalidateRef }) {
  const { invalidate } = useThree();

  useEffect(() => {
    invalidateRef.current = invalidate;
    return () => {
      if (invalidateRef.current === invalidate) invalidateRef.current = null;
    };
  }, [invalidate, invalidateRef]);

  return (
    <>
      <CameraSetup />
      <ambientLight intensity={0.72} />
      <hemisphereLight args={["#FFFFFF", "#E8402C", 0.95]} />
      <directionalLight position={[6, 14, 9]} intensity={2.1} color="#FFFFFF" />
      <directionalLight position={[-10, 8, -8]} intensity={1.2} color="#E3B505" />
      <Bars cells={cells} max={max} weeks={weeks} rotationRef={rotationRef} />
    </>
  );
}

function ContributionFallback({ cells, max, weeks }) {
  const scrollerRef = useRef(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  return (
    <div className={s.gridFallback}>
      <div className={s.fallbackScroller} ref={scrollerRef}>
        <div
          className={s.fallbackGrid}
          role="img"
          aria-label={`Static contribution calendar for the last ${weeks} weeks`}
        >
          {cells.map((cell) => {
            const ratio = cell.count > 0 ? Math.sqrt(cell.count / max) : 0;
            const level =
              !cell.inRange || cell.count === 0 ? 0 : ratio < 0.4 ? 1 : ratio < 0.65 ? 2 : ratio < 0.85 ? 3 : 4;
            return (
              <span
                key={`${cell.week}-${cell.day}`}
                data-level={level}
                title={cell.inRange ? `${cell.date}: ${cell.count} commits` : cell.date}
              />
            );
          })}
        </div>
      </div>
      <p className={s.fallbackNote}>
        Static contribution calendar · {weeks} weeks · WebGL off or reduced motion on
      </p>
    </div>
  );
}

function detectMode() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return gl ? "3d" : "static";
  } catch {
    return "static";
  }
}

export default function GitHubGrid3D({
  cells,
  max,
  weeks,
  resetSignal,
  asOf,
  since,
  onModeChange,
}) {
  const [mode] = useState(() => (typeof window === "undefined" ? null : detectMode()));
  const rotationRef = useRef({ ...INITIAL_ROTATION });
  const invalidateRef = useRef(null);
  const dragRef = useRef({ active: false, pointerId: null, x: 0, y: 0 });
  const wrapRef = useRef(null);

  useEffect(() => {
    if (mode) onModeChange?.(mode);
  }, [mode, onModeChange]);

  useEffect(() => {
    if (!resetSignal) return;
    gsap.killTweensOf(rotationRef.current);
    gsap.to(rotationRef.current, {
      x: INITIAL_ROTATION.x,
      y: INITIAL_ROTATION.y,
      duration: 0.65,
      ease: "power3.out",
      onUpdate: () => invalidateRef.current?.(),
    });
  }, [resetSignal]);

  useEffect(() => {
    const rotation = rotationRef.current;
    return () => {
      gsap.killTweensOf(rotation);
    };
  }, []);

  if (mode === "static") {
    return <ContributionFallback cells={cells} max={max} weeks={weeks} />;
  }

  if (mode === null) {
    return (
      <div className={s.canvasLoading}>
        <span>Loading contribution grid</span>
      </div>
    );
  }

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    gsap.killTweensOf(rotationRef.current);
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    if (wrapRef.current) wrapRef.current.dataset.dragging = "true";
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;

    const rotation = rotationRef.current;
    rotation.y += dx * 0.008;
    rotation.x = Math.max(
      -0.32,
      Math.min(0.72, rotation.x + dy * (event.pointerType === "mouse" ? 0.005 : 0.002)),
    );
    invalidateRef.current?.();
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    drag.pointerId = null;
    if (wrapRef.current) delete wrapRef.current.dataset.dragging;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event) => {
    const step = 0.12;
    const rotation = rotationRef.current;
    let changed = true;
    if (event.key === "ArrowLeft") rotation.y -= step;
    else if (event.key === "ArrowRight") rotation.y += step;
    else if (event.key === "ArrowUp") rotation.x = Math.max(-0.32, rotation.x - step);
    else if (event.key === "ArrowDown") rotation.x = Math.min(0.72, rotation.x + step);
    else changed = false;

    if (!changed) return;
    event.preventDefault();
    gsap.killTweensOf(rotation);
    invalidateRef.current?.();
  };

  return (
    <div
      ref={wrapRef}
      className={s.canvasWrap}
      role="group"
      tabIndex={0}
      aria-label={`Interactive 3D contribution grid for VIGNESH-T2005 from ${since} to ${asOf}. Drag or use the arrow keys to rotate, and use Reset view to return.`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onKeyDown={handleKeyDown}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ fov: 34, near: 0.1, far: 160, position: [0, 9, 13] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        fallback={
          <ContributionFallback cells={cells} max={max} weeks={weeks} />
        }
      >
        <Scene
          cells={cells}
          max={max}
          weeks={weeks}
          rotationRef={rotationRef}
          invalidateRef={invalidateRef}
        />
      </Canvas>
    </div>
  );
}
