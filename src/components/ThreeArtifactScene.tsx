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
 * Avoids dark unlit wireframe boxes; uses clean metallic/emissive architectural forms.
 */
export const ThreeArtifactScene: React.FC<ThreeArtifactSceneProps> = ({ mode, art }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rotY = frame * 0.014;
  const rotX = Math.sin(progress * Math.PI) * 0.16;
  const cameraZ = width < height ? 7.6 : 5.4;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0.15, cameraZ], fov: 40 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.95} />
      <hemisphereLight args={[art.ink, art.ground, 0.85]} />
      <directionalLight position={[5, 7, 6]} intensity={2.1} color={art.ink} />
      <pointLight position={[-4, -2, 4]} intensity={1.7} color={art.accent} />
      <pointLight position={[3, 2, -3]} intensity={1.1} color="#8EB6D6" />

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
            <meshStandardMaterial color={art.accent} metalness={0.82} roughness={0.2} />
          </mesh>
          <mesh position={[1.1, 0.65, 0.7]}>
            <sphereGeometry args={[0.12, 20, 20]} />
            <meshStandardMaterial color={art.alert} emissive={art.alert} emissiveIntensity={0.65} />
          </mesh>
        </group>
      ) : null}

      {mode === "artifactMonolith" ? (
        <group rotation={[rotX * 0.5, rotY * 0.75, 0.06]}>
          {/* Brushed brass & precision steel gyroscopic rings (replaces dark wireframe box) */}
          <mesh rotation={[Math.PI / 3, 0.2, 0]}>
            <torusGeometry args={[1.65, 0.045, 20, 96]} />
            <meshStandardMaterial color={art.accent} roughness={0.22} metalness={0.88} />
          </mesh>
          <mesh rotation={[-Math.PI / 4, rotY * 0.6, 0.4]}>
            <torusGeometry args={[1.25, 0.032, 16, 84]} />
            <meshStandardMaterial color={art.ink} roughness={0.28} metalness={0.78} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial
              color="#7A8694"
              roughness={0.24}
              metalness={0.85}
              emissive={art.accent}
              emissiveIntensity={0.14}
            />
          </mesh>
        </group>
      ) : null}

      {mode === "depthPlanes" ? (
        <group position={[0, 0.22, 0]}>
          {[-1.2, -0.25, 0.7].map((zOffset, idx) => {
            const slideX = interpolate(progress, [0, 1], [-0.55 + idx * 0.4, 0.55 - idx * 0.3]);
            return (
              <group
                key={zOffset}
                position={[slideX, (idx - 1) * 0.26, zOffset]}
                rotation={[0.08, rotY * 0.35 - idx * 0.14, 0]}
              >
                <mesh>
                  <torusGeometry args={[1.25 - idx * 0.18, 0.028, 16, 72]} />
                  <meshStandardMaterial
                    color={idx === 1 ? art.accent : art.ink}
                    roughness={0.26}
                    metalness={0.82}
                    emissive={idx === 1 ? art.accent : "#000000"}
                    emissiveIntensity={idx === 1 ? 0.2 : 0}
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
