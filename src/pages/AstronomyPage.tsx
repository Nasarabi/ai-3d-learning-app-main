import { useState, useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html, Stars } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, ArrowLeft, Info, Orbit, Asterisk, Sparkles, Mountain, Telescope, Star, Move3D } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

type ViewState = 'solar-system' | 'galaxy' | 'asteroid';

interface PlanetData {
  name: string;
  radius: number;
  distance: number;
  orbitalPeriod: number;
  color: string;
  emissive?: string;
  rotationSpeed: number;
  info: {
    diameter: string;
    distanceFromSun: string;
    orbitalPeriod: string;
    moons: number;
    temperature: string;
    facts: string[];
  };
}

const planets: PlanetData[] = [
  {
    name: 'Mercury',
    radius: 0.15,
    distance: 3,
    orbitalPeriod: 88,
    color: '#8c7853',
    rotationSpeed: 0.004,
    info: {
      diameter: '4,879 km',
      distanceFromSun: '57.9 million km',
      orbitalPeriod: '88 Earth days',
      moons: 0,
      temperature: '-180°C to 430°C',
      facts: ['Smallest planet in our solar system', 'No atmosphere', 'Extreme temperature variations'],
    },
  },
  {
    name: 'Venus',
    radius: 0.35,
    distance: 4.5,
    orbitalPeriod: 225,
    color: '#e6c87a',
    rotationSpeed: 0.002,
    info: {
      diameter: '12,104 km',
      distanceFromSun: '108.2 million km',
      orbitalPeriod: '225 Earth days',
      moons: 0,
      temperature: '465°C average',
      facts: ['Hottest planet', 'Thick toxic atmosphere', 'Rotates backwards'],
    },
  },
  {
    name: 'Earth',
    radius: 0.38,
    distance: 6,
    orbitalPeriod: 365,
    color: '#6b93d6',
    rotationSpeed: 0.01,
    info: {
      diameter: '12,742 km',
      distanceFromSun: '149.6 million km',
      orbitalPeriod: '365.25 days',
      moons: 1,
      temperature: '15°C average',
      facts: ['Only known planet with life', '71% covered by water', 'Has a magnetic field'],
    },
  },
  {
    name: 'Mars',
    radius: 0.2,
    distance: 8,
    orbitalPeriod: 687,
    color: '#c1440e',
    rotationSpeed: 0.009,
    info: {
      diameter: '6,779 km',
      distanceFromSun: '227.9 million km',
      orbitalPeriod: '687 Earth days',
      moons: 2,
      temperature: '-65°C average',
      facts: ['Red planet from iron oxide', 'Has the tallest volcano', 'Possible past oceans'],
    },
  },
  {
    name: 'Jupiter',
    radius: 1.2,
    distance: 12,
    orbitalPeriod: 4333,
    color: '#d4a574',
    rotationSpeed: 0.02,
    info: {
      diameter: '139,820 km',
      distanceFromSun: '778.5 million km',
      orbitalPeriod: '11.86 Earth years',
      moons: 95,
      temperature: '-110°C cloud top',
      facts: ['Largest planet', 'Great Red Spot storm', 'Made mostly of hydrogen'],
    },
  },
  {
    name: 'Saturn',
    radius: 1,
    distance: 16,
    orbitalPeriod: 10759,
    color: '#f4d59e',
    rotationSpeed: 0.018,
    info: {
      diameter: '116,460 km',
      distanceFromSun: '1.4 billion km',
      orbitalPeriod: '29.46 Earth years',
      moons: 146,
      temperature: '-140°C average',
      facts: ['Famous ring system', 'Could float on water', 'Has hexagonal storms'],
    },
  },
  {
    name: 'Uranus',
    radius: 0.6,
    distance: 20,
    orbitalPeriod: 30687,
    color: '#72d7e2',
    rotationSpeed: 0.012,
    info: {
      diameter: '50,724 km',
      distanceFromSun: '2.9 billion km',
      orbitalPeriod: '84 Earth years',
      moons: 28,
      temperature: '-195°C average',
      facts: ['Rotates on its side', 'Has faint rings', 'Ice giant'],
    },
  },
  {
    name: 'Neptune',
    radius: 0.58,
    distance: 24,
    orbitalPeriod: 60190,
    color: '#4b70dd',
    rotationSpeed: 0.014,
    info: {
      diameter: '49,244 km',
      distanceFromSun: '4.5 billion km',
      orbitalPeriod: '165 Earth years',
      moons: 16,
      temperature: '-200°C average',
      facts: ['Strongest winds', 'Has a Great Dark Spot', 'Farthest planet'],
    },
  },
];

