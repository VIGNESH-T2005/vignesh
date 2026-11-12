"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import { AdditiveBlending, BufferGeometry, CubicBezierCurve3, Vector3 } from "three";
import { GRAPH_EDGES } from "@/data/graph";
import { isSmallScreen } from "./capability";

// Deterministic pseudo-random so the particle field is identical on every load.
function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function Dust({ count }) {
  const positions = useMemo(() => {
    const r = rng(42), arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { arr[i * 3] = (r() - 0.5) * 14; arr[i * 3 + 1] = (r() - 0.5) * 9; arr[i * 3 + 2] = (r() - 0.5) * 8 - 1; }
    return arr;
  }, [count]);
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.035} color="#ffc9a0" transparent opacity={0.5} depthWrite={false} sizeAttenuation blending={AdditiveBlending} />
    </points>
  );
}

function Edge({ curve, lit, dim }) {
  const pts = useMemo(() => curve.getPoints(28), [curve]);
  const geometry = useMemo(() => new BufferGeometry().setFromPoints(pts), [pts]);
  return lit ? (
    <Line points={pts} color="#ff7a45" lineWidth={1.8} transparent opacity={0.95} />
  ) : (
    <line geometry={geometry}><lineBasicMaterial color="#8fa3a6" transparent opacity={dim ? 0.1 : 0.3} /></line>
  );
}

function NodeDot({ n, hovered, dimmed, onHover, onGo }) {
  return (
    <group position={n.pos} scale={hovered ? 1.45 : 1}>
      <mesh onPointerOver={(e) => { e.stopPropagation(); onHover(n.id); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }} onClick={(e) => { e.stopPropagation(); onGo(n.href); }}>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color={n.color} emissive={n.color} emissiveIntensity={hovered ? 1.8 : dimmed ? 0.15 : 0.75} roughness={0.35} metalness={0.15} flatShading transparent opacity={dimmed ? 0.45 : 1} />
      </mesh>
      <mesh scale={2.1}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color={n.color} transparent opacity={hovered ? 0.2 : 0.07} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <Html center position={[0, -0.46, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <a href={n.href} onClick={(e) => { e.preventDefault(); onGo(n.href); }} onMouseEnter={() => onHover(n.id)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(n.id)} onBlur={() => onHover(null)}
          aria-label={`${n.label}: ${n.tier}, used in ${n.used.join(", ")}`}
          className={`block whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${hovered ? "border-accent bg-bg text-accent" : "border-line-2 bg-bg/80 text-fg/85"} ${dimmed ? "opacity-40" : ""}`}
          style={{ pointerEvents: "auto" }}>
          {n.label}
          {hovered ? <span className="mt-0.5 block text-[10px] text-muted">{n.tier} · {n.used[0]}{n.used.length > 1 ? ` +${n.used.length - 1}` : ""}</span> : null}
        </a>
      </Html>
    </group>
  );
}

// A still, depth-rendered map of the stack. Nothing moves on its own; hovering or focusing a
// technology highlights its connections.
function Graph({ nodes, small }) {
  const router = useRouter();
  const [hover, setHover] = useState(null);
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);

  const edges = useMemo(() => GRAPH_EDGES.filter(([a, b]) => byId[a] && byId[b]).map(([a, b], i) => {
    const p0 = new Vector3(...byId[a].pos), p1 = new Vector3(...byId[b].pos);
    const mid = p0.clone().lerp(p1, 0.5);
    const lift = new Vector3(0, 0, 0.5 + (i % 3) * 0.15);
    return { a, b, curve: new CubicBezierCurve3(p0, mid.clone().add(lift).lerp(p0, 0.35), mid.clone().add(lift).lerp(p1, 0.35), p1) };
  }), [byId]);

  const connected = hover ? new Set(edges.filter((e) => e.a === hover || e.b === hover).flatMap((e) => [e.a, e.b])) : null;
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 3, 6]} intensity={55} color="#ff7a45" />
      <pointLight position={[-5, -2, 5]} intensity={40} color="#2dd4bf" />
      <mesh position={[0, 0, -1.5]} rotation={[0.4, 0.5, 0]}>
        <icosahedronGeometry args={[4.8, 1]} />
        <meshBasicMaterial wireframe color="#2d4a50" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <Dust count={small ? 160 : 380} />
      <group rotation={[0.05, -0.14, 0]}>
        {edges.map((e) => <Edge key={e.a + e.b} curve={e.curve} lit={hover && (e.a === hover || e.b === hover)} dim={!!hover && !(e.a === hover || e.b === hover)} />)}
        {nodes.map((n) => <NodeDot key={n.id} n={n} hovered={hover === n.id} dimmed={!!connected && !connected.has(n.id)} onHover={setHover} onGo={(h) => router.push(h)} />)}
      </group>
    </>
  );
}

export default function HeroScene({ nodes, active, onReady, onFail }) {
  const small = isSmallScreen();
  return (
    // frameloop="demand": the scene only renders when something changes (hover, resize), so it costs nothing at rest.
    <Canvas dpr={[1, small ? 1.25 : 1.75]} camera={{ position: [0, 0, 9.6], fov: 38 }} frameloop={active ? "demand" : "never"}
      gl={{ antialias: !small, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail?.(); });
        onReady?.();
        invalidate();
      }}>
      <Graph nodes={nodes} small={small} />
    </Canvas>
  );
}
