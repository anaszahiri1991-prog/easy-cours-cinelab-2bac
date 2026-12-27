import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Play,
  Pause,
  RotateCcw,
  Snowflake,
  Flame,
  Zap,
  Droplets,
  Info,
  ChevronDown,
  Sparkles,
  Maximize2
} from 'lucide-react';
import { KineticParameters, ReactionModel } from '../types/chemistry';
import { REAL_REACTIONS } from '../constants/reactionsData';

interface Reaction3DSceneProps {
  currentReaction: ReactionModel;
  onSelectReaction?: (reaction: ReactionModel) => void;
  params: KineticParameters;
  onParamsChange: (newParams: Partial<KineticParameters>) => void;
  progress: number; // 0 to 1
  elapsedTime: number; // in seconds
  isRunning: boolean;
  onToggleRunning: () => void;
  onReset: () => void;
  onQuench: () => void;
}

export const Reaction3DScene: React.FC<Reaction3DSceneProps> = ({
  currentReaction,
  onSelectReaction,
  params,
  onParamsChange,
  progress,
  elapsedTime,
  isRunning,
  onToggleRunning,
  onReset,
  onQuench,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const meniscusMeshRef = useRef<THREE.Mesh | null>(null);
  const stirBarRef = useRef<THREE.Mesh | null>(null);
  const bubblesGroupRef = useRef<THREE.Group | null>(null);
  const mercuryRef = useRef<THREE.Mesh | null>(null);
  const heaterGlowRef = useRef<THREE.PointLight | null>(null);
  const heaterRingRef = useRef<THREE.Mesh | null>(null);
  const iceCubesGroupRef = useRef<THREE.Group | null>(null);
  const precipitatePointsRef = useRef<THREE.Points | null>(null);

  // Camera Orbit state
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: 0.5, phi: 0.35, radius: 7.2 });
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Selector dropdown state
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.035);

    // Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    cameraRef.current = camera;
    const updateCameraPos = () => {
      const { theta, phi, radius } = cameraAngleRef.current;
      camera.position.x = radius * Math.sin(theta) * Math.cos(phi);
      camera.position.y = radius * Math.sin(phi) + 1.25;
      camera.position.z = radius * Math.cos(theta) * Math.cos(phi);
      camera.lookAt(0, 1.25, 0);
    };
    updateCameraPos();

    // Renderer with standard depth & robust buffer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.3);
    fillLight.position.set(-6, 5, -4);
    scene.add(fillLight);

    const underLight = new THREE.DirectionalLight(0xffffff, 0.5);
    underLight.position.set(0, -3, 2);
    scene.add(underLight);

    const heaterGlow = new THREE.PointLight(0xf97316, 0, 4);
    heaterGlow.position.set(0, 0.55, 0);
    scene.add(heaterGlow);
    heaterGlowRef.current = heaterGlow;

    // --- Laboratory Bench / Floor ---
    const benchGeo = new THREE.CylinderGeometry(5.0, 5.0, 0.2, 48);
    const benchMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.3,
      metalness: 0.2,
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.y = -0.1;
    bench.receiveShadow = true;
    scene.add(bench);

    // Lab grid rings
    const ringGeo = new THREE.RingGeometry(2.5, 4.5, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.15,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    // --- Magnetic Stirrer Hotplate Base ---
    const plateGroup = new THREE.Group();
    // Body
    const bodyGeo = new THREE.BoxGeometry(2.4, 0.45, 2.6);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.8,
    });
    const plateBody = new THREE.Mesh(bodyGeo, bodyMat);
    plateBody.position.y = 0.225;
    plateBody.castShadow = true;
    plateBody.receiveShadow = true;
    plateGroup.add(plateBody);

    // Ceramic top plate
    const topPlateGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.08, 36);
    const topPlateMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.15,
    });
    const topPlate = new THREE.Mesh(topPlateGeo, topPlateMat);
    topPlate.position.set(0, 0.48, -0.15);
    topPlate.castShadow = true;
    topPlate.receiveShadow = true;
    plateGroup.add(topPlate);

    // Heating Ring indicator (glows red/orange when heating)
    const heatRingGeo = new THREE.RingGeometry(0.5, 0.95, 32);
    const heatRingMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const heatRing = new THREE.Mesh(heatRingGeo, heatRingMat);
    heatRing.rotation.x = -Math.PI / 2;
    heatRing.position.set(0, 0.525, -0.15);
    plateGroup.add(heatRing);
    heaterRingRef.current = heatRing;

    // Front Control Panel Screen
    const screenGeo = new THREE.PlaneGeometry(1.2, 0.25);
    const screenMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 0.25, 1.305);
    plateGroup.add(screen);

    // Knobs
    const knobGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 24);
    const knobMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
    const knob1 = new THREE.Mesh(knobGeo, knobMat);
    knob1.rotation.x = Math.PI / 2;
    knob1.position.set(-0.7, 0.22, 1.31);
    const knob2 = new THREE.Mesh(knobGeo, knobMat);
    knob2.rotation.x = Math.PI / 2;
    knob2.position.set(0.7, 0.22, 1.31);
    plateGroup.add(knob1);
    plateGroup.add(knob2);

    scene.add(plateGroup);

    // --- Glass Beaker (250 mL) ---
    const beakerGroup = new THREE.Group();
    beakerGroup.position.set(0, 0.52, -0.15);

    // 1. LIQUID MESH (Rendered FIRST, fully visible and vibrant)
    const liquidGeo = new THREE.CylinderGeometry(0.81, 0.81, 1.45, 40);
    const liquidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf1f5f9),
      roughness: 0.1,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88,
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.y = 0.75;
    beakerGroup.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // Meniscus surface top
    const meniscusGeo = new THREE.CircleGeometry(0.81, 40);
    const meniscusMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf1f5f9),
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscusMesh.rotation.x = -Math.PI / 2;
    meniscusMesh.position.y = 1.475;
    beakerGroup.add(meniscusMesh);
    meniscusMeshRef.current = meniscusMesh;

    // 2. GLASS WALL (Rendered with transparent standard material)
    const glassGeo = new THREE.CylinderGeometry(0.85, 0.85, 2.0, 48, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.05,
      metalness: 0.05,
      transmission: 0.75,
      ior: 1.45,
      side: THREE.DoubleSide,
      depthWrite: false, // Prevents glass from hiding liquid inside
    });
    const beakerWall = new THREE.Mesh(glassGeo, glassMat);
    beakerWall.position.y = 1.0;
    beakerGroup.add(beakerWall);

    // Beaker Bottom
    const bottomGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.05, 48);
    const beakerBottom = new THREE.Mesh(bottomGeo, glassMat);
    beakerBottom.position.y = 0.025;
    beakerGroup.add(beakerBottom);

    // Beaker Lip / Rim
    const lipGeo = new THREE.TorusGeometry(0.85, 0.035, 12, 48);
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.6 });
    const lipMesh = new THREE.Mesh(lipGeo, lipMat);
    lipMesh.rotation.x = Math.PI / 2;
    lipMesh.position.y = 2.0;
    beakerGroup.add(lipMesh);

    // Graduation Lines (White rings with text)
    for (let i = 1; i <= 4; i++) {
      const gradGeo = new THREE.RingGeometry(0.842, 0.852, 32);
      const gradMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
      });
      const gradRing = new THREE.Mesh(gradGeo, gradMat);
      gradRing.rotation.x = Math.PI / 2;
      gradRing.position.y = 0.35 + i * 0.32;
      beakerGroup.add(gradRing);
    }

    // --- Magnetic Stir Bar (Teflon Flea) ---
    const stirBarGeo = new THREE.CapsuleGeometry(0.065, 0.45, 8, 16);
    const stirBarMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.1,
    });
    const stirBar = new THREE.Mesh(stirBarGeo, stirBarMat);
    stirBar.rotation.z = Math.PI / 2;
    stirBar.position.y = 0.08;
    beakerGroup.add(stirBar);
    stirBarRef.current = stirBar;

    // --- Dynamic Bubbles Group (for CaCO3 or Catalase effervescence) ---
    const bubblesGroup = new THREE.Group();
    for (let i = 0; i < 45; i++) {
      const bGeo = new THREE.SphereGeometry(0.02 + Math.random() * 0.03, 8, 8);
      const bMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.75,
        roughness: 0.1,
      });
      const bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.position.set(
        (Math.random() - 0.5) * 1.3,
        0.1 + Math.random() * 1.3,
        (Math.random() - 0.5) * 1.3
      );
      bMesh.userData = {
        speed: 0.01 + Math.random() * 0.018,
        wobble: Math.random() * Math.PI * 2,
      };
      bubblesGroup.add(bMesh);
    }
    beakerGroup.add(bubblesGroup);
    bubblesGroupRef.current = bubblesGroup;

    // --- Precipitate Cloud (for sulfur, AgCl, etc.) ---
    const pGeo = new THREE.BufferGeometry();
    const pCount = 300;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 1.35;
      pPos[i + 1] = 0.15 + Math.random() * 1.25;
      pPos[i + 2] = (Math.random() - 0.5) * 1.35;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.045,
      transparent: true,
      opacity: 0,
    });
    const precipPoints = new THREE.Points(pGeo, pMat);
    beakerGroup.add(precipPoints);
    precipitatePointsRef.current = precipPoints;

    // --- Thermometer dipped in Beaker ---
    const thermoGroup = new THREE.Group();
    thermoGroup.position.set(0.55, 1.2, 0.4);
    thermoGroup.rotation.z = -0.15;
    thermoGroup.rotation.x = -0.1;

    // Glass tube
    const tubeGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.4, 20);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.55,
      roughness: 0.1,
    });
    const thermoTube = new THREE.Mesh(tubeGeo, tubeMat);
    thermoGroup.add(thermoTube);

    // Bulb at bottom
    const bulbGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 });
    const thermoBulb = new THREE.Mesh(bulbGeo, bulbMat);
    thermoBulb.position.y = -1.18;
    thermoGroup.add(thermoBulb);

    // Red Mercury column inside
    const mercuryGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 16);
    const mercuryMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const mercuryMesh = new THREE.Mesh(mercuryGeo, mercuryMat);
    mercuryMesh.position.y = -0.5;
    thermoGroup.add(mercuryMesh);
    mercuryRef.current = mercuryMesh;

    beakerGroup.add(thermoGroup);

    // --- Quench / Ice Bath Container (hidden by default) ---
    const iceGroup = new THREE.Group();
    const iceTubGeo = new THREE.CylinderGeometry(1.25, 1.2, 0.95, 36, 1, true);
    const iceTubMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.55,
      roughness: 0.1,
    });
    const iceTub = new THREE.Mesh(iceTubGeo, iceTubMat);
    iceTub.position.y = 0.45;
    iceGroup.add(iceTub);

    // Floating Ice cubes
    for (let k = 0; k < 14; k++) {
      const angle = (k / 14) * Math.PI * 2;
      const cubeGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
      const cubeMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.8,
        roughness: 0.08,
      });
      const cube = new THREE.Mesh(cubeGeo, cubeMat);
      cube.position.set(Math.cos(angle) * 1.02, 0.45 + (k % 2) * 0.15, Math.sin(angle) * 1.02);
      cube.rotation.set(Math.random(), Math.random(), Math.random());
      iceGroup.add(cube);
    }
    beakerGroup.add(iceGroup);
    iceGroup.visible = false;
    iceCubesGroupRef.current = iceGroup;

    scene.add(beakerGroup);

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    // Double trigger to ensure sizing is exact after initial flex layout
    setTimeout(handleResize, 100);

    // Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Stir Bar Rotation
      if (stirBarRef.current) {
        if (params.stirringSpeed > 0 && !params.isQuenched) {
          const speedFactor = (params.stirringSpeed / 60) * Math.PI * 2;
          stirBarRef.current.rotation.y += speedFactor * delta;
        }
      }

      // Bubbles Motion
      if (bubblesGroupRef.current) {
        const hasEffervescence =
          currentReaction.particleEffect === 'bubbles' ||
          params.catalyst === 'mno2' ||
          params.catalyst === 'catalase';
        bubblesGroupRef.current.visible = hasEffervescence && isRunning && !params.isQuenched;

        if (bubblesGroupRef.current.visible) {
          const count = bubblesGroupRef.current.children.length;
          for (let i = 0; i < count; i++) {
            const b = bubblesGroupRef.current.children[i] as THREE.Mesh;
            const data = b.userData;
            const tempSpeedMultiplier = (params.temperature + 20) / 45;
            b.position.y += data.speed * tempSpeedMultiplier;
            b.position.x += Math.sin(time * 3 + data.wobble) * 0.003;
            if (b.position.y > 1.4) {
              b.position.y = 0.12;
              b.position.x = (Math.random() - 0.5) * 1.3;
              b.position.z = (Math.random() - 0.5) * 1.3;
            }
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Dynamic Color, Thermometer, Ice bath when props change
  useEffect(() => {
    // 1. Color Interpolation for Liquid & Meniscus
    if (liquidMeshRef.current) {
      const mat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
      const menMat = meniscusMeshRef.current
        ? (meniscusMeshRef.current.material as THREE.MeshStandardMaterial)
        : null;

      if (currentReaction.id === 'h2o2_i_minus' || currentReaction.id === 's2o8_i_minus') {
        // Clear/translucent to yellow, amber, and deep iodine brown
        const colorStart = new THREE.Color(0xf1f5f9);
        const colorMid = new THREE.Color(0xf59e0b); // Amber yellow
        const colorEnd = new THREE.Color(0x451a03); // Deep iodine brown

        const targetColor = new THREE.Color();
        if (progress < 0.25) {
          targetColor.lerpColors(colorStart, colorMid, progress / 0.25);
        } else {
          targetColor.lerpColors(colorMid, colorEnd, (progress - 0.25) / 0.75);
        }
        mat.color.copy(targetColor);
        mat.opacity = 0.8 + progress * 0.18;
        if (menMat) {
          menMat.color.copy(targetColor);
          menMat.opacity = 0.85 + progress * 0.15;
        }
      } else if (currentReaction.particleEffect === 'precipitate') {
        const colorStart = new THREE.Color(currentReaction.colorStart);
        const colorEnd = new THREE.Color(currentReaction.colorEnd);
        mat.color.lerpColors(colorStart, colorEnd, progress);
        mat.opacity = 0.75 + progress * 0.23;
        if (menMat) {
          menMat.color.lerpColors(colorStart, colorEnd, progress);
        }
      } else {
        const colorStart = new THREE.Color(currentReaction.colorStart);
        const colorEnd = new THREE.Color(currentReaction.colorEnd);
        mat.color.lerpColors(colorStart, colorEnd, progress);
        if (menMat) {
          menMat.color.lerpColors(colorStart, colorEnd, progress);
        }
      }
    }

    // Precipitate points visibility & opacity
    if (precipitatePointsRef.current) {
      const pMat = precipitatePointsRef.current.material as THREE.PointsMaterial;
      if (currentReaction.particleEffect === 'precipitate') {
        pMat.opacity = progress * 0.85;
        pMat.color.set(currentReaction.colorEnd);
      } else {
        pMat.opacity = 0;
      }
    }

    // 2. Thermometer Mercury Column height
    if (mercuryRef.current) {
      const tempFraction = Math.max(0, Math.min(1, params.temperature / 80));
      const scaleH = 0.2 + tempFraction * 1.5;
      mercuryRef.current.scale.set(1, scaleH, 1);
      mercuryRef.current.position.y = -1.1 + scaleH / 2;
    }

    // 3. Hotplate Glow based on Temperature
    if (heaterGlowRef.current && heaterRingRef.current) {
      const heatMat = heaterRingRef.current.material as THREE.MeshBasicMaterial;
      if (params.temperature > 30 && !params.isQuenched) {
        const heatFrac = (params.temperature - 30) / 50;
        heaterGlowRef.current.intensity = heatFrac * 2.5;
        heatMat.opacity = heatFrac * 0.85;
      } else {
        heaterGlowRef.current.intensity = 0;
        heatMat.opacity = 0;
      }
    }

    // 4. Ice bath visibility
    if (iceCubesGroupRef.current) {
      iceCubesGroupRef.current.visible = params.isQuenched || params.temperature <= 5;
    }
  }, [progress, params.temperature, params.isQuenched, currentReaction, params.catalyst]);

  // Orbit drag handlers for mouse / touch
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !cameraRef.current) return;
    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };

    cameraAngleRef.current.theta -= deltaX * 0.008;
    cameraAngleRef.current.phi = Math.max(
      0.08,
      Math.min(1.3, cameraAngleRef.current.phi + deltaY * 0.008)
    );

    const { theta, phi, radius } = cameraAngleRef.current;
    cameraRef.current.position.x = radius * Math.sin(theta) * Math.cos(phi);
    cameraRef.current.position.y = radius * Math.sin(phi) + 1.25;
    cameraRef.current.position.z = radius * Math.cos(theta) * Math.cos(phi);
    cameraRef.current.lookAt(0, 1.25, 0);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!cameraRef.current) return;
    cameraAngleRef.current.radius = Math.max(
      4.5,
      Math.min(12.0, cameraAngleRef.current.radius + e.deltaY * 0.005)
    );
    const { theta, phi, radius } = cameraAngleRef.current;
    cameraRef.current.position.x = radius * Math.sin(theta) * Math.cos(phi);
    cameraRef.current.position.y = radius * Math.sin(phi) + 1.25;
    cameraRef.current.position.z = radius * Math.cos(theta) * Math.cos(phi);
    cameraRef.current.lookAt(0, 1.25, 0);
  };

  // Compute calculated kinetic values for Terminale BIOF display
  const xFinal = Math.min(params.concentrationA, params.concentrationB / 2) * 50; // mmol in 50mL
  const currentX = (xFinal * progress).toFixed(2);
  const tempFactor = Math.exp((params.temperature - 25) / 18);
  const catFactor = params.catalyst !== 'none' ? 3.5 : 1.0;
  const currentRate = params.isQuenched
    ? '0.00'
    : (0.12 * tempFactor * catFactor * (1 - progress)).toFixed(3);

  return (
    <div className="relative w-full h-full flex flex-col xl:flex-row bg-slate-950 overflow-hidden select-none">
      {/* 3D Canvas Viewport */}
      <div
        ref={mountRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className="relative flex-1 min-h-[440px] xl:min-h-full cursor-grab active:cursor-grabbing"
      >
        {/* Top Floating HUD: Reaction Selector Dropdown & Live Metrics */}
        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2.5 z-20">
          {/* Reaction Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsSelectorOpen(!isSelectorOpen)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700 hover:border-amber-500 shadow-xl text-xs transition-all pointer-events-auto"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <div className="text-left">
                <div className="font-bold text-slate-100 flex items-center gap-1.5">
                  <span>{currentReaction.name}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isSelectorOpen ? 'rotate-180' : ''}`} />
                </div>
                <div className="text-[10px] text-cyan-300 font-mono">
                  {currentReaction.equation}
                </div>
              </div>
            </button>

            {/* Dropdown Menu */}
            {isSelectorOpen && (
              <div className="absolute left-0 mt-2 w-80 sm:w-96 max-h-80 overflow-y-auto bg-slate-900/98 border border-slate-700 rounded-xl shadow-2xl p-1.5 space-y-1 z-30 pointer-events-auto backdrop-blur-lg">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Choisir une Expérience du Programme
                </div>
                {REAL_REACTIONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      if (onSelectReaction) onSelectReaction(r);
                      setIsSelectorOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg text-xs transition-all flex flex-col gap-0.5 ${
                      r.id === currentReaction.id
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">{r.name}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                        r.type === 'rapide' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {r.type}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-cyan-400/80 truncate">
                      {r.equation}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live Telemetry Pill */}
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-xl text-xs font-mono tabular-nums pointer-events-none">
            <span className="text-slate-400">
              t = <strong className="text-amber-300 font-semibold">{elapsedTime.toFixed(1)} s</strong>
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">
              x(t) = <strong className="text-cyan-300 font-semibold">{currentX} mmol</strong>
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">
              v = <strong className="text-emerald-300 font-semibold">{currentRate} mmol/(L·s)</strong>
            </span>
          </div>
        </div>

        {/* Bottom Orbit & View Hint */}
        <div className="absolute bottom-3 left-3 pointer-events-none text-[11px] text-slate-400 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 shadow-md">
          🖱️ Faites glisser pour pivoter autour du bécher · Molette pour zoomer
        </div>

        {/* Status Callout if Quenched */}
        {params.isQuenched && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-cyan-950/95 border border-cyan-400 text-cyan-200 text-xs font-semibold shadow-2xl shadow-cyan-500/30 flex items-center gap-2 animate-bounce z-10">
            <Snowflake className="w-4 h-4 text-cyan-400" />
            <span>TREMPE THERMIQUE ACTIVE (0°C) : Réaction figée instantanément !</span>
          </div>
        )}
      </div>

      {/* Control Deck (Right Panel) */}
      <div className="w-full xl:w-96 bg-slate-900/95 border-t xl:border-t-0 xl:border-l border-slate-800 p-4 sm:p-5 overflow-y-auto space-y-4">
        {/* Playback Actions Bar */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleRunning}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs transition-all shadow-md ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/25'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Mettre en Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>{progress === 0 ? 'Démarrer l\'Expérience' : 'Reprendre'}</span>
              </>
            )}
          </button>

          <button
            onClick={onQuench}
            className={`flex items-center gap-1.5 py-2.5 px-3 rounded-xl font-semibold text-xs border transition-all ${
              params.isQuenched
                ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800 hover:bg-cyan-950/60 border-slate-700 text-cyan-400 hover:border-cyan-500'
            }`}
            title="Plonger le système dans l'eau glacée pour figer instantanément l'avancement (Technique officielle de titrage)"
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>Trempe (0°C)</span>
          </button>

          <button
            onClick={onReset}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Réinitialiser l'expérience"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Live Visual Reaction Progress */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400 font-medium">Avancement de la Réaction :</span>
            <span className="font-mono font-bold text-amber-400">
              {Math.round(progress * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-100"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 italic pt-1">
            {currentReaction.observation}
          </div>
        </div>

        {/* Facteur 1: Température */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Température du Milieu (T)</span>
            </span>
            <span className="font-mono font-bold text-orange-400 text-sm tabular-nums">
              {params.temperature}°C
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="80"
            step="1"
            value={params.temperature}
            onChange={(e) => onParamsChange({ temperature: Number(e.target.value), isQuenched: false })}
            className="w-full"
          />

          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>0°C (Glace pilée)</span>
            <span>25°C (Ambiante)</span>
            <span>80°C (Bain-marie)</span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800/60 pt-1.5">
            <strong>Règle BIOF :</strong> Plus la température augmente, plus l'énergie cinétique microscopique augmente, ce qui accélère la réaction.
          </p>
        </div>

        {/* Facteur 2: Concentrations initiales */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-200">
            <Droplets className="w-4 h-4 text-cyan-400" />
            <span>Concentrations Initiales</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">
                [H₂O₂]₀ : <strong className="text-cyan-400 font-mono tabular-nums">{params.concentrationA.toFixed(2)} mol/L</strong>
              </span>
            </div>
            <input
              type="range"
              min="0.02"
              max="0.25"
              step="0.01"
              value={params.concentrationA}
              onChange={(e) => onParamsChange({ concentrationA: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">
                [I⁻]₀ : <strong className="text-purple-400 font-mono tabular-nums">{params.concentrationB.toFixed(2)} mol/L</strong>
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.02"
              value={params.concentrationB}
              onChange={(e) => onParamsChange({ concentrationB: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800/60 pt-1.5">
            <strong>Règle BIOF :</strong> Une concentration initiale plus grande augmente la probabilité de choc efficace par seconde.
          </p>
        </div>

        {/* Facteur 3: Présence de Catalyseur */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Catalyseur</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              onClick={() => onParamsChange({ catalyst: 'none' })}
              className={`p-2 rounded-lg border text-left transition-all ${
                params.catalyst === 'none'
                  ? 'bg-slate-800 border-amber-500/60 text-amber-300 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>Aucun</div>
              <div className="text-[10px] text-slate-500 font-normal">Sans catalyse</div>
            </button>

            <button
              onClick={() => onParamsChange({ catalyst: 'fe3' })}
              className={`p-2 rounded-lg border text-left transition-all ${
                params.catalyst === 'fe3'
                  ? 'bg-slate-800 border-amber-500/60 text-amber-300 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>Ions Fe³⁺</div>
              <div className="text-[10px] text-slate-500 font-normal">Homogène</div>
            </button>

            <button
              onClick={() => onParamsChange({ catalyst: 'mno2' })}
              className={`p-2 rounded-lg border text-left transition-all ${
                params.catalyst === 'mno2'
                  ? 'bg-slate-800 border-amber-500/60 text-amber-300 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>Poudre MnO₂</div>
              <div className="text-[10px] text-slate-500 font-normal">Hétérogène</div>
            </button>

            <button
              onClick={() => onParamsChange({ catalyst: 'catalase' })}
              className={`p-2 rounded-lg border text-left transition-all ${
                params.catalyst === 'catalase'
                  ? 'bg-slate-800 border-amber-500/60 text-amber-300 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div>Catalase</div>
              <div className="text-[10px] text-slate-500 font-normal">Enzymatique</div>
            </button>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800/60 pt-1.5">
            <strong>Note BAC :</strong> Un catalyseur accélère la réaction sans modifier l'état final ni l'avancement maximal <code className="text-amber-300">xf</code>.
          </p>
        </div>

        {/* Facteur 4: Agitation Magnétique */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-semibold">Agitateur Magnétique</span>
            <span className="font-mono text-cyan-400 font-bold text-xs tabular-nums">
              {params.stirringSpeed} RPM
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1000"
            step="50"
            value={params.stirringSpeed}
            onChange={(e) => onParamsChange({ stirringSpeed: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        {/* Method of monitoring card */}
        <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs space-y-1">
          <div className="flex items-center gap-1 text-slate-400 font-medium">
            <Info className="w-3.5 h-3.5 text-blue-400" />
            <span>Méthode de suivi recommandée :</span>
          </div>
          <p className="text-slate-300 font-medium text-[11px]">
            {currentReaction.methodSuivi}
          </p>
        </div>
      </div>
    </div>
  );
};
