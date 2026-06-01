import { useState, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ZoomIn, Info, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

type MoleculeType = 'h2o' | 'dna' | 'methane';

interface MoleculeData {
  name: string;
  formula: string;
  description: string;
  facts: string[];
}

const moleculeData: Record<MoleculeType, MoleculeData> = {
  h2o: {
    name: 'Water',
    formula: 'H₂O',
    description: 'Water is essential for all known forms of life and covers about 71% of Earth\'s surface.',
    facts: [
      'Universal solvent for biological processes',
      'Exists in three states: solid, liquid, gas',
      'High surface tension due to hydrogen bonding',
      'Density decreases when frozen (ice floats)'
    ],
  },
  dna: {
    name: 'DNA',
    formula: 'Adenine-Thymine-Guanine-Cytosine',
    description: 'DNA carries the genetic instructions for development, functioning, and reproduction.',
    facts: [
      'Double helix structure discovered in 1953',
      'Contains 3 billion base pairs in humans',
      '99.9% identical between all humans',
      'If stretched, would be about 2 meters long'
    ],
  },
  methane: {
    name: 'Methane',
    formula: 'CH₄',
    description: 'Methane is the simplest hydrocarbon and the main component of natural gas.',
    facts: [
      'Primary component of natural gas',
      'Potent greenhouse gas',
      'Produced by anaerobic decomposition',
      'Used as fuel and in chemical synthesis'
    ],
  },
};

function MoleculeModel({ molecule }: { molecule: MoleculeType }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  if (molecule === 'dna') {
    return <DNAModel groupRef={groupRef} />;
  }

  if (molecule === 'h2o') {
    return (
      <group ref={groupRef}>
        <mesh position={[0, 0, 0]} castShadow>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial color="#e74c3c" roughness={0.3} metalness={0.2} />
        </mesh>
        <Html center position={[0, 0, 0]}>
          <span className="text-xs font-bold text-white bg-black/50 px-1 rounded">O</span>
        </Html>
        <mesh position={[0.8, 0.5, 0]} castShadow>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshStandardMaterial color="#ecf0f1" roughness={0.3} metalness={0.2} />
        </mesh>
        <Html center position={[0.8, 0.5, 0]}>
          <span className="text-xs font-bold text-white bg-black/50 px-1 rounded">H</span>
        </Html>
        <mesh position={[-0.8, 0.5, 0]} castShadow>
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshStandardMaterial color="#ecf0f1" roughness={0.3} metalness={0.2} />
        </mesh>
        <Html center position={[-0.8, 0.5, 0]}>
          <span className="text-xs font-bold text-white bg-black/50 px-1 rounded">H</span>
        </Html>
        <mesh position={[0.35, 0.2, 0]} rotation={[0, 0, Math.PI / 6]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
          <meshStandardMaterial color="#95a5a6" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[-0.35, 0.2, 0]} rotation={[0, 0, -Math.PI / 6]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.6, 16]} />
          <meshStandardMaterial color="#95a5a6" roughness={0.4} metalness={0.3} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]} castShadow>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshStandardMaterial color="#2c3e50" roughness={0.3} metalness={0.2} />
      </mesh>
      <Html center position={[0, 0, 0]}>
        <span className="text-xs font-bold text-white bg-black/50 px-1 rounded">C</span>
      </Html>
      {[
        [0, 0.8, 0],
        [0, -0.8, 0],
        [0.8, 0, 0],
        [-0.8, 0, 0],
      ].map((pos, i) => (
        <group key={i}>
          <mesh position={pos as [number, number, number]} castShadow>
            <sphereGeometry args={[0.25, 32, 32]} />
            <meshStandardMaterial color="#ecf0f1" roughness={0.3} metalness={0.2} />
          </mesh>
          <Html center position={pos as [number, number, number]}>
            <span className="text-xs font-bold text-white bg-black/50 px-1 rounded">H</span>
          </Html>
        </group>
      ))}
    </group>
  );
}