function SunModel() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshStandardMaterial color="#ffdd44" emissive="#ffaa00" emissiveIntensity={2} />
      </mesh>
      <pointLight color="#ffaa00" intensity={3} distance={100} decay={0.5} />
      <pointLight color="#ff6600" intensity={1.5} distance={60} decay={0.3} />
    </group>
  );
}

function Planet({ planet, onClick, isSelected }: { planet: PlanetData; onClick: () => void; isSelected: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<number>(Math.random() * Math.PI * 2);

  useFrame((_, delta) => {
    if (groupRef.current) {
      orbitRef.current += (delta * planet.rotationSpeed * 10) / (planet.orbitalPeriod / 100);
      groupRef.current.position.x = Math.cos(orbitRef.current) * planet.distance;
      groupRef.current.position.z = Math.sin(orbitRef.current) * planet.distance;
      groupRef.current.rotation.y += delta * 0.5;
    }
  });

  const hasRings = planet.name === 'Saturn';

  return (
    <group ref={groupRef}>
      <mesh onClick={onClick}>
        <sphereGeometry args={[planet.radius, 32, 32]} />
        <meshStandardMaterial
          color={planet.color}
          emissive={planet.emissive || planet.color}
          emissiveIntensity={0.1}
        />
      </mesh>

      {hasRings && (
        <mesh rotation={[Math.PI / 2.5, 0, 0]}>
          <ringGeometry args={[planet.radius * 1.4, planet.radius * 2.2, 64]} />
          <meshStandardMaterial color="#d4a574" side={THREE.DoubleSide} transparent opacity={0.7} />
        </mesh>
      )}

      {isSelected && (
        <mesh>
          <sphereGeometry args={[planet.radius * 1.3, 16, 16]} />
          <meshBasicMaterial color="#00ffff" wireframe transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  );
}

function OrbitalPath({ distance }: { distance: number }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[distance - 0.02, distance + 0.02, 128]} />
      <meshBasicMaterial color="#1e3a5f" side={THREE.DoubleSide} transparent opacity={0.3} />
    </mesh>
  );
}

function SolarSystem({ selectedPlanet, onSelectPlanet }: { selectedPlanet: string | null; onSelectPlanet: (name: string) => void }) {
  return (
    <>
      <SunModel />

      {planets.map((planet) => (
        <OrbitalPath key={`orbit-${planet.name}`} distance={planet.distance} />
      ))}

      {planets.map((planet) => (
        <Planet
          key={planet.name}
          planet={planet}
          onClick={() => onSelectPlanet(planet.name)}
          isSelected={selectedPlanet === planet.name}
        />
      ))}
    </>
  );
}

function GalaxyView() {
  const groupRef = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    const temp = [];
    const arms = 4;
    const particlesPerArm = 500;

    for (let arm = 0; arm < arms; arm++) {
      for (let i = 0; i < particlesPerArm; i++) {
        const angle = (arm * Math.PI * 2) / arms + (i / particlesPerArm) * Math.PI * 1.5;
        const radius = (i / particlesPerArm) * 15 + 1;
        const spread = Math.random() * 1.5 - 0.75;

        temp.push({
          position: [
            Math.cos(angle) * radius + spread,
            (Math.random() - 0.5) * 0.5,
            Math.sin(angle) * radius + spread,
          ],
          size: Math.random() * 0.1 + 0.02,
        });
      }
    }

    for (let i = 0; i < 200; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 3;
      temp.push({
        position: [Math.cos(angle) * radius, (Math.random() - 0.5) * 0.3, Math.sin(angle) * radius],
        size: Math.random() * 0.05 + 0.02,
      });
    }

    return temp;
  }, []);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <group ref={groupRef} position={[0, 5, 0]}>
      {particles.map((particle, i) => (
        <mesh key={i} position={particle.position as [number, number, number]}>
          <sphereGeometry args={[particle.size, 8, 8]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? '#ffaaee' : i % 2 === 0 ? '#aaddff' : '#ffffff'}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshBasicMaterial color="#ffeeff" transparent opacity={0.6} />
      </mesh>
      <pointLight color="#ff88cc" intensity={2} distance={30} />
    </group>
  );
}

function Asteroid({ position, size, rotation }: { position: [number, number, number]; size: number; rotation: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * rotation[0];
      meshRef.current.rotation.y += delta * rotation[1];
      meshRef.current.rotation.z += delta * rotation[2];
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[size, 0]} />
      <meshStandardMaterial color="#8b7355" roughness={0.9} metalness={0.2} />
    </mesh>
  );
}

