import React, { useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

interface ClawPbrMaps {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
}

/**
 * Generates an underwater studio environment reflection map so metallic PBR steel
 * catches realistic cool ocean top reflections and warm amber-gold rim highlights
 * instead of reflecting black void.
 */
const StudioAbyssEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new THREE.Scene();

    // Cool overhead abyssal skylight dome
    const domeGeo = new THREE.SphereGeometry(20, 32, 16);
    const domeCanvas = document.createElement("canvas");
    domeCanvas.width = 256;
    domeCanvas.height = 128;
    const ctx = domeCanvas.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, "#A9CDE6");
    grad.addColorStop(0.35, "#4E708A");
    grad.addColorStop(0.65, "#232B33");
    grad.addColorStop(1.0, "#121518");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    // Warm amber-gold side reflection strips for metallic rim sparkle
    ctx.fillStyle = "rgba(245, 168, 72, 0.85)";
    ctx.fillRect(20, 34, 42, 46);
    ctx.fillRect(194, 34, 42, 46);

    const envTex = new THREE.CanvasTexture(domeCanvas);
    envTex.colorSpace = THREE.SRGBColorSpace;
    const domeMat = new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    const rt = pmrem.fromScene(envScene, 0.04);
    scene.environment = rt.texture;

    return () => {
      scene.environment = null;
      rt.dispose();
      envTex.dispose();
      domeGeo.dispose();
      domeMat.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
};

function buildWeatheredSteelMaps(img: HTMLImageElement): ClawPbrMaps {
  const size = 1024;
  const cAlbedo = document.createElement("canvas");
  cAlbedo.width = size;
  cAlbedo.height = size;
  const ctxA = cAlbedo.getContext("2d")!;
  ctxA.drawImage(img, 0, 0, size, size);

  const imgData = ctxA.getImageData(0, 0, size, size);
  const d = imgData.data;

  const cBump = document.createElement("canvas");
  cBump.width = size;
  cBump.height = size;
  const ctxB = cBump.getContext("2d")!;
  const bumpData = ctxB.createImageData(size, size);

  const cRough = document.createElement("canvas");
  cRough.width = size;
  cRough.height = size;
  const ctxR = cRough.getContext("2d")!;
  const roughData = ctxR.createImageData(size, size);

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const rustBias = Math.max(0, (r - b) / 255);

    // Rich forged dark steel + oxidized amber-rust contrast (visible detail, never crushed black)
    d[i] = Math.min(255, Math.round(r * 0.92 + rustBias * 95));
    d[i + 1] = Math.min(255, Math.round(g * 0.84 + rustBias * 26));
    d[i + 2] = Math.min(255, Math.round(b * 0.82));

    const pVal = Math.max(0, Math.min(255, Math.round((lum - 70) * 2.1)));
    bumpData.data[i] = pVal;
    bumpData.data[i + 1] = pVal;
    bumpData.data[i + 2] = pVal;
    bumpData.data[i + 3] = 255;

    const rVal = Math.max(85, Math.min(240, Math.round(115 + rustBias * 140 + (128 - lum) * 0.35)));
    roughData.data[i] = rVal;
    roughData.data[i + 1] = rVal;
    roughData.data[i + 2] = rVal;
    roughData.data[i + 3] = 255;
  }

  ctxA.putImageData(imgData, 0, 0);
  ctxB.putImageData(bumpData, 0, 0);
  ctxR.putImageData(roughData, 0, 0);

  // Scratches, ocean silt streaks & weld seams
  ctxA.strokeStyle = "rgba(215, 224, 232, 0.24)";
  for (let s = 0; s < 90; s++) {
    ctxA.lineWidth = 1 + (s % 2);
    const x1 = (s * 137) % size;
    const y1 = (s * 293) % size;
    ctxA.beginPath();
    ctxA.moveTo(x1, y1);
    ctxA.lineTo(x1 + ((s % 5) - 2) * 32, y1 + 36 + (s % 48));
    ctxA.stroke();
  }

  const albedo = new THREE.CanvasTexture(cAlbedo);
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.needsUpdate = true;

  const roughness = new THREE.CanvasTexture(cRough);
  roughness.wrapS = roughness.wrapT = THREE.RepeatWrapping;
  roughness.needsUpdate = true;

  return { albedo, bump, roughness };
}

interface TineArmProps {
  x: number;
  z: number;
  side: -1 | 1;
  spreadAngle: number;
  scale?: number;
  steelMat: THREE.MeshStandardMaterial;
  rustMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
}

