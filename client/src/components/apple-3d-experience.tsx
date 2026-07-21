import { Float, MeshDistortMaterial, Html } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { BADGE_META, type BadgeId } from '@skillder/shared';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useMemo } from 'react';
import type { Group, Mesh } from 'three';
import * as THREE from 'three';
import { Badge } from '@/components/ui/badge';

/**
 * Apple-Style Interactive 3D Experience: "The Synthesis of Skills"
 * An interactive, cinematic 3D journey through discovery, mutual attraction,
 * skill synthesis, and verified reputation mastery.
 */

// Step Definitions
export const STAGES = [
  {
    id: 'discover',
    title: '01. Discover the Cosmos',
    subtitle: 'Explore an infinite orbit of verified mentors & learners.',
    description:
      'Every node represents a real developer, artist, or craftsman willing to trade skills.',
  },
  {
    id: 'attraction',
    title: '02. Mutual Attraction',
    subtitle: 'Two minds aligning on reciprocal growth.',
    description:
      'When interests align, gravitational forces draw two complementary skill nodes together.',
  },
  {
    id: 'synthesis',
    title: '03. The Exchange Match',
    subtitle: 'Direct synthesis of knowledge without monetary friction.',
    description:
      'A mutual like instantly opens real-time chat, learning sessions, and skill contracts.',
  },
  {
    id: 'mastery',
    title: '04. Verified Mastery',
    subtitle: 'Earn dynamic reputation badges and uploaded credentials.',
    description:
      'Reputation is dynamically computed from real activity. Never static, always earned.',
  },
] as const;

export type StageId = (typeof STAGES)[number]['id'];

// Particle Field
const ParticleField = ({ count = 120 }: { count?: number }) => {
  const points = useMemo(() => {
    const coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 20;
      coords[i * 3 + 1] = (Math.random() - 0.5) * 14;
      coords[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return coords;
  }, [count]);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.05;
      pointsRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#818cf8" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

// Skill Node Orb
const SkillOrb = ({
  position,
  color,
  label,
  sublabel,
  isHovered,
  onHover,
  onClick,
  distort = 0.4,
  scale = 1,
}: {
  position: [number, number, number];
  color: string;
  label: string;
  sublabel: string;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
  onClick?: () => void;
  distort?: number;
  scale?: number;
}) => {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4;
      meshRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.8} floatIntensity={1.2}>
      <group position={position}>
        <mesh
          ref={meshRef}
          scale={scale * (isHovered ? 1.18 : 1)}
          onPointerOver={() => onHover(true)}
          onPointerOut={() => onHover(false)}
          onClick={onClick}
        >
          <sphereGeometry args={[1, 64, 64]} />
          <MeshDistortMaterial
            color={color}
            distort={distort}
            speed={3}
            roughness={0.2}
            metalness={0.8}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>

        {/* Orbit Ring */}
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.4 * scale, 0.02, 16, 64]} />
          <meshBasicMaterial color={color} transparent opacity={isHovered ? 0.8 : 0.3} />
        </mesh>

        {/* 3D Floating Label */}
        <Html position={[0, -1.6 * scale, 0]} center distanceFactor={8} zIndexRange={[100, 0]}>
          <div className="pointer-events-none flex flex-col items-center justify-center text-center">
            <span className="whitespace-nowrap rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-md shadow-lg">
              {label}
            </span>
            <span className="text-[10px] font-medium text-indigo-300/80 mt-0.5">{sublabel}</span>
          </div>
        </Html>
      </group>
    </Float>
  );
};