function AsteroidField() {
  const asteroids = useMemo(() => {
    const temp = [];
    for (let i = 0; i < 80; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 28 + Math.random() * 5;
      temp.push({
        position: [Math.cos(angle) * radius, (Math.random() - 0.5) * 3, Math.sin(angle) * radius] as [number, number, number],
        size: 0.1 + Math.random() * 0.3,
        rotation: [Math.random() * 0.5, Math.random() * 0.5, Math.random() * 0.5] as [number, number, number],
      });
    }
    return temp;
  }, []);

  return (
    <group>
      {asteroids.map((asteroid, i) => (
        <Asteroid key={i} {...asteroid} />
      ))}
    </group>
  );
}

function Scene({ view, selectedPlanet, onSelectPlanet }: { view: ViewState; selectedPlanet: string | null; onSelectPlanet: (name: string) => void }) {
  const cameraPosition: [number, number, number] = view === 'galaxy' ? [0, 25, 25] : view === 'asteroid' ? [0, 15, 35] : [0, 20, 35];

  return (
    <>
      <PerspectiveCamera makeDefault position={cameraPosition} />
      <ambientLight intensity={0.2} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {view === 'solar-system' && (
        <>
          <SolarSystem selectedPlanet={selectedPlanet} onSelectPlanet={onSelectPlanet} />
          <OrbitControls enablePan enableZoom enableRotate minDistance={10} maxDistance={80} />
        </>
      )}

      {view === 'galaxy' && (
        <>
          <GalaxyView />
          <OrbitControls enablePan enableZoom enableRotate minDistance={15} maxDistance={60} />
        </>
      )}

      {view === 'asteroid' && (
        <>
          <AsteroidField />
          <pointLight position={[0, 0, 0]} color="#ffdd44" intensity={1} distance={60} />
          <OrbitControls enablePan enableZoom enableRotate minDistance={20} maxDistance={50} />
        </>
      )}
    </>
  );
}

const viewOptions = [
  { id: 'solar-system' as ViewState, label: 'Solar System', icon: Orbit },
  { id: 'galaxy' as ViewState, label: 'Galaxy', icon: Star },
  { id: 'asteroid' as ViewState, label: 'Asteroid Belt', icon: Asterisk },
];

