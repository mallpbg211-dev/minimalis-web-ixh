"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type * as THREE from "three";

function AcademicSculpture({
  pointer,
  paused,
}: {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  paused: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (paused || !groupRef.current) return;
    const targetRotY = pointer.current.x * 0.35;
    const targetRotX = -pointer.current.y * 0.2;
    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * Math.min(1, delta * 3);
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * Math.min(1, delta * 3);
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.1} rotationIntensity={0.22} floatIntensity={0.35}>
        <mesh position={[0, 0.1, 0]} rotation={[0.35, 0.5, 0.1]}>
          <octahedronGeometry args={[1.15, 0]} />
          <meshStandardMaterial color="#17365D" roughness={0.35} metalness={0.15} />
        </mesh>
      </Float>

      <Float speed={0.85} rotationIntensity={0.15} floatIntensity={0.25}>
        <mesh position={[0, 0.1, 0]} rotation={[0.8, 0.2, 0.4]}>
          <torusGeometry args={[1.75, 0.035, 16, 64]} />
          <meshStandardMaterial color="#3978B9" roughness={0.4} metalness={0.2} />
        </mesh>
      </Float>

      <Float speed={1.3} rotationIntensity={0.2} floatIntensity={0.3}>
        <mesh position={[-1.25, -0.85, 0.45]} rotation={[0.2, 0.6, 0.3]}>
          <boxGeometry args={[0.48, 0.48, 0.48]} />
          <meshStandardMaterial color="#3978B9" roughness={0.45} />
        </mesh>
      </Float>

      <Float speed={0.95} rotationIntensity={0.18} floatIntensity={0.28}>
        <mesh position={[1.3, 0.95, -0.3]}>
          <icosahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#EAF1F8" roughness={0.3} metalness={0.1} />
        </mesh>
      </Float>
    </group>
  );
}

function StaticHeroFallback() {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-brand-light p-6"
      aria-label="Ilustrasi geometris identitas IX-H"
    >
      <svg
        viewBox="0 0 320 260"
        className="h-full max-h-[240px] w-full max-w-[300px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="20" y="20" width="280" height="220" fill="#FFFFFF" stroke="#17365D" strokeWidth="1.5" />
        <circle cx="160" cy="130" r="76" stroke="#3978B9" strokeWidth="1.5" />
        <polygon points="160,64 218,130 160,196 102,130" fill="#17365D" />
        <text
          x="160"
          y="138"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Georgia, serif"
          fontSize="26"
        >
          IX-H
        </text>
      </svg>
    </div>
  );
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function HeroCanvas() {
  const [canRender3D, setCanRender3D] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    setCanRender3D(detectWebGL() && !mq.matches);

    const onMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      setCanRender3D(detectWebGL() && !e.matches);
    };
    const onVisibilityChange = () => {
      setTabHidden(document.hidden);
    };

    mq.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      mq.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  if (!canRender3D || reducedMotion) {
    return <StaticHeroFallback />;
  }

  return (
    <div
      className="h-full w-full touch-pan-y bg-brand-light/70"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      aria-label="Visualisasi 3D interaktif identitas Kelas IX-H"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.8], fov: 42 }}
        frameloop={tabHidden ? "demand" : "always"}
        gl={{ antialias: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 5, 5]} intensity={1.1} color="#FFFFFF" />
        <directionalLight position={[-4, -3, -2]} intensity={0.45} color="#3978B9" />
        <AcademicSculpture pointer={pointerRef} paused={tabHidden} />
      </Canvas>
    </div>
  );
}