function DNAModel({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const helixPoints = 50;
  const radius = 1;
  const strand1: [number, number, number][] = [];
  const strand2: [number, number, number][] = [];

  for (let i = 0; i < helixPoints; i++) {
    const t = (i / helixPoints) * Math.PI * 4;
    const y = (i / helixPoints) * 6 - 3;
    strand1.push([Math.cos(t) * radius, y, Math.sin(t) * radius]);
    strand2.push([Math.cos(t + Math.PI) * radius, y, Math.sin(t + Math.PI) * radius]);
  }

  return (
    <group ref={groupRef}>
      {strand1.map((pos, i) => (
        <mesh key={`s1-${i}`} position={pos}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#e74c3c' : '#3498db'} roughness={0.3} metalness={0.2} />
        </mesh>
      ))}
      {strand2.map((pos, i) => (
        <mesh key={`s2-${i}`} position={pos}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#e74c3c' : '#3498db'} roughness={0.3} metalness={0.2} />
        </mesh>
      ))}
      {strand1.map((pos, i) => {
        if (i % 4 === 0) {
          const start = new THREE.Vector3(...pos);
          const end = new THREE.Vector3(...strand2[i]);
          const midpoint = start.add(end).multiplyScalar(0.5);
          return (
            <mesh key={`bond-${i}`} position={midpoint.toArray()}>
              <cylinderGeometry args={[0.05, 0.05, 1.8, 16]} />
              <meshStandardMaterial color="#95a5a6" roughness={0.4} metalness={0.3} />
            </mesh>
          );
        }
        return null;
      })}
    </group>
  );
}

function Scene({ molecule }: { molecule: MoleculeType }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, -10, -5]} intensity={0.3} />
      <MoleculeModel molecule={molecule} />
      <OrbitControls enablePan enableZoom enableRotate minDistance={3} maxDistance={15} />
    </>
  );
}

const moleculeCards = [
  { id: 'h2o' as MoleculeType, name: 'Water', formula: 'H₂O' },
  { id: 'dna' as MoleculeType, name: 'DNA', formula: 'A-T-G-C' },
  { id: 'methane' as MoleculeType, name: 'Methane', formula: 'CH₄' },
];

export default function ChemistryPage() {
  const [selectedMolecule, setSelectedMolecule] = useState<MoleculeType>('h2o');
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">
          Chemistry Lab
        </h1>
        <p className="text-gray-400 mb-8">Explore molecular structures in immersive 3D</p>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
              <div className="h-[500px] relative">
                <Canvas shadows>
                  <Scene molecule={selectedMolecule} />
                </Canvas>

                <div className="absolute bottom-4 left-4 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-3 rounded-xl glass-card"
                    onClick={() => setShowInfo(!showInfo)}
                  >
                    <Info className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="absolute top-4 left-4 text-xs text-gray-500 glass-card px-3 py-2 rounded-lg">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-3 h-3" />
                    Auto-rotating (360°)
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <ZoomIn className="w-3 h-3" />
                    Scroll to zoom
                  </div>
                </div>

                <AnimatePresence>
                  {showInfo && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="absolute top-4 right-4 bottom-4 w-72 glass-card p-4 overflow-y-auto"
                    >
                      <h3 className="text-lg font-bold text-white mb-1">{moleculeData[selectedMolecule].name}</h3>
                      <p className="text-cyan-400 font-mono text-sm mb-3">{moleculeData[selectedMolecule].formula}</p>
                      <p className="text-sm text-gray-400 mb-4">{moleculeData[selectedMolecule].description}</p>
                      <h4 className="text-sm font-semibold text-cyan-400 mb-2">Key Facts:</h4>
                      <ul className="text-xs text-gray-300 space-y-2">
                        {moleculeData[selectedMolecule].facts.map((fact, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-cyan-400 mt-0.5">•</span>
                            {fact}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Select Molecule</h3>
            <div className="space-y-3">
              {moleculeCards.map((mol) => (
                <motion.button
                  key={mol.id}
                  onClick={() => setSelectedMolecule(mol.id)}
                  className={`w-full p-4 rounded-xl text-left transition-all ${
                    selectedMolecule === mol.id
                      ? 'glass-card border-cyan-500/50 bg-cyan-500/10'
                      : 'glass-card hover:border-gray-600'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h4 className="font-semibold text-white">{mol.name}</h4>
                  <p className="text-xs text-gray-400 font-mono">{mol.formula}</p>
                </motion.button>
              ))}
            </div>

            <div className="glass-card p-4 mt-6">
              <h4 className="font-semibold text-white mb-3">Atom Colors</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#ecf0f1]" />
                  <span className="text-gray-400">Hydrogen (H)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#e74c3c]" />
                  <span className="text-gray-400">Oxygen (O)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#2c3e50]" />
                  <span className="text-gray-400">Carbon (C)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-[#95a5a6]" />
                  <span className="text-gray-400">Bonds</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
