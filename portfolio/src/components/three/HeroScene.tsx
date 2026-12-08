import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Theme } from '../../types/portfolio';

interface HeroSceneProps {
  theme: Theme;
  active: boolean;
  onReady?: () => void;
}

const MARKER_COUNT = 42;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uStrength, uDark, uScroll;
  uniform vec2 uResolution, uMouse;
  uniform vec3 uBg, uInk, uAccent;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 4; i++) {
      s += a * vnoise(p);
      p = p * 2.02 + 7.1;
      a *= 0.5;
    }
    return s;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

    // Pointer ripple: displaces the sample point outward in a decaying ring
    float d = distance(p, m);
    float ring = sin(d * 26.0 - uTime * 2.2) * exp(-d * 4.5) * uStrength * 0.035;
    p += normalize(p - m + 1e-5) * ring;

    // Gentle scroll drift + slow ambient contour drift
    p.y -= uScroll * 0.22;
    float t = uTime * 0.04;
    vec2 q = vec2(fbm(p * 1.5 + vec2(0.0, t)), fbm(p * 1.5 + vec2(5.2, 1.3) - t));
    float h = fbm(p * 1.3 + 2.2 * q + t * 0.6);

    // Thin, screen-space anti-aliased topographic contour lines
    float steps = 11.0;
    float hs = h * steps;
    float f = abs(fract(hs) - 0.5);
    float fw = clamp(fwidth(hs), 0.002, 0.5);
    float line = 1.0 - smoothstep(0.0, fw * 1.2, f);

    // Heavier index contour every 4th step
    float idx = step(mod(floor(hs), 4.0), 0.5);
    float lineIdx = (1.0 - smoothstep(0.0, fw * 2.2, f)) * idx;

    float base = mix(0.16, 0.22, uDark);
    vec3 col = uBg;
    col = mix(col, uInk, line * base + lineIdx * base * 0.9);

    // Accent highlights lines only around the pointer
    float near = smoothstep(0.42, 0.0, d) * uStrength;
    col = mix(col, uAccent, (line + lineIdx) * near * 0.85);

    // Soft tonal relief
    col += (h - 0.5) * 0.05 * (uInk - uBg);

    // Lower-left legibility vignette under the headline
    float shade = smoothstep(1.1, 0.1, length(vUv - vec2(0.12, 0.2)));
    col = mix(col, uBg, shade * 0.55);

    // Subtle film grain (~2%) to prevent banding without temporal shimmer
    float g = hash(gl_FragCoord.xy) - 0.5;
    col += g * 0.02;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function hexToSrgbVec3(hex: string): THREE.Vector3 {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface ContourFieldProps {
  theme: Theme;
  active: boolean;
  targetMouseRef: React.MutableRefObject<THREE.Vector2>;
  energyRef: React.MutableRefObject<number>;
  scrollRef: React.MutableRefObject<number>;
  onReady?: () => void;
}

function ContourField({ theme, active, targetMouseRef, energyRef, scrollRef, onReady }: ContourFieldProps) {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const markersRef = useRef<THREE.InstancedMesh>(null);
  const markerGroupRef = useRef<THREE.Group>(null);
  const { invalidate, size, gl } = useThree();

  const palette = useMemo(
    () =>
      theme === 'dark'
        ? {
            bg: hexToSrgbVec3('#0d1821'),
            ink: hexToSrgbVec3('#e3ebf1'),
            accent: hexToSrgbVec3('#7ba5ff'),
            markerHex: '#7ba5ff',
            dark: 1,
          }
        : {
            bg: hexToSrgbVec3('#e8edf0'),
            ink: hexToSrgbVec3('#13202b'),
            accent: hexToSrgbVec3('#1f4fd8'),
            markerHex: '#1f4fd8',
            dark: 0,
          },
    [theme],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 14.0 },
      uStrength: { value: 0 },
      uDark: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.7, 0.55) },
      uBg: { value: new THREE.Vector3() },
      uInk: { value: new THREE.Vector3() },
      uAccent: { value: new THREE.Vector3() },
    }),
    [],
  );

  const markerPositions = useMemo(() => {
    const list: THREE.Vector3[] = [];
    for (let i = 0; i < MARKER_COUNT; i += 1) {
      const x = -0.35 + seeded(i * 3 + 1) * 2.55;
      const y = -1.25 + seeded(i * 3 + 2) * 2.5;
      const z = -0.3 - seeded(i * 3 + 3) * 0.9;
      list.push(new THREE.Vector3(x, y, z));
    }
    return list;
  }, []);

  useEffect(() => {
    const mesh = markersRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    markerPositions.forEach((pt, idx) => {
      dummy.position.copy(pt);
      dummy.scale.setScalar(0.75 + seeded(idx + 99) * 0.65);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [markerPositions]);

  useEffect(() => {
    uniforms.uBg.value.copy(palette.bg);
    uniforms.uInk.value.copy(palette.ink);
    uniforms.uAccent.value.copy(palette.accent);
    uniforms.uDark.value = palette.dark;
    invalidate();
  }, [invalidate, palette, uniforms]);

  useEffect(() => {
    const dpr = gl.getPixelRatio();
    uniforms.uResolution.value.set(Math.max(size.width * dpr, 1), Math.max(size.height * dpr, 1));
    invalidate();
  }, [gl, invalidate, size.height, size.width, uniforms]);

  useEffect(() => {
    onReady?.();
    invalidate();
  }, [invalidate, onReady]);

  // Max 60 FPS cap, paused when offscreen or hidden.
  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (!document.hidden && now - lastTime >= 15.8) {
        lastTime = now;
        invalidate();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const mat = shaderRef.current;
    if (!mat) return;

    mat.uniforms.uTime.value = 14.0 + state.clock.elapsedTime;
    mat.uniforms.uMouse.value.lerp(targetMouseRef.current, 1 - Math.exp(-5.0 * dt));
    energyRef.current *= Math.pow(0.985, dt * 60);
    mat.uniforms.uStrength.value += (energyRef.current - mat.uniforms.uStrength.value) * (1 - Math.exp(-6.0 * dt));
    mat.uniforms.uScroll.value = THREE.MathUtils.lerp(
      mat.uniforms.uScroll.value,
      scrollRef.current,
      1 - Math.exp(-6.0 * dt),
    );

    if (markerGroupRef.current) {
      const mx = targetMouseRef.current.x - 0.5;
      const my = targetMouseRef.current.y - 0.5;
      markerGroupRef.current.position.x = THREE.MathUtils.lerp(markerGroupRef.current.position.x, -mx * 0.14, 1 - Math.exp(-4.0 * dt));
      markerGroupRef.current.position.y = THREE.MathUtils.lerp(
        markerGroupRef.current.position.y,
        -my * 0.1 + scrollRef.current * 0.25,
        1 - Math.exp(-4.0 * dt),
      );
    }
  });

  return (
    <>
      <mesh frustumCulled={false} renderOrder={-1}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>

      <group ref={markerGroupRef}>
        <instancedMesh ref={markersRef} args={[undefined, undefined, MARKER_COUNT]}>
          <boxGeometry args={[0.012, 0.012, 0.012]} />
          <meshBasicMaterial color={palette.markerHex} transparent opacity={theme === 'dark' ? 0.28 : 0.24} />
        </instancedMesh>
      </group>
    </>
  );
}

export default function HeroScene({ theme, active, onReady }: HeroSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetMouseRef = useRef(new THREE.Vector2(0.7, 0.55));
  const energyRef = useRef(0.35);
  const scrollRef = useRef(0);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1 - (e.clientY - rect.top) / rect.height;
      targetMouseRef.current.set(
        Math.min(Math.max(nx, 0), 1),
        Math.min(Math.max(ny, 0), 1),
      );
      energyRef.current = 1;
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
    <div ref={containerRef} className="h-full w-full" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: false, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 2.8], fov: 45 }}
      >
        <ContourField
          theme={theme}
          active={active}
          targetMouseRef={targetMouseRef}
          energyRef={energyRef}
          scrollRef={scrollRef}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}
