import { Float, MeshDistortMaterial } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh } from 'three';
import { useThemeStore } from '@/stores/theme-store';

/**
 * Ambient 3D backdrop: a field of brand-coloured shapes that drift, spin and
 * respond to the pointer. It sits behind every piece of UI (fixed, -z-10,
 * pointer-events-none) and is fully transparent, so the flat `bg-canvas`
 * colour stays the base and the design system is untouched, only the empty
 * space behind the content comes alive.
 *
 * Heavy on purpose (three.js), so callers lazy-load it. Honours
 * `prefers-reduced-motion` by rendering nothing.
 */

// On-brand palettes pulled from the design tokens in index.css, purple
// primaries + teal accent, tuned per theme so contrast reads on both canvases.
const PALETTES = {
  light: ['#6e45f2', '#8e6bff', '#b098ff', '#14b987', '#34d7a8'],
  dark: ['#9577ff', '#7c5bff', '#b098ff', '#34d7a8', '#4de4b8'],
} as const;

type Shape = 'ico' | 'sphere' | 'torus';

interface Floater {
  position: [number, number, number];
  scale: number;
  color: string;
  shape: Shape;
  distort: boolean;
  floatSpeed: number;
  rotationIntensity: number;
  floatIntensity: number;
}

// A small, deterministic pseudo-random generator keeps the layout stable
// across renders (no hydration jitter) without pulling in a dependency.
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const SHAPES: Shape[] = ['ico', 'sphere', 'torus'];

const buildFloaters = (colors: readonly string[], count = 14): Floater[] => {
  const rand = mulberry32(20240720);
  return Array.from({ length: count }, (_, i) => {
    const r = () => rand();
    return {
      position: [(r() - 0.5) * 14, (r() - 0.5) * 9, (r() - 0.5) * 6 - 2],
      scale: 0.5 + r() * 1.1,
      color: colors[i % colors.length]!,
      shape: SHAPES[Math.floor(r() * SHAPES.length)]!,
      distort: r() > 0.55,
      floatSpeed: 1 + r() * 2,
      rotationIntensity: 0.4 + r() * 1.2,
      floatIntensity: 0.6 + r() * 1.4,
    };
  });
};

const Geometry = ({ shape }: { shape: Shape }) => {
  if (shape === 'sphere') return <sphereGeometry args={[1, 32, 32]} />;
  if (shape === 'torus') return <torusGeometry args={[0.7, 0.28, 24, 48]} />;
  return <icosahedronGeometry args={[1, 3]} />;
};

const Floater = ({ data }: { data: Floater }) => {
  const meshRef = useRef<Mesh>(null);

  // A slow self-spin on top of the Float wobble reads as gentle "flying".
  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    mesh.rotation.x += delta * 0.15;
    mesh.rotation.y += delta * 0.1;
  });

  return (
    <Float
      speed={data.floatSpeed}
      rotationIntensity={data.rotationIntensity}
      floatIntensity={data.floatIntensity}
    >
      <mesh ref={meshRef} position={data.position} scale={data.scale}>
        <Geometry shape={data.shape} />
        {data.distort ? (
          <MeshDistortMaterial
            color={data.color}
            speed={2}
            distort={0.35}
            roughness={0.35}
            metalness={0.15}
            transparent
            opacity={0.85}
          />
        ) : (
          <meshStandardMaterial
            color={data.color}
            roughness={0.3}
            metalness={0.2}
            transparent
            opacity={0.85}
          />
        )}
      </mesh>
    </Float>
  );
};

const Scene = ({ colors }: { colors: readonly string[] }) => {
  const groupRef = useRef<Group>(null);
  const floaters = useMemo(() => buildFloaters(colors), [colors]);

  // Parallax: ease the whole field toward the pointer for a sense of depth.
  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y += (state.pointer.x * 0.25 - group.rotation.y) * 0.03;
    group.rotation.x += (-state.pointer.y * 0.2 - group.rotation.x) * 0.03;
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 6, 5]} intensity={1.1} />
      <pointLight position={[-6, -4, 2]} intensity={0.6} color={colors[3]} />
      <group ref={groupRef}>
        {floaters.map((data, i) => (
          <Floater key={i} data={data} />
        ))}
      </group>
    </>
  );
};

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SceneBackground = () => {
  const theme = useThemeStore((s) => s.theme);

  // Respect the OS "reduce motion" setting, no perpetual animation for users
  // who ask not to see it; the flat canvas remains.
  if (prefersReducedMotion()) return null;

  const colors = PALETTES[theme];

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_100%)]"
    >
      <Canvas
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 9], fov: 55 }}
      >
        <Scene colors={colors} />
      </Canvas>
    </div>
  );
};

export { SceneBackground };
