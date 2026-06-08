import { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, Line, PerspectiveCamera } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, ArrowLeft, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

const pendoTrack = (name: string, props?: Record<string, any>) => {
  if ((window as any).pendo) {
    (window as any).pendo.track(name, props);
  }
};

interface ProjectileState {
  x: number;
  y: number;
  t: number;
}

function Projectile({
  initialVelocity,
  angle,
  gravity,
  isRunning,
  onReset,
}: {
  initialVelocity: number;
  angle: number;
  gravity: number;
  isRunning: boolean;
  onReset: () => void;
}) {
  const [state, setState] = useState<ProjectileState>({ x: 0, y: 0, t: 0 });
  const [trajectory, setTrajectory] = useState<[number, number, number][]>([]);
  const meshRef = useRef<THREE.Mesh>(null);
  const completionTracked = useRef(false);

  const angleRad = (angle * Math.PI) / 180;
  const vx = initialVelocity * Math.cos(angleRad);
  const vy = initialVelocity * Math.sin(angleRad);

  useFrame((_, delta) => {
    if (!isRunning) return;

    setState((prev) => {
      const newT = prev.t + delta * 0.5;
      const newX = vx * newT;
      const newY = vy * newT - 0.5 * gravity * newT * newT;

      if (newY < 0) {
        if (!completionTracked.current) {
          completionTracked.current = true;
          const angleRadVal = (angle * Math.PI) / 180;
          pendoTrack("simulation_completed", {
            initialVelocity,
            launchAngle: angle,
            gravity,
            maxHeight: Number(((initialVelocity * initialVelocity * Math.sin(angleRadVal) ** 2) / (2 * gravity)).toFixed(2)),
            range: Number(newX.toFixed(2)),
            flightTime: Number(prev.t.toFixed(2)),
          });
        }
        onReset();
        return { x: newX, y: 0, t: prev.t };
      }

      const newPoint: [number, number, number] = [newX / 5, newY / 5, 0];
      setTrajectory((prev) => {
        if (prev.length > 200) return prev;
        return [...prev, newPoint];
      });

      return { x: newX, y: newY, t: newT };
    });
  });

  useEffect(() => {
    if (!isRunning && state.t === 0) {
      setTrajectory([]);
      completionTracked.current = false;
    }
  }, [isRunning, state.t]);

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#1e3a5f" side={THREE.DoubleSide} />
      </mesh>

      <Grid
        position={[0, 0.01, 0]}
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#2d4a6f"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#1e3a5f"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
        infiniteGrid
      />

      {trajectory.length > 1 && (
        <Line points={trajectory} color="#3498db" lineWidth={2} />
      )}

      <mesh ref={meshRef} position={[state.x / 5, Math.max(state.y / 5, 0), 0]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#f39c12" emissive="#f39c12" emissiveIntensity={0.3} />
        <pointLight color="#f39c12" intensity={1} distance={3} />
      </mesh>

      <group position={[0, 0, 0]} rotation={[0, 0, -angleRad]}>
        <mesh>
          <cylinderGeometry args={[0.15, 0.15, 1.5, 16]} />
          <meshStandardMaterial color="#2c3e50" />
        </mesh>
        <mesh position={[0.75, 0, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#c0392b" />
        </mesh>
      </group>

      {[10, 15, 20].map((pos, i) => (
        <mesh key={i} position={[pos, 0.5, 0]}>
          <boxGeometry args={[0.1, 1, 2]} />
          <meshStandardMaterial color={i === 0 ? '#27ae60' : i === 1 ? '#e74c3c' : '#9b59b6'} transparent opacity={0.5} />
        </mesh>
      ))}
    </>
  );
}

function Scene({
  initialVelocity,
  angle,
  gravity,
  isRunning,
  onReset,
}: {
  initialVelocity: number;
  angle: number;
  gravity: number;
  isRunning: boolean;
  onReset: () => void;
}) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[8, 5, 15]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />
      <Projectile initialVelocity={initialVelocity} angle={angle} gravity={gravity} isRunning={isRunning} onReset={onReset} />
    </>
  );
}

const presets = [
  { name: 'Slow & Low', velocity: 5, angle: 15, gravity: 9.8 },
  { name: 'Medium Arc', velocity: 10, angle: 45, gravity: 9.8 },
  { name: 'High Launch', velocity: 15, angle: 60, gravity: 9.8 },
  { name: 'Moon Gravity', velocity: 8, angle: 30, gravity: 1.6 },
];

