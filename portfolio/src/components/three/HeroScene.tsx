import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Theme } from '../../types/portfolio';

interface HeroSceneProps {
  theme: Theme;
  onReady?: () => void;
}

const NEUTRAL_COUNT = 180;
const ACCENT_COUNT = 28;

function seededValue(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface ParticleDatum {
  position: THREE.Vector3;
  scale: number;
  phase: number;
}

function generateParticles(count: number, offset: number): ParticleDatum[] {
  const items: ParticleDatum[] = [];
  for (let i = 0; i < count; i += 1) {
    const s = i + offset;
    const u = seededValue(s * 3 + 1);
    const v = seededValue(s * 3 + 2);
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const radius = 1.98 + seededValue(s * 3 + 3) * 0.85;
    const position = new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta) * 0.85,
      radius * Math.cos(phi),
    );
    const scale = 0.7 + seededValue(s * 5 + 7) * 0.75;
    const phase = seededValue(s * 7 + 11) * Math.PI * 2;
    items.push({ position, scale, phase });
  }
  return items;
}

interface SceneContentProps {
  theme: Theme;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
  onReady?: () => void;
}

function SceneContent({ theme, pointerRef, scrollRef, onReady }: SceneContentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const neutralMeshRef = useRef<THREE.InstancedMesh>(null);
  const accentMeshRef = useRef<THREE.InstancedMesh>(null);
  const vertexMeshRef = useRef<THREE.InstancedMesh>(null);
  const { invalidate, camera } = useThree();

  const colors = useMemo(
    () =>
      theme === 'dark'
        ? {
            wire: '#E6EDF3',
            innerWire: '#5C6675',
            accent: '#E36243',
            particle: '#8C96A5',
          }
        : {
            wire: '#161615',
            innerWire: '#9B978C',
            accent: '#C2410C',
            particle: '#6E6B62',
          },
    [theme],
  );

  const outerEdges = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1.42, 0);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    return edges;
  }, []);

  const innerEdges = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1.06, 1);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    return edges;
  }, []);

  const vertices = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1.42, 0);
    const pos = base.getAttribute('position');
    const seen = new Set<string>();
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const key = `${vx.toFixed(3)},${vy.toFixed(3)},${vz.toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        pts.push(new THREE.Vector3(vx, vy, vz));
      }
    }
    base.dispose();
    return pts;
  }, []);

  const neutralParticles = useMemo(() => generateParticles(NEUTRAL_COUNT, 1), []);
  const accentParticles = useMemo(() => generateParticles(ACCENT_COUNT, 701), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (vertexMeshRef.current) {
      vertices.forEach((pt, idx) => {
        dummy.position.copy(pt);
        dummy.scale.setScalar(1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        vertexMeshRef.current?.setMatrixAt(idx, dummy.matrix);
      });
      vertexMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (neutralMeshRef.current) {
      neutralParticles.forEach((p, idx) => {
        dummy.position.copy(p.position);
        dummy.scale.setScalar(p.scale);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        neutralMeshRef.current?.setMatrixAt(idx, dummy.matrix);
      });
      neutralMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (accentMeshRef.current) {
      accentParticles.forEach((p, idx) => {
        dummy.position.copy(p.position);
        dummy.scale.setScalar(p.scale);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        accentMeshRef.current?.setMatrixAt(idx, dummy.matrix);
      });
      accentMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [accentParticles, dummy, neutralParticles, vertices]);

  useEffect(() => {
    onReady?.();
    invalidate();
  }, [invalidate, onReady, theme]);

  // Cap frame scheduling at max 60 FPS even on 120Hz+ displays.
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (now - lastTime >= 15.8) {
        lastTime = now;
        invalidate();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [invalidate]);

  useEffect(() => {
    return () => {
      outerEdges.dispose();
      innerEdges.dispose();
    };
  }, [innerEdges, outerEdges]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const group = groupRef.current;
    if (!group) return;

    const targetRotX = pointerRef.current.y * 0.16 + Math.sin(t * 0.22) * 0.08;
    const targetRotY = t * 0.12 + pointerRef.current.x * 0.22;

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, 1 - Math.exp(-3.2 * dt));
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, 1 - Math.exp(-3.2 * dt));

    const scrollProgress = scrollRef.current;
    const targetCamY = -scrollProgress * 0.48;
    const targetCamZ = 5.05 + scrollProgress * 0.55;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 1 - Math.exp(-4.5 * dt));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 1 - Math.exp(-4.5 * dt));
    camera.lookAt(0, targetCamY * 0.35, 0);
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={outerEdges}>
        <lineBasicMaterial color={colors.wire} transparent opacity={theme === 'dark' ? 0.58 : 0.62} />
      </lineSegments>

      <lineSegments geometry={innerEdges} rotation={[0.42, 0.65, 0]}>
        <lineBasicMaterial color={colors.innerWire} transparent opacity={theme === 'dark' ? 0.32 : 0.34} />
      </lineSegments>

      <mesh rotation={[Math.PI * 0.42, 0.28, -0.18]}>
        <torusGeometry args={[1.86, 0.0065, 8, 96]} />
        <meshBasicMaterial color={colors.accent} transparent opacity={0.85} />
      </mesh>

      <instancedMesh ref={vertexMeshRef} args={[undefined, undefined, vertices.length]}>
        <boxGeometry args={[0.045, 0.045, 0.045]} />
        <meshBasicMaterial color={colors.accent} />
      </instancedMesh>

      <instancedMesh ref={neutralMeshRef} args={[undefined, undefined, NEUTRAL_COUNT]}>
        <boxGeometry args={[0.018, 0.018, 0.018]} />
        <meshBasicMaterial color={colors.particle} transparent opacity={0.55} />
      </instancedMesh>

      <instancedMesh ref={accentMeshRef} args={[undefined, undefined, ACCENT_COUNT]}>
        <boxGeometry args={[0.022, 0.022, 0.022]} />
        <meshBasicMaterial color={colors.accent} transparent opacity={0.78} />
      </instancedMesh>
    </group>
  );
}

export default function HeroScene({ theme, onReady }: HeroSceneProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = -ny;
    };

    const onScroll = () => {
      const ratio = window.scrollY / Math.max(window.innerHeight, 1);
      scrollRef.current = Math.min(Math.max(ratio, 0), 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 5.05], fov: 42, near: 0.1, far: 40 }}
      aria-hidden="true"
    >
      <SceneContent theme={theme} pointerRef={pointerRef} scrollRef={scrollRef} onReady={onReady} />
    </Canvas>
  );
}