export default function AstronomyPage() {
  const [view, setView] = useState<ViewState>('solar-system');
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(true);

  const selectedPlanetData = planets.find((p) => p.name === selectedPlanet);

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <motion.div
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <Telescope className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Astronomy Explorer
            </h1>
            <p className="text-gray-400">Journey through the cosmos with interactive 3D visualizations</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap gap-2 mb-6">
          {viewOptions.map((opt) => {
            const Icon = opt.icon;
            return (
              <motion.button
                key={opt.id}
                onClick={() => {
                  setView(opt.id);
                  setSelectedPlanet(null);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${
                  view === opt.id
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
                    : 'glass-card text-gray-400 hover:text-white'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-4 h-4" />
                {opt.label}
              </motion.button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card overflow-hidden"
            >
              <div className="h-[550px] relative" style={{ background: 'linear-gradient(to bottom, #050510, #0a0a1f)' }}>
                <Canvas shadows>
                  <Scene view={view} selectedPlanet={selectedPlanet} onSelectPlanet={setSelectedPlanet} />
                </Canvas>

                <div className="absolute top-4 left-4 text-xs text-gray-500 glass-card px-3 py-2 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    {view === 'solar-system' && 'Explore the Solar System'}
                    {view === 'galaxy' && 'Spiral Galaxy Visualization'}
                    {view === 'asteroid' && 'Asteroid Belt Explorer'}
                  </div>
                  <div className="mt-1 text-gray-600">Click planets for details</div>
                </div>

                <AnimatePresence>
                  {showInfo && selectedPlanetData && view === 'solar-system' && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="absolute top-4 right-4 bottom-4 w-72 glass-card p-4 overflow-y-auto"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div
                          className="w-10 h-10 rounded-full"
                          style={{ background: selectedPlanetData.color }}
                        />
                        <div>
                          <h3 className="text-lg font-bold text-white">{selectedPlanetData.name}</h3>
                          <p className="text-xs text-purple-400">Planet</p>
                        </div>
                        <button
                          onClick={() => setSelectedPlanet(null)}
                          className="ml-auto text-gray-500 hover:text-white"
                        >
                          &times;
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="glass-card p-2 rounded">
                          <div className="text-xs text-gray-500">Diameter</div>
                          <div className="text-sm text-white">{selectedPlanetData.info.diameter}</div>
                        </div>
                        <div className="glass-card p-2 rounded">
                          <div className="text-xs text-gray-500">Moons</div>
                          <div className="text-sm text-white">{selectedPlanetData.info.moons}</div>
                        </div>
                        <div className="glass-card p-2 rounded">
                          <div className="text-xs text-gray-500">Distance</div>
                          <div className="text-sm text-white text-xs">{selectedPlanetData.info.distanceFromSun}</div>
                        </div>
                        <div className="glass-card p-2 rounded">
                          <div className="text-xs text-gray-500">Temperature</div>
                          <div className="text-sm text-white text-xs">{selectedPlanetData.info.temperature}</div>
                        </div>
                      </div>

                      <h4 className="text-sm font-semibold text-purple-400 mb-2">Key Facts</h4>
                      <ul className="text-xs text-gray-300 space-y-2">
                        {selectedPlanetData.info.facts.map((fact, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-purple-400 mt-0.5">•</span>
                            {fact}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>

                {view === 'galaxy' && (
                  <div className="absolute bottom-4 left-4 glass-card px-4 py-2 rounded-lg">
                    <div className="flex items-center gap-2 text-purple-400">
                      <Star className="w-4 h-4" />
                      <span className="text-sm">Spiral Galaxy</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Based on the Milky Way structure</p>
                  </div>
                )}

                {view === 'asteroid' && (
                  <div className="absolute bottom-4 left-4 glass-card px-4 py-2 rounded-lg">
                    <div className="flex items-center gap-2 text-orange-400">
                      <Mountain className="w-4 h-4" />
                      <span className="text-sm">Asteroid Belt</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Located between Mars and Jupiter</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">
              {view === 'solar-system' && 'Select Planet'}
              {view === 'galaxy' && 'Galaxy Info'}
              {view === 'asteroid' && 'Asteroid Facts'}
            </h3>

            {view === 'solar-system' && (
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                {planets.map((planet) => (
                  <motion.button
                    key={planet.name}
                    onClick={() => setSelectedPlanet(planet.name)}
                    className={`w-full p-3 rounded-xl text-left transition-all ${
                      selectedPlanet === planet.name
                        ? 'glass-card border-purple-500/50 bg-purple-500/10'
                        : 'glass-card hover:border-gray-600'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-6 h-6 rounded-full shrink-0"
                        style={{ background: planet.color }}
                      />
                      <div>
                        <h4 className="font-semibold text-white text-sm">{planet.name}</h4>
                        <p className="text-xs text-gray-500">{planet.info.distanceFromSun} from Sun</p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}

            {view === 'galaxy' && (
              <div className="glass-card p-4 space-y-4">
                <div className="flex items-center gap-2 text-purple-400">
                  <Star className="w-5 h-5" />
                  <span className="font-semibold">Spiral Galaxy</span>
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <p>• 4 spiral arms with stellar nurseries</p>
                  <p>• ~100-400 billion stars</p>
                  <p>• Central supermassive black hole</p>
                  <p>• 100,000+ light years diameter</p>
                </div>
                <div className="text-xs text-gray-600">Model represents a Milky Way-type galaxy</div>
              </div>
            )}

            {view === 'asteroid' && (
              <div className="glass-card p-4 space-y-4">
                <div className="flex items-center gap-2 text-orange-400">
                  <Mountain className="w-5 h-5" />
                  <span className="font-semibold">Asteroid Belt</span>
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <p>• Located between Mars and Jupiter</p>
                  <p>• Contains millions of asteroids</p>
                  <p>• Largest: Ceres (dwarf planet)</p>
                  <p>• Formed from early solar system</p>
                </div>
              </div>
            )}

            <div className="glass-card p-4 mt-4">
              <h4 className="font-semibold text-white mb-3">Legend</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-yellow-400" />
                  <span>Sun (center)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-r from-indigo-500/30 to-purple-500/30" />
                  <span>Orbital paths</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Background stars</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