export default function PhysicsPage() {
  const [velocity, setVelocity] = useState(10);
  const [angle, setAngle] = useState(45);
  const [gravity, setGravity] = useState(9.8);
  const [isRunning, setIsRunning] = useState(false);
  const [maxHeight, setMaxHeight] = useState(0);
  const [range, setRange] = useState(0);

  const calculateMetrics = useCallback(() => {
    const angleRad = (angle * Math.PI) / 180;
    const v0 = velocity;
    const g = gravity;
    const hMax = (v0 * v0 * Math.sin(angleRad) ** 2) / (2 * g);
    const rangeVal = (v0 * v0 * Math.sin(2 * angleRad)) / g;
    setMaxHeight(hMax);
    setRange(rangeVal);
  }, [velocity, angle, gravity]);

  useEffect(() => {
    calculateMetrics();
  }, [calculateMetrics]);

  const handleReset = () => {
    setIsRunning(false);
    calculateMetrics();
  };

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent mb-2">
          Physics Lab
        </h1>
        <p className="text-gray-400 mb-8">Simulate projectile motion with adjustable parameters</p>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
              <div className="h-[500px] relative">
                <Canvas shadows>
                  <Scene initialVelocity={velocity} angle={angle} gravity={gravity} isRunning={isRunning} onReset={handleReset} />
                </Canvas>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      if (!isRunning) {
                        pendoTrack("simulation_launched", {
                          initialVelocity: velocity,
                          launchAngle: angle,
                          gravity,
                          maxHeight: Number(maxHeight.toFixed(2)),
                          expectedRange: Number(range.toFixed(2)),
                        });
                      }
                      setIsRunning(!isRunning);
                    }}
                    className={`px-6 py-3 rounded-xl flex items-center gap-2 font-semibold ${
                      isRunning
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-5 h-5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5" />
                        Launch
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleReset}
                    className="p-3 rounded-xl glass-card"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="absolute top-4 left-4 glass-card px-4 py-3 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Max Height</div>
                  <div className="text-lg font-bold text-amber-400">{maxHeight.toFixed(2)} m</div>
                </div>
                <div className="absolute top-4 right-4 glass-card px-4 py-3 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1">Range</div>
                  <div className="text-lg font-bold text-orange-400">{range.toFixed(2)} m</div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Simulation Controls</h3>

            <div className="glass-card p-5 space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Initial Velocity
                  </label>
                  <span className="text-sm font-semibold text-amber-400">{velocity} m/s</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={velocity}
                  onChange={(e) => setVelocity(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed accent-amber-400"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Launch Angle</label>
                  <span className="text-sm font-semibold text-orange-400">{angle}°</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="85"
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed accent-orange-400"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-400">Gravity</label>
                  <span className="text-sm font-semibold text-blue-400">{gravity} m/s²</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="0.1"
                  value={gravity}
                  onChange={(e) => setGravity(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed accent-blue-400"
                />
              </div>
            </div>

            <div className="glass-card p-5">
              <h4 className="font-semibold text-white mb-3">Quick Presets</h4>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((preset) => (
                  <motion.button
                    key={preset.name}
                    onClick={() => {
                      pendoTrack("simulation_preset_applied", {
                        presetName: preset.name,
                        velocity: preset.velocity,
                        angle: preset.angle,
                        gravity: preset.gravity,
                      });
                      setVelocity(preset.velocity);
                      setAngle(preset.angle);
                      setGravity(preset.gravity);
                    }}
                    disabled={isRunning}
                    className="p-2 rounded-lg text-xs text-left glass-card hover:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="font-semibold text-gray-300">{preset.name}</div>
                    <div className="text-gray-500">v={preset.velocity}, θ={preset.angle}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="glass-card p-5">
              <h4 className="font-semibold text-white mb-3">Physics Equations</h4>
              <div className="space-y-2 text-xs text-gray-400">
                <div className="font-mono bg-black/20 p-2 rounded">x(t) = v₀·cos(θ)·t</div>
                <div className="font-mono bg-black/20 p-2 rounded">y(t) = v₀·sin(θ)·t - ½gt²</div>
                <div className="font-mono bg-black/20 p-2 rounded">H_max = v₀²·sin²(θ) / 2g</div>
                <div className="font-mono bg-black/20 p-2 rounded">R = v₀²·sin(2θ) / g</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