const ArticulatedTineArm: React.FC<TineArmProps> = ({
  x,
  z,
  side,
  spreadAngle,
  scale = 1,
  steelMat,
  rustMat,
  chromeMat,
}) => {
  return (
    <group position={[x, 0.56, z]} rotation={[0, 0, side * spreadAngle]} scale={scale}>
      {/* Heavy Clevis Pivot Pin & Bolt Collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rustMat}>
        <cylinderGeometry args={[0.24, 0.24, 0.36, 20]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={chromeMat}>
        <cylinderGeometry args={[0.11, 0.11, 0.42, 16]} />
      </mesh>

      {/* Hydraulic Cylinder Housing + Chrome Piston Rod anchored into upper strut */}
      <group position={[-side * 0.22, -0.30, 0.08]} rotation={[0, 0, side * 0.62]}>
        <mesh material={rustMat}>
          <cylinderGeometry args={[0.085, 0.095, 0.78, 16]} />
        </mesh>
        <mesh position={[0, -0.44, 0]} material={chromeMat}>
          <cylinderGeometry args={[0.048, 0.048, 0.52, 14]} />
        </mesh>
      </group>

      {/* Upper Forged Strut Beam */}
      <group position={[side * 0.42, -0.74, 0]} rotation={[0, 0, side * 0.50]}>
        <mesh material={steelMat}>
          <boxGeometry args={[0.29, 1.66, 0.27]} />
        </mesh>
        <mesh position={[side * 0.145, 0, 0]} material={rustMat}>
          <boxGeometry args={[0.07, 1.50, 0.18]} />
        </mesh>
      </group>

      {/* Mid-Knuckle Joint */}
      <group position={[side * 0.88, -1.46, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={rustMat}>
          <cylinderGeometry args={[0.22, 0.22, 0.35, 18]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={chromeMat}>
          <cylinderGeometry args={[0.095, 0.095, 0.41, 14]} />
        </mesh>

        {/* Lower Curved Grappling Jaw Arm */}
        <group position={[-side * 0.34, -0.78, 0]} rotation={[0, 0, -side * 0.42]}>
          <mesh material={steelMat}>
            <boxGeometry args={[0.27, 1.68, 0.25]} />
          </mesh>
          <mesh position={[side * 0.135, 0, 0]} material={rustMat}>
            <boxGeometry args={[0.065, 1.50, 0.16]} />
          </mesh>
          {/* Welded Tapered Hardened Steel Jaw Tip cleanly seated on jaw end */}
          <mesh position={[-side * 0.06, -0.96, 0]} rotation={[0, 0, Math.PI - side * 0.38]} material={rustMat}>
            <coneGeometry args={[0.16, 0.48, 6]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

interface ClementineClaw3DProps {
  openAngle?: number;
  yaw?: number;
  pitch?: number;
}

export const ClementineClaw3DScene: React.FC<ClementineClaw3DProps> = ({
  openAngle = 0.22,
  yaw = -0.25,
  pitch = 0.13,
}) => {
  const { width, height } = useVideoConfig();
  const [maps, setMaps] = useState<ClawPbrMaps | null>(null);

  useEffect(() => {
    const handle = delayRender("Loading CC0 weathered steel texture");
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setMaps(buildWeatheredSteelMaps(img));
      continueRender(handle);
    };
    img.onerror = () => {
      continueRender(handle);
    };
    img.src = staticFile("media/project-azorian/leaking-top-edge-taupe-rusted-stained-discolored-old-metal-steel.jpg");
  }, []);

  if (!maps) {
    return null;
  }

  const steelMat = new THREE.MeshStandardMaterial({
    map: maps.albedo,
    bumpMap: maps.bump,
    bumpScale: 0.065,
    roughnessMap: maps.roughness,
    metalness: 0.48,
    roughness: 0.52,
    envMapIntensity: 1.5,
    color: new THREE.Color("#B9C4CF"),
  });

  const rustMat = new THREE.MeshStandardMaterial({
    map: maps.albedo,
    bumpMap: maps.bump,
    bumpScale: 0.08,
    roughnessMap: maps.roughness,
    metalness: 0.36,
    roughness: 0.68,
    envMapIntensity: 1.25,
    color: new THREE.Color("#D48E57"),
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#D6DCE2"),
    metalness: 0.90,
    roughness: 0.20,
    envMapIntensity: 1.8,
  });

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, -0.55, 7.35], fov: 40 }}
      gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.45 }}
      style={{ position: "absolute", inset: 0, backgroundColor: "transparent" }}
    >
      <StudioAbyssEnvironment />

      {/* 3-Point Deep-Sea Key + Front Fill + Strong Amber-Gold Rim Lighting */}
      <ambientLight intensity={0.65} color="#7A9BB5" />
      <directionalLight position={[-3.5, 5.0, 6.0]} intensity={2.2} color="#D8E7F5" />
      <directionalLight position={[5.5, 2.0, 2.0]} intensity={3.2} color="#F5AA4B" />
      <directionalLight position={[-5.5, -1.0, -2.5]} intensity={2.4} color="#E08B35" />
      <pointLight position={[0, -2.8, 4.5]} intensity={1.8} color="#9BBBD6" distance={14} />

      <group rotation={[pitch, yaw, 0]} position={[0, 0.35, 0]}>
        {/* Heavy Drill-Pipe String & Swivel Couplers */}
        <mesh position={[0, 2.30, 0]} material={steelMat}>
          <cylinderGeometry args={[0.16, 0.16, 2.6, 20]} />
        </mesh>
        {[1.50, 2.10, 2.70].map((cy) => (
          <mesh key={cy} position={[0, cy, 0]} material={rustMat}>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 20]} />
          </mesh>
        ))}

        {/* Twin Hoist Guide Cables */}
        <mesh position={[-0.75, 2.10, 0]} rotation={[0, 0, -0.14]} material={chromeMat}>
          <cylinderGeometry args={[0.028, 0.028, 2.5, 10]} />
        </mesh>
        <mesh position={[0.75, 2.10, 0]} rotation={[0, 0, 0.14]} material={chromeMat}>
          <cylinderGeometry args={[0.028, 0.028, 2.5, 10]} />
        </mesh>

        {/* Central Hydraulic Gimbal Head Block */}
        <mesh position={[0, 1.04, 0]} material={steelMat}>
          <cylinderGeometry args={[0.62, 0.88, 0.56, 8]} />
        </mesh>
        <mesh position={[0, 1.04, 0.45]} material={rustMat}>
          <boxGeometry args={[0.78, 0.28, 0.14]} />
        </mesh>

        {/* Main 2,000-ton Steel Capture Spine Truss Beam */}
        <mesh position={[0, 0.60, 0]} material={steelMat}>
          <boxGeometry args={[3.9, 0.46, 0.72]} />
        </mesh>
        <mesh position={[0, 0.85, 0]} material={rustMat}>
          <boxGeometry args={[3.96, 0.07, 0.76]} />
        </mesh>
        <mesh position={[0, 0.35, 0]} material={rustMat}>
          <boxGeometry args={[3.96, 0.07, 0.76]} />
        </mesh>

        {/* Vertical & Diagonal Truss Webbing Gussets */}
        {[-1.55, -0.95, -0.35, 0.35, 0.95, 1.55].map((gx) => (
          <group key={gx}>
            <mesh position={[gx, 0.60, 0.37]} material={rustMat}>
              <boxGeometry args={[0.09, 0.42, 0.06]} />
            </mesh>
            <mesh position={[gx, 0.60, -0.37]} material={rustMat}>
              <boxGeometry args={[0.09, 0.42, 0.06]} />
            </mesh>
            <mesh position={[gx + 0.24, 0.60, 0.35]} rotation={[0, 0, 0.75]} material={steelMat}>
              <boxGeometry args={[0.06, 0.52, 0.04]} />
            </mesh>
          </group>
        ))}

        {/* Bolt Heads along Spine Beam */}
        {[-1.75, -1.25, -0.65, 0, 0.65, 1.25, 1.75].map((bx) => (
          <mesh key={bx} position={[bx, 0.79, 0.38]} rotation={[Math.PI / 2, 0, 0]} material={chromeMat}>
            <cylinderGeometry args={[0.036, 0.036, 0.06, 8]} />
          </mesh>
        ))}

        {/* 4 Heavy Forged Articulated Grappling Tines */}
        <ArticulatedTineArm x={-1.52} z={0.18} side={-1} spreadAngle={openAngle} steelMat={steelMat} rustMat={rustMat} chromeMat={chromeMat} />
        <ArticulatedTineArm x={1.52} z={0.18} side={1} spreadAngle={openAngle} steelMat={steelMat} rustMat={rustMat} chromeMat={chromeMat} />
        <ArticulatedTineArm x={-0.78} z={-0.22} side={-1} spreadAngle={openAngle * 0.72} scale={0.88} steelMat={steelMat} rustMat={rustMat} chromeMat={chromeMat} />
        <ArticulatedTineArm x={0.78} z={-0.22} side={1} spreadAngle={openAngle * 0.72} scale={0.88} steelMat={steelMat} rustMat={rustMat} chromeMat={chromeMat} />
      </group>
    </ThreeCanvas>
  );
};

export const ClementineClaw3DCutout: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ClementineClaw3DScene openAngle={0.22} yaw={-0.24} pitch={0.12} />
    </AbsoluteFill>
  );
};

/**
 * Animated 3D PBR Clementine claw loop for Scene 24a GIF!
 */
export const ClementineClaw3DGif: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const phase = (frame / Math.max(1, durationInFrames)) * Math.PI * 2;
  const openAngle = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(phase));
  const yaw = -0.35 + 0.25 * Math.sin(phase);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0D1115" }}>
      <ClementineClaw3DScene openAngle={openAngle} yaw={yaw} pitch={0.12} />
    </AbsoluteFill>
  );
};
