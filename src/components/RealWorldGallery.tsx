import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { REAL_REACTIONS } from '../constants/reactionsData';
import { ReactionModel } from '../types/chemistry';
import { Play, RotateCcw, Clock, Zap, Sparkles, AlertCircle, Eye } from 'lucide-react';

export const RealWorldGallery: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'rapide' | 'lente'>('all');
  const [selectedReaction, setSelectedReaction] = useState<ReactionModel>(REAL_REACTIONS[0]);
  const [simProgress, setSimProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);

  // 3D Canvas Ref
  const canvasRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Dynamic 3D Meshes
  const testTubeGroupRef = useRef<THREE.Group | null>(null);
  const liquidMeshRef = useRef<THREE.Mesh | null>(null);
  const precipitateParticlesRef = useRef<THREE.Points | null>(null);
  const flashMeshRef = useRef<THREE.Mesh | null>(null);
  const crossSpriteRef = useRef<THREE.Mesh | null>(null);

  const filteredReactions = REAL_REACTIONS.filter((r) =>
    filter === 'all' ? true : r.type === filter
  );

  // Initialize Three.js scene for selected reaction
  useEffect(() => {
    if (!canvasRef.current) return;
    const container = canvasRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x0a0f1d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    cameraRef.current = camera;
    camera.position.set(0, 1.0, 4.5);
    camera.lookAt(0, 0.7, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Studio Lighting
    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(amb);
    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(4, 6, 4);
    scene.add(dir);
    const blueRim = new THREE.DirectionalLight(0x38bdf8, 1.0);
    blueRim.position.set(-4, 3, -3);
    scene.add(blueRim);

    // Bench Surface
    const benchGeo = new THREE.CylinderGeometry(2.5, 2.5, 0.15, 36);
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.y = -0.075;
    scene.add(bench);

    // Main Tube / Container Group
    const group = new THREE.Group();
    testTubeGroupRef.current = group;

    // Tube Stand rack
    const rackGeo = new THREE.BoxGeometry(1.6, 0.2, 0.8);
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    const rack = new THREE.Mesh(rackGeo, rackMat);
    rack.position.y = 0.1;
    group.add(rack);

    // Liquid in Tube (Solid standard material with high visibility)
    const liqGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.2, 32);
    const liqMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(selectedReaction.colorStart),
      transparent: true,
      opacity: 0.85,
      roughness: 0.15,
      metalness: 0.05,
    });
    const liquidMesh = new THREE.Mesh(liqGeo, liqMat);
    liquidMesh.position.y = 0.7;
    group.add(liquidMesh);
    liquidMeshRef.current = liquidMesh;

    // Glass Test Tube / Beaker (rendered with depthWrite false so liquid is never occluded)
    const tubeGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.8, 36, 1, true);
    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      transmission: 0.8,
      roughness: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.position.y = 1.0;
    group.add(tube);

    // Cross beneath for Thiosulfate experiment
    const crossGeo = new THREE.PlaneGeometry(0.6, 0.6);
    // Draw cross on canvas texture
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(54, 14, 20, 100);
      ctx.fillRect(14, 54, 100, 20);
    }
    const crossTexture = new THREE.CanvasTexture(canvas);
    const crossMat = new THREE.MeshBasicMaterial({ map: crossTexture, side: THREE.DoubleSide });
    const crossMesh = new THREE.Mesh(crossGeo, crossMat);
    crossMesh.rotation.x = -Math.PI / 2;
    crossMesh.position.set(0, 0.01, 0);
    group.add(crossMesh);
    crossSpriteRef.current = crossMesh;

    // Precipitate Cloud Particles (for AgCl, PbI2, etc)
    const particleCount = 250;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 0.7;
      positions[i + 1] = 0.2 + Math.random() * 0.9;
      positions[i + 2] = (Math.random() - 0.5) * 0.7;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.05,
      transparent: true,
      opacity: 0,
    });
    const precipitatePoints = new THREE.Points(pGeo, pMat);
    group.add(precipitatePoints);
    precipitateParticlesRef.current = precipitatePoints;

    // Bright Flash Mesh for Magnesium Combustion
    const flashGeo = new THREE.SphereGeometry(0.8, 16, 16);
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
    });
    const flashMesh = new THREE.Mesh(flashGeo, flashMat);
    flashMesh.position.y = 1.0;
    group.add(flashMesh);
    flashMeshRef.current = flashMesh;

    scene.add(group);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (group) {
        group.rotation.y += 0.002;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!canvasRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = canvasRef.current.clientWidth;
      const h = canvasRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, [selectedReaction.id]);

  // Handle Simulation Animation
  useEffect(() => {
    let timer: number;
    if (isSimulating) {
      const isFast = selectedReaction.type === 'rapide';
      const stepInterval = isFast ? 16 : 50; // fast snaps in ~200ms, slow takes ~6s
      const increment = isFast ? 0.15 : 0.01;

      timer = window.setInterval(() => {
        setSimProgress((prev) => {
          if (prev >= 1) {
            setIsSimulating(false);
            return 1;
          }
          return Math.min(1, prev + increment);
        });
      }, stepInterval);
    }
    return () => clearInterval(timer);
  }, [isSimulating, selectedReaction]);

  // Update visual appearance with simProgress
  useEffect(() => {
    if (liquidMeshRef.current) {
      const mat = liquidMeshRef.current.material as THREE.MeshPhysicalMaterial;
      const startCol = new THREE.Color(selectedReaction.colorStart);
      const endCol = new THREE.Color(selectedReaction.colorEnd);
      mat.color.lerpColors(startCol, endCol, simProgress);

      if (selectedReaction.id === 'thiosulfate_acid') {
        mat.opacity = 0.5 + simProgress * 0.48; // Opacifies completely
      } else if (selectedReaction.type === 'rapide') {
        mat.opacity = 0.85;
      }
    }

    if (precipitateParticlesRef.current) {
      const pMat = precipitateParticlesRef.current.material as THREE.PointsMaterial;
      if (selectedReaction.particleEffect === 'precipitate') {
        pMat.opacity = simProgress * 0.9;
        pMat.color.set(selectedReaction.colorEnd);
      } else {
        pMat.opacity = 0;
      }
    }

    if (flashMeshRef.current) {
      const fMat = flashMeshRef.current.material as THREE.MeshBasicMaterial;
      if (selectedReaction.particleEffect === 'flash') {
        if (simProgress > 0.05 && simProgress < 0.6) {
          fMat.opacity = Math.sin((simProgress - 0.05) * Math.PI * 1.8) * 0.95;
        } else {
          fMat.opacity = 0;
        }
      }
    }
  }, [simProgress, selectedReaction]);

  const handleStartSim = () => {
    setSimProgress(0);
    setIsSimulating(true);
  };

  const handleResetSim = () => {
    setIsSimulating(false);
    setSimProgress(0);
  };

  return (
    <div className="w-full h-full flex flex-col xl:flex-row bg-slate-950 overflow-hidden">
      {/* Left/Main Column: 3D Stage & Interactive Experiment */}
      <div className="flex-1 flex flex-col h-full border-r border-slate-800/80">
        {/* Top Filter Bar */}
        <div className="p-3 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-300">Classifier par :</span>
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  filter === 'all'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Toutes ({REAL_REACTIONS.length})
              </button>
              <button
                onClick={() => setFilter('rapide')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                  filter === 'rapide'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3 h-3 text-rose-400" />
                <span>Transformations Rapides</span>
              </button>
              <button
                onClick={() => setFilter('lente')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                  filter === 'lente'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Clock className="w-3 h-3 text-amber-400" />
                <span>Transformations Lentes</span>
              </button>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <span>2ème BAC BIOF Maroc</span>
            <span aria-hidden="true">·</span>
            <span>Chapitre 1 Chimie</span>
          </div>
        </div>

        {/* 3D Visualizer Viewport */}
        <div className="relative flex-1 min-h-[300px] xl:min-h-[440px]">
          <div ref={canvasRef} className="w-full h-full" />

          {/* Floating Reaction HUD */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
            <div className="bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-700/80 shadow-xl max-w-lg">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    selectedReaction.type === 'rapide'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {selectedReaction.type === 'rapide' ? 'Transformation Rapide' : 'Transformation Lente'}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Durée : {selectedReaction.durationRange}
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{selectedReaction.name}</h3>
              <p className="font-mono text-cyan-300 text-xs mt-1 bg-slate-950/80 p-1.5 rounded border border-slate-800">
                {selectedReaction.equation}
              </p>
            </div>

            {/* Quick Trigger Button */}
            <div className="pointer-events-auto flex items-center gap-2 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-800">
              <button
                onClick={handleStartSim}
                disabled={isSimulating}
                className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-amber-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-lg shadow-md transition-all disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Déclencher l'Expérience</span>
              </button>
              <button
                onClick={handleResetSim}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                title="Remettre à zéro"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Progress / Status Bar at bottom of viewport */}
          <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 space-y-2 pointer-events-none">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Avancement Visuel</span>
              <span className="font-mono font-bold text-amber-400">
                {Math.round(simProgress * 100)}%
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-100 ${
                  selectedReaction.type === 'rapide' ? 'bg-rose-500' : 'bg-amber-400'
                }`}
                style={{ width: `${simProgress * 100}%` }}
              />
            </div>
            <p className="text-slate-400 text-xs italic">
              <strong>Observation :</strong> {selectedReaction.observation}
            </p>
          </div>
        </div>

        {/* Bac Focus Pedagogy Box */}
        <div className="p-4 bg-slate-900/90 border-t border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
            <AlertCircle className="w-4 h-4" />
            <span>Focalisation Examen National (2ème BAC BIOF)</span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed">
            {selectedReaction.bacContext}
          </p>
          <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
            <span className="font-semibold text-slate-300">Méthode de suivi en laboratoire :</span>
            <span className="text-cyan-300 font-mono">{selectedReaction.methodSuivi}</span>
          </div>
        </div>
      </div>

      {/* Right Column: Reaction Cards Showcase */}
      <div className="w-full xl:w-[420px] h-full overflow-y-auto p-4 bg-slate-950/80 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-200">
            Catalogue des Réactions du Programme
          </h4>
          <span className="text-xs text-slate-500">Cliquez pour tester en 3D</span>
        </div>

        <div className="space-y-2.5">
          {filteredReactions.map((reaction) => {
            const isSelected = reaction.id === selectedReaction.id;
            return (
              <div
                key={reaction.id}
                onClick={() => {
                  setSelectedReaction(reaction);
                  setSimProgress(0);
                  setIsSimulating(false);
                }}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-900/90 border-amber-500/70 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      reaction.type === 'rapide'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {reaction.type === 'rapide' ? '⚡ Rapide (<0,1 s)' : '⏳ Lente (min/h)'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {reaction.durationRange}
                  </span>
                </div>

                <h5 className="text-xs font-bold text-slate-100 mb-1">{reaction.name}</h5>
                <div className="text-[11px] font-mono text-cyan-400/90 truncate mb-1">
                  {reaction.equation}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                  {reaction.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