// 3D Interactive Badge Model
const Badge3D = ({
  badgeId,
  position,
  activeBadge,
  onSelect,
}: {
  badgeId: BadgeId;
  position: [number, number, number];
  activeBadge: BadgeId | null;
  onSelect: (id: BadgeId) => void;
}) => {
  const meshRef = useRef<Mesh>(null);
  const isSelected = activeBadge === badgeId;
  const meta = BADGE_META[badgeId];

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (isSelected ? 1.2 : 0.3);
    }
  });

  const getBadgeColor = (id: BadgeId) => {
    switch (id) {
      case 'top-rated':
        return '#f59e0b';
      case 'super-teacher':
        return '#8b5cf6';
      case 'super-learner':
        return '#06b6d4';
      case 'certified':
        return '#10b981';
      case 'pioneer':
        return '#ec4899';
    }
  };

  const badgeColor = getBadgeColor(badgeId);

  return (
    <group position={position} onClick={() => onSelect(badgeId)}>
      <mesh ref={meshRef} scale={isSelected ? 1.25 : 1}>
        <cylinderGeometry args={[0.7, 0.7, 0.15, 32]} />
        <meshStandardMaterial
          color={badgeColor}
          metalness={0.9}
          roughness={0.15}
          emissive={badgeColor}
          emissiveIntensity={isSelected ? 0.4 : 0.1}
        />
      </mesh>
      <Html position={[0, -1.1, 0]} center distanceFactor={9}>
        <button
          onClick={() => onSelect(badgeId)}
          className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all duration-300 ${
            isSelected
              ? 'border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.5)]'
              : 'border-white/10 bg-black/40 text-slate-300 hover:border-white/30'
          }`}
        >
          {meta.label}
        </button>
      </Html>
    </group>
  );
};

// Main 3D Interactive Stage Component
const InteractiveStage = ({
  stage,
  activeBadge,
  onSelectBadge,
}: {
  stage: StageId;
  activeBadge: BadgeId | null;
  onSelectBadge: (id: BadgeId) => void;
}) => {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const groupRef = useRef<Group>(null);
  const { camera } = useThree();

  // Smooth Camera Animations per stage
  useFrame((state) => {
    if (!groupRef.current) return;

    // Parallax mouse effect
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      state.pointer.x * 0.3,
      0.05,
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -state.pointer.y * 0.2,
      0.05,
    );

    // Target Camera Z based on stage
    let targetZ = 8;
    if (stage === 'attraction') targetZ = 6.8;
    if (stage === 'synthesis') targetZ = 5.5;
    if (stage === 'mastery') targetZ = 7.5;

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
  });

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-8, -6, -4]} intensity={1} color="#6366f1" />
      <pointLight position={[8, 6, 4]} intensity={1.2} color="#06b6d4" />

      <ParticleField count={160} />

      <group ref={groupRef}>
        {/* Stage 1 & 2 & 3 Orbs */}
        {stage !== 'mastery' && (
          <>
            {/* Teacher Node */}
            <SkillOrb
              position={
                stage === 'synthesis'
                  ? [-0.7, 0, 0]
                  : stage === 'attraction'
                    ? [-1.4, 0, 0]
                    : [-2.6, 0.4, 0]
              }
              color="#8b5cf6"
              label="TypeScript & React"
              sublabel="TEACH SKILL"
              isHovered={hoveredNode === 'teacher'}
              onHover={(h) => setHoveredNode(h ? 'teacher' : null)}
              scale={stage === 'synthesis' ? 1.15 : 1}
            />

            {/* Synthesis Energy Connector */}
            {(stage === 'attraction' || stage === 'synthesis') && (
              <mesh position={[0, 0, 0]} rotation-z={Math.PI / 2}>
                <cylinderGeometry
                  args={[
                    stage === 'synthesis' ? 0.25 : 0.08,
                    stage === 'synthesis' ? 0.25 : 0.08,
                    stage === 'synthesis' ? 1.5 : 2.8,
                    32,
                  ]}
                />
                <meshStandardMaterial
                  color={stage === 'synthesis' ? '#38bdf8' : '#a855f7'}
                  emissive={stage === 'synthesis' ? '#38bdf8' : '#a855f7'}
                  emissiveIntensity={stage === 'synthesis' ? 2 : 0.8}
                  transparent
                  opacity={0.85}
                />
              </mesh>
            )}

            {/* Learner Node */}
            <SkillOrb
              position={
                stage === 'synthesis'
                  ? [0.7, 0, 0]
                  : stage === 'attraction'
                    ? [1.4, 0, 0]
                    : [2.6, -0.4, 0]
              }
              color="#06b6d4"
              label="Python & AI Agents"
              sublabel="WANT SKILL"
              isHovered={hoveredNode === 'learner'}
              onHover={(h) => setHoveredNode(h ? 'learner' : null)}
              scale={stage === 'synthesis' ? 1.15 : 1}
            />
          </>
        )}

        {/* Stage 4: 3D Badge Medals */}
        {stage === 'mastery' && (
          <group position={[0, 0, 0]}>
            <Badge3D
              badgeId="top-rated"
              position={[-3.2, 0.4, 0]}
              activeBadge={activeBadge}
              onSelect={onSelectBadge}
            />
            <Badge3D
              badgeId="super-teacher"
              position={[-1.6, -0.4, 0.5]}
              activeBadge={activeBadge}
              onSelect={onSelectBadge}
            />
            <Badge3D
              badgeId="super-learner"
              position={[0, 0.5, 0.8]}
              activeBadge={activeBadge}
              onSelect={onSelectBadge}
            />
            <Badge3D
              badgeId="certified"
              position={[1.6, -0.4, 0.5]}
              activeBadge={activeBadge}
              onSelect={onSelectBadge}
            />
            <Badge3D
              badgeId="pioneer"
              position={[3.2, 0.4, 0]}
              activeBadge={activeBadge}
              onSelect={onSelectBadge}
            />
          </group>
        )}
      </group>
    </>
  );
};

// Full Component Export
export const Apple3DExperience = () => {
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [selectedBadge, setSelectedBadge] = useState<BadgeId | null>('top-rated');

  const currentStage = STAGES[activeStageIndex]!;

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#07090e] text-white select-none">
      {/* 3D Canvas Stage */}
      <div className="absolute inset-0 z-0">
        <Canvas
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0, 8], fov: 50 }}
        >
          <InteractiveStage
            stage={currentStage.id}
            activeBadge={selectedBadge}
            onSelectBadge={setSelectedBadge}
          />
        </Canvas>
      </div>

      {/* Glassmorphic Ambient Gradients */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(99,102,241,0.15),transparent_70%)]" />

      {/* Foreground UI Experience Overlay */}
      <div className="relative z-10 flex min-h-screen flex-col justify-between p-6 md:p-12">
        {/* Top Bar Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold tracking-widest uppercase text-indigo-300">
              Interactive 3D Journey
            </span>
          </div>
          <Badge className="border border-white/10 bg-white/5 backdrop-blur-md text-white">
            Skillder Experience 3.0
          </Badge>
        </div>

        {/* Dynamic Center/Bottom Stage Info Card */}
        <div className="mx-auto my-auto max-w-2xl text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.96 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="rounded-2xl border border-white/10 bg-black/40 p-8 shadow-2xl backdrop-blur-xl"
            >
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                {currentStage.title}
              </h2>
              <p className="mt-2 text-lg font-medium text-cyan-300">{currentStage.subtitle}</p>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                {currentStage.description}
              </p>

              {/* Badge Inspector detail when on Mastery Stage */}
              {currentStage.id === 'mastery' && selectedBadge && (
                <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-left backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-sm font-bold text-amber-200">
                      {BADGE_META[selectedBadge].label} Badge
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-amber-100/80">
                    {BADGE_META[selectedBadge].description}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Interactive Step Navigation Bar */}
        <div className="mx-auto w-full max-w-3xl rounded-full border border-white/10 bg-black/60 p-2 shadow-2xl backdrop-blur-xl">
          <div className="grid grid-cols-4 gap-2">
            {STAGES.map((stg, index) => {
              const isActive = index === activeStageIndex;
              return (
                <button
                  key={stg.id}
                  onClick={() => setActiveStageIndex(index)}
                  className={`group relative flex flex-col items-center justify-center rounded-full py-2.5 px-3 transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    Stage 0{index + 1}
                  </span>
                  <span className="hidden sm:inline text-[10px] opacity-80 truncate max-w-[120px]">
                    {stg.id}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
