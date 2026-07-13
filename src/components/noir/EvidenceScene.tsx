"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { noirState } from "@/lib/noir";

const COUNT = 72;

/** 스크롤 진행도: 히어로~매니페스토 진입 구간에서 0→1 */
function scrollP() {
  if (typeof window === "undefined") return 0;
  return THREE.MathUtils.clamp(window.scrollY / (window.innerHeight * 1.35), 0, 1);
}

type SheetDatum = {
  sx: number; sy: number; sz: number;
  rx: number; ry: number; rz: number;
  spin: number;
  ty: number; jx: number; jz: number; jr: number;
  off: number;
};

/** 흩어진 서류 → 스크롤에 따라 정돈된 스택으로 조립 */
function Sheets() {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo<SheetDatum[]>(
    () =>
      Array.from({ length: COUNT }, (_, i) => {
        const r = 4.5 + Math.random() * 6.5;
        const theta = Math.random() * Math.PI * 2;
        return {
          sx: Math.cos(theta) * r,
          sy: (Math.random() - 0.5) * 7,
          sz: Math.sin(theta) * r * 0.55 - 1,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          rz: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.4,
          ty: -1.55 + i * 0.042,
          jx: (Math.random() - 0.5) * 0.14,
          jz: (Math.random() - 0.5) * 0.14,
          jr: (Math.random() - 0.5) * 0.2,
          off: Math.random() * Math.PI * 2,
        };
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = scrollP();
    const pe = p * p * (3 - 2 * p); // smoothstep

    for (let i = 0; i < COUNT; i++) {
      const d = data[i];
      // 아래쪽 종이부터 순서대로 자리를 잡는다
      const local = THREE.MathUtils.clamp((pe - (i / COUNT) * 0.42) / 0.58, 0, 1);
      const drift = Math.sin(t * 0.5 + d.off) * 0.14 * (1 - local);

      dummy.position.set(
        THREE.MathUtils.lerp(d.sx, d.jx, local),
        THREE.MathUtils.lerp(d.sy + drift, d.ty, local) +
          Math.sin(t * 0.7 + d.off) * 0.012,
        THREE.MathUtils.lerp(d.sz, d.jz, local)
      );
      dummy.rotation.set(
        THREE.MathUtils.lerp(d.rx + t * d.spin * 0.4, 0, local),
        THREE.MathUtils.lerp(d.ry + t * d.spin, d.jr, local),
        THREE.MathUtils.lerp(d.rz + t * d.spin * 0.55, 0, local)
      );
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]}>
      <boxGeometry args={[1.05, 0.014, 1.45]} />
      <meshStandardMaterial color="#D8D0BA" roughness={0.85} metalness={0.02} />
    </instancedMesh>
  );
}

/** 스택 뒤 골드 헤일로 링 — 봉인/도장 모티프 */
function Halo() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = t * 0.05;
    ref.current.rotation.x = Math.PI / 2.2 + Math.sin(t * 0.18) * 0.05;
  });
  return (
    <mesh ref={ref} position={[0, -0.35, -1.6]}>
      <torusGeometry args={[3.05, 0.011, 8, 180]} />
      <meshStandardMaterial
        color="#D4AF5E"
        metalness={0.9}
        roughness={0.28}
        emissive="#8A6A25"
        emissiveIntensity={0.7}
      />
    </mesh>
  );
}

/** 부유 먼지 입자 */
function Dust() {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(480 * 3);
    for (let i = 0; i < 480; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 17;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    return arr;
  }, []);

  useFrame((state) => {
    ref.current.rotation.y = state.clock.elapsedTime * 0.009;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.022}
        color="#D4AF5E"
        transparent
        opacity={0.32}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/** 마우스 패럴랙스 카메라 리그 (noirState 소비 — 캔버스는 pointer-events:none) */
function Rig() {
  useFrame((state) => {
    const cam = state.camera;
    cam.position.x += (noirState.mx * 0.75 - cam.position.x) * 0.045;
    cam.position.y += (-noirState.my * 0.45 + 0.25 - cam.position.y) * 0.045;
    cam.lookAt(0, -0.45, 0);
  });
  return null;
}

export default function EvidenceScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 8.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#050810", 7, 17]} />
      <ambientLight intensity={0.3} color="#33415E" />
      <directionalLight position={[5, 7, 4]} intensity={2.6} color="#E8C377" />
      <directionalLight position={[-6, 2, -4]} intensity={1.0} color="#3D5DA8" />
      <Rig />
      <Sheets />
      <Halo />
      <Dust />
    </Canvas>
  );
}
