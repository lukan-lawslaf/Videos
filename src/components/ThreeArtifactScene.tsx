import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { ArtDirection, ThreeMode } from "../types/video";

interface ThreeArtifactSceneProps {
  mode: ThreeMode;
  art: ArtDirection;
}

/**
 * Deterministic Three.js stage driven strictly by useCurrentFrame() (never useFrame()).
 */
export const ThreeArtifactScene: React.FC<ThreeArtifactSceneProps> = ({ mode, art }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rotY = frame * 0.014;
  const rotX = Math.sin(progress * Math.PI) * 0.18;

  const cameraZ = width < height ? 7.6 : 5.4;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0.15, cameraZ], fov: 40 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color={art.ink} />
      <pointLight position={[-4, -2, 3]} intensity={1.2} color={art.accent} />

      {mode === "orbitalGlobe" ? (
        <group rotation={[rotX + 0.25, rotY, 0]}>
          <mesh>
            <icosahedronGeometry args={[1.45, 2]} />
            <meshStandardMaterial
              color={art.mutedInk}
              wireframe
              transparent
              opacity={0.42}
              roughness={0.35}
              metalness={0.5}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
            <torusGeometry args={[1.95, 0.022, 16, 96]} />
            <meshStandardMaterial color={art.accent} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[1.1, 0.65, 0.7]}>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial color={art.alert} emissive={art.alert} emissiveIntensity={0.45} />
          </mesh>
        </group>
      ) : null}

      {mode === "artifactMonolith" ? (
        <group rotation={[rotX * 0.6, rotY * 0.85, 0.08]}>
          <mesh>
            <boxGeometry args={[1.6, 2.35, 0.35]} />
            <meshStandardMaterial color={art.surface} roughness={0.28} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.21]}>
            <boxGeometry args={[1.38, 2.1, 0.03]} />
            <meshStandardMaterial color={art.accent} roughness={0.35} metalness={0.85} />
          </mesh>
          <mesh rotation={[0.45, -rotY * 1.3, 0.2]}>
            <torusGeometry args={[2.05, 0.018, 12, 84]} />
            <meshStandardMaterial color={art.mutedInk} roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      ) : null}

      {mode === "depthPlanes" ? (
        <group>
          {[-1.4, -0.45, 0.55].map((zOffset, idx) => {
            const slideX = interpolate(progress, [0, 1], [-0.45 + idx * 0.35, 0.45 - idx * 0.25]);
            return (
              <mesh
                key={zOffset}
                position={[slideX, (idx - 1) * 0.25, zOffset]}
                rotation={[0.08, rotY * 0.35 - idx * 0.14, 0]}
              >
                <boxGeometry args={[2.2 - idx * 0.2, 1.35, 0.06]} />
                <meshStandardMaterial
                  color={idx === 1 ? art.accent : art.surface}
                  roughness={0.4}
                  metalness={0.55}
                />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </ThreeCanvas>
  );
};
