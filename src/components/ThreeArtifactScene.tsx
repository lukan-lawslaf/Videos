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
      <ambientLight intensity={0.85} />
      <hemisphereLight args={[art.ink, art.ground, 0.75]} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color={art.ink} />
      <pointLight position={[-4, -2, 4]} intensity={1.6} color={art.accent} />

      {mode === "orbitalGlobe" ? (
        <group rotation={[rotX + 0.25, rotY, 0]}>
          <mesh>
            <icosahedronGeometry args={[1.45, 2]} />
            <meshStandardMaterial
              color={art.ink}
              wireframe
              transparent
              opacity={0.48}
              roughness={0.35}
              metalness={0.5}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
            <torusGeometry args={[1.95, 0.028, 16, 96]} />
            <meshStandardMaterial color={art.accent} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[1.1, 0.65, 0.7]}>
            <sphereGeometry args={[0.12, 20, 20]} />
            <meshStandardMaterial color={art.alert} emissive={art.alert} emissiveIntensity={0.65} />
          </mesh>
        </group>
      ) : null}

      {mode === "artifactMonolith" ? (
        <group rotation={[rotX * 0.6, rotY * 0.85, 0.08]}>
          <mesh>
            <boxGeometry args={[1.6, 2.35, 0.35]} />
            <meshStandardMaterial color="#2A313B" roughness={0.28} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.21]}>
            <boxGeometry args={[1.38, 2.1, 0.03]} />
            <meshStandardMaterial color={art.accent} roughness={0.32} metalness={0.85} />
          </mesh>
          <mesh rotation={[0.45, -rotY * 1.3, 0.2]}>
            <torusGeometry args={[2.05, 0.022, 12, 84]} />
            <meshStandardMaterial color={art.mutedInk} roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      ) : null}

      {mode === "depthPlanes" ? (
        <group position={[0, 0.28, 0]}>
          {[-1.3, -0.35, 0.6].map((zOffset, idx) => {
            const slideX = interpolate(progress, [0, 1], [-0.55 + idx * 0.4, 0.55 - idx * 0.3]);
            return (
              <group
                key={zOffset}
                position={[slideX, (idx - 1) * 0.28, zOffset]}
                rotation={[0.1, rotY * 0.4 - idx * 0.16, 0]}
              >
                <mesh>
                  <boxGeometry args={[2.3 - idx * 0.22, 1.35, 0.07]} />
                  <meshStandardMaterial
                    color={idx === 1 ? art.accent : "#2B323B"}
                    roughness={0.34}
                    metalness={0.65}
                  />
                </mesh>
                <mesh>
                  <boxGeometry args={[2.32 - idx * 0.22, 1.37, 0.08]} />
                  <meshStandardMaterial
                    color={idx === 1 ? art.ink : art.accent}
                    wireframe
                    transparent
                    opacity={0.45}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      ) : null}
    </ThreeCanvas>
  );
};
