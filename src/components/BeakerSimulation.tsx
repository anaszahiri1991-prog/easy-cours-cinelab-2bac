import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface BeakerSimulationProps {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string; // e.g. 'sky' | 'purple' | 'orange'
  accentColor: string; // hex
  temp: number; // °C
  concI: number; // mol/L
  concH2O2: number; // mol/L
  xf: number; // mmol
  progress: number; // 0 to 1
  isRunning: boolean;
  isCompleted: boolean;
  timeElapsed: number; // seconds
  tFin: number; // Durée de fin de réaction en secondes
}

export const BeakerSimulation: React.FC<BeakerSimulationProps> = ({
  title,
  subtitle,
  badge,
  badgeColor,
  accentColor,
  temp,
  concI,
  concH2O2,
  xf,
  progress,
  isRunning,
  isCompleted,
  timeElapsed,
  tFin,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const meniscusRef = useRef<THREE.Mesh | null>(null);
  const stirFleaRef = useRef<THREE.Mesh | null>(null);
  const thermoMercuryRef = useRef<THREE.Mesh | null>(null);
  const heatGlowRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;

    // Three.js Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 5.2);
    camera.lookAt(0, 0.95, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Studio Lights
    const amb = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(amb);

    const key = new THREE.DirectionalLight(0xfff7ed, 1.8);
    key.position.set(4, 6, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 1.0);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    // Bench disk
    const benchGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.1, 32);
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.y = -0.05;
    scene.add(bench);

    // Hotplate body
    const plateGeo = new THREE.CylinderGeometry(1.05, 1.1, 0.28, 32);
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4, metalness: 0.6 });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = 0.14;
    scene.add(plate);

    // Ceramic top
    const ceramicGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.05, 32);
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2 });
    const ceramic = new THREE.Mesh(ceramicGeo, ceramicMat);
    ceramic.position.y = 0.305;
    scene.add(ceramic);

    // Heating glow ring (for Exp at 40°C)
    const heatGeo = new THREE.RingGeometry(0.4, 0.85, 32);
    const heatMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: temp >= 35 ? 0.75 : 0,
      side: THREE.DoubleSide,
    });
    const heatRing = new THREE.Mesh(heatGeo, heatMat);
    heatRing.rotation.x = -Math.PI / 2;
    heatRing.position.y = 0.335;
    scene.add(heatRing);
    heatGlowRef.current = heatRing;

    // Beaker Group
    const beakerGroup = new THREE.Group();
    beakerGroup.position.set(0, 0.33, 0);

    // Liquid Cylinder (starts transparent clear aqueous solution)
    const liqGeo = new THREE.CylinderGeometry(0.68, 0.68, 1.35, 36);
    const liqMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xdbeafe),
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
    });
    const liquidMesh = new THREE.Mesh(liqGeo, liqMat);
    liquidMesh.position.y = 0.70;
    beakerGroup.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // Meniscus Top
    const menGeo = new THREE.CircleGeometry(0.68, 36);
    const menMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xdbeafe),
      transparent: true,
      opacity: 0.40,
      side: THREE.DoubleSide,
    });
    const meniscus = new THREE.Mesh(menGeo, menMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = 1.375;
    beakerGroup.add(meniscus);
    meniscusRef.current = meniscus;

    // Glass Beaker Cylinder
    const glassGeo = new THREE.CylinderGeometry(0.72, 0.72, 1.85, 36, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      transmission: 0.8,
      roughness: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.y = 0.95;
    beakerGroup.add(glassMesh);

    // Beaker Base
    const baseGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.04, 36);
    const baseMesh = new THREE.Mesh(baseGeo, glassMat);
    baseMesh.position.y = 0.02;
    beakerGroup.add(baseMesh);

    // Graduation Lines
    for (let i = 1; i <= 3; i++) {
      const gRing = new THREE.RingGeometry(0.718, 0.722, 32);
      const gMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
      const grad = new THREE.Mesh(gRing, gMat);
      grad.rotation.x = Math.PI / 2;
      grad.position.y = 0.35 + i * 0.32;
      beakerGroup.add(grad);
    }

    // Microscopic moving ions inside the beaker (shows kinetic agitation!)
    const particleCount = Math.round(concI * 600); // 60 for 0.10M, 120 for 0.20M
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pVel: { vx: number; vy: number; vz: number }[] = [];

    const thermalSpeed = 0.008 * Math.sqrt((temp + 273.15) / 293.15);

    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 1.1;
      pPos[i * 3 + 1] = 0.15 + Math.random() * 1.15;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 1.1;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      pVel.push({
        vx: thermalSpeed * Math.sin(phi) * Math.cos(theta),
        vy: thermalSpeed * Math.sin(phi) * Math.sin(theta),
        vz: thermalSpeed * Math.cos(phi),
      });
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.045,
      transparent: true,
      opacity: 0.7,
    });
    const particlePoints = new THREE.Points(pGeo, pMat);
    beakerGroup.add(particlePoints);
    particlesRef.current = particlePoints;
    (particlePoints as any).userData = { pVel, thermalSpeed };

    // Stir Bar (Teflon flea)
    const fleaGeo = new THREE.CapsuleGeometry(0.045, 0.32, 6, 12);
    const fleaMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
    const flea = new THREE.Mesh(fleaGeo, fleaMat);
    flea.rotation.z = Math.PI / 2;
    flea.position.y = 0.06;
    beakerGroup.add(flea);
    stirFleaRef.current = flea;

    // Thermometer
    const thermoTubeGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.0, 16);
    const thermoTubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 });
    const thermoTube = new THREE.Mesh(thermoTubeGeo, thermoTubeMat);
    thermoTube.position.set(0.42, 1.15, 0.3);
    thermoTube.rotation.z = -0.12;

    const bulbGeo = new THREE.SphereGeometry(0.06, 16, 16);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0.3, 0.22, 0.3);
    beakerGroup.add(bulb);

    const mercuryGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 12);
    const mercuryMesh = new THREE.Mesh(mercuryGeo, bulbMat);
    const tFrac = Math.min(1, Math.max(0, temp / 60));
    const scaleH = 0.2 + tFrac * 1.2;
    mercuryMesh.scale.set(1, scaleH, 1);
    mercuryMesh.position.set(0.36, 0.25 + scaleH / 2, 0.3);
    mercuryMesh.rotation.z = -0.12;
    beakerGroup.add(mercuryMesh);
    thermoMercuryRef.current = mercuryMesh;

    beakerGroup.add(thermoTube);
    scene.add(beakerGroup);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Rotate stir bar if running
      if (stirFleaRef.current && isRunning) {
        stirFleaRef.current.rotation.y += 0.25;
      }

      // Agitate microscopic particles (faster if higher temp)
      if (particlesRef.current && isRunning) {
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
        const velList = (particlesRef.current as any).userData.pVel;
        const count = velList.length;
        const speedMul = (temp + 20) / 40;

        for (let i = 0; i < count; i++) {
          positions[i * 3] += velList[i].vx * speedMul;
          positions[i * 3 + 1] += velList[i].vy * speedMul;
          positions[i * 3 + 2] += velList[i].vz * speedMul;

          // Bounce inside bounds
          if (Math.abs(positions[i * 3]) > 0.55) velList[i].vx *= -1;
          if (positions[i * 3 + 1] < 0.1 || positions[i * 3 + 1] > 1.3) velList[i].vy *= -1;
          if (Math.abs(positions[i * 3 + 2]) > 0.55) velList[i].vz *= -1;
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);
    setTimeout(handleResize, 50);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Liquid & Meniscus Color based on reaction progress
  // At progress = 0: Incolore limpide (comme de l'eau pure)
  // At progress = 1: Brun diiode caractéristique (identique pour tous les béchers ayant le même xf !)
  useEffect(() => {
    if (!liquidMeshRef.current || !meniscusRef.current) return;
    const liqMat = liquidMeshRef.current.material as THREE.MeshStandardMaterial;
    const menMat = meniscusRef.current.material as THREE.MeshStandardMaterial;

    const startColor = new THREE.Color(0xdbeafe); // Incolore légèrement bleuté (eau)
    const midColor = new THREE.Color(0xf59e0b); // Jaune-ambre
    const endColor = new THREE.Color(0x78350f); // Brun diiode I2 officiel et identique

    const targetColor = new THREE.Color();
    if (progress < 0.25) {
      targetColor.lerpColors(startColor, midColor, progress / 0.25);
    } else {
      targetColor.lerpColors(midColor, endColor, (progress - 0.25) / 0.75);
    }

    liqMat.color.copy(targetColor);
    menMat.color.copy(targetColor);

    // Opacity goes from 0.35 (eau transparente) to 0.88 (solution brune foncée)
    const currentOpacity = 0.35 + progress * 0.53;
    liqMat.opacity = currentOpacity;
    menMat.opacity = Math.min(1, currentOpacity + 0.05);
  }, [progress]);

  // Current reaction progress in mmol
  const currentX = (xf * progress).toFixed(2);

  return (
    <div className="flex flex-col bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl transition-all hover:border-slate-700">
      {/* En-tête de la carte */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                badgeColor === 'purple'
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                  : badgeColor === 'orange'
                  ? 'bg-orange-500/20 text-orange-300 border-orange-500/40'
                  : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
              }`}
            >
              {badge}
            </span>
            <h4 className="text-xs sm:text-sm font-bold text-white">{title}</h4>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        {/* État final xf */}
        <div className="text-right font-mono">
          <div className="text-[10px] text-slate-400 uppercase">État Final xf</div>
          <div
            className="text-xs sm:text-sm font-bold"
            style={{ color: accentColor }}
          >
            {xf.toFixed(2)} mmol
          </div>
        </div>
      </div>

      {/* Rendu 3D du bécher */}
      <div className="relative w-full h-56 bg-slate-950">
        <div ref={mountRef} className="w-full h-full" />

        {/* Badge flottant d'avancement instantané */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none text-[11px] font-mono bg-slate-900/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700/60 shadow">
          <span className="text-slate-400">
            Avancement x : <strong className="text-white font-bold">{currentX} mmol</strong>
          </span>
          {progress >= 0.98 ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              ✓ Terminé ({tFin}s)
            </span>
          ) : (
            <span className="text-amber-400 font-bold">
              {Math.round(progress * 100)}%
            </span>
          )}
        </div>

        {/* Indicateur HUD de la couleur et des collisions */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none flex items-center justify-between text-[10px] bg-slate-950/85 backdrop-blur-sm px-2.5 py-1 rounded border border-slate-800">
          <span className="text-slate-400">
            Durée totale : <strong className="text-amber-300 font-mono font-bold">t_fin = {tFin} s</strong>
          </span>
          <span className="text-slate-400">
            Chocs : <strong className="text-cyan-300">
              {temp >= 35 ? 'Très vifs (40°C)' : concI >= 0.18 ? 'Fréquents (×2)' : 'Modérés (20°C)'}
            </strong>
          </span>
        </div>
      </div>

      {/* Barre de progression vers l'état final */}
      <div className="p-3.5 bg-slate-900/60 border-t border-slate-800 space-y-2.5 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-400">Progression vers l'état final (xf = 2,50 mmol)</span>
            <span className="font-mono text-slate-300 font-semibold">{timeElapsed.toFixed(1)}s / {tFin}s</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-75"
              style={{
                width: `${progress * 100}%`,
                backgroundColor: accentColor,
              }}
            />
          </div>
        </div>

        {/* Métriques comparatives */}
        <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[10px] pt-1">
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            <div className="text-slate-500 uppercase">Temp.</div>
            <div className="text-orange-400 font-bold text-xs">{temp}°C</div>
          </div>
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            <div className="text-slate-500 uppercase">[I⁻]₀</div>
            <div className="text-purple-400 font-bold text-xs">{concI.toFixed(2)} M</div>
          </div>
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            <div className="text-slate-500 uppercase">[H₂O₂]₀</div>
            <div className="text-cyan-400 font-bold text-xs">{concH2O2.toFixed(2)} M</div>
          </div>
          <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            <div className="text-amber-400 uppercase font-bold">Durée Δt</div>
            <div className="text-amber-300 font-bold text-xs">{tFin} s</div>
          </div>
        </div>
      </div>
    </div>
  );
};
