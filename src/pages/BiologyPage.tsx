
import { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  PerspectiveCamera,
  Environment,
  useGLTF
} from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ZoomIn, Move, Tag, Info, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

type OrganType =
  | 'kidney'
  | 'heart'
  | 'brain'
  | 'wrist'
  | 'neuron';

interface OrganInfo {
  title: string;
  description: string;
  facts: string[];
}

const organData: Record<OrganType, OrganInfo> = {
  kidney: {
    title: 'Kidney',
    description: 'The kidneys are bean-shaped organs that filter blood and produce urine.',
    facts: [
      'Filters about 200 quarts of blood daily',
      'Contains over 1 million nephrons',
      'Regulates blood pressure and electrolytes',
      'Produces hormones for red blood cell production'
    ],
  },
  heart: {
    title: 'Heart',
    description: 'The heart is a muscular organ that pumps blood throughout the circulatory system.',
    facts: [
      'Beats approximately 100,000 times per day',
      'Pumps about 2,000 gallons of blood daily',
      'Has four chambers: two atria and two ventricles',
      'Regulates its own rhythm through electrical impulses'
    ],
  },
  brain: {
    title: 'Brain',
    description: 'The brain is the central organ of the human nervous system, controlling thoughts and movements.',
    facts: [
      'Contains approximately 86 billion neurons',
      'Uses about 20% of the body\'s energy',
      'Can generate about 23 watts of power',
      'Processes information at 120 meters per second'
    ],
  },


neuron: {
  title:'Neuron',
  description:'Basic nerve cell of nervous system.',
  facts:[
    'Carries electrical signals',
    'Connects brain and body'
  ]
},

wrist: {
  title:'Wrist Anatomy',
  description:'a winding, muscular tube extending from the stomach to the anus, divided into the small and large intestines.',
  facts:[
    'The intestine is a long, continuous muscular tube that processes food, absorbs nutrients, and excretes waste',
    'Small Intestine:',
    'Length: Measures about 6 meters (20 feet) long.',
    'Sections: Divided into duodenum, jejunum, and ileum.',
    'Function: Absorbs 90% of nutrients from food.',
    'Feature: Lined with microscopic, finger-like villi',
    'Large Intestine:',
    'Length: Measures about 1.5 meters (5 feet) long.',
    'Sections: Includes cecum, colon, rectum, and anal canal.',
    'Function: Absorbs water and forms solid stool.',
    'Feature: Hosts trillions of beneficial gut bacteria.'
  ]
},
};
function GLBModel({
  path
}:{
  path:string;
}) {

  const { scene } = useGLTF(path);

  return (

    <primitive

      object={scene}

      scale={1.5}

      position={[0,-1,0]}

      rotation={[0,0,0]}

    />

  );

}



function Scene({ organ }: { organ: OrganType }) {

 const modelPaths = {
  kidney: "/models/biology/kidney.glb",
  heart: "/models/biology/heart_anatomy.glb",
  brain: "/models/biology/anatomical_human_brain.glb",
  intestine: "/models/biology/small_and_large_intestine.glb",
  neuron: "/models/biology/neuron_flashcards_included.glb",
  wrist: "/models/biology/small_and_large_intestine.glb"
};

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} />

      <ambientLight intensity={2} />

      <directionalLight
        position={[10,10,5]}
        intensity={2}
      />

      <Suspense fallback={null}>
        <Environment preset="city" />

        <GLBModel
  path={modelPaths[organ]}
/>
      </Suspense>

      <OrbitControls

  enableRotate={true}

  enableZoom={true}

  enablePan={true}

  autoRotate={true}

  autoRotateSpeed={1}

  minDistance={2}

  maxDistance={12}

/>
    </>
  );
}
  

const organCards = [
  { id:'kidney', title:'Kidney', icon:'' },
  { id:'heart', title:'Heart', icon:'' },
  { id:'brain', title:'Brain', icon:'' },
  { id:'intestine', title:'intestine', icon:'' },
  { id:'neuron', title:'Neuron', icon:'' }
];

export default function BiologyPage() {
  const [selectedOrgan, setSelectedOrgan] = useState<OrganType>('kidney');
  const [showLabels, setShowLabels] = useState(true);
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent mb-2">
          Biology Explorer
        </h1>
        <p className="text-gray-400 mb-8">
          Explore human anatomy with interactive 3D models
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card overflow-hidden"
            >
              <div className="h-[500px] relative">
                <Canvas shadows>
                  <Scene organ={selectedOrgan} />
                </Canvas>

                <div className="absolute bottom-4 left-4 flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-3 rounded-xl glass-card ${showLabels ? 'bg-emerald-500/20 border-emerald-500/50' : ''}`}
                    onClick={() => setShowLabels(!showLabels)}
                    title="Toggle Labels"
                  >
                    <Tag className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-3 rounded-xl glass-card"
                    onClick={() => setShowInfo(!showInfo)}
                    title="Show Info"
                  >
                    <Info className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="absolute top-4 left-4 text-xs text-gray-500 glass-card px-3 py-2 rounded-lg">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-3 h-3" />
                    Drag to rotate
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <ZoomIn className="w-3 h-3" />
                    Scroll to zoom
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Move className="w-3 h-3" />
                    Right-click to pan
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
                      <h3 className="text-lg font-bold text-white mb-2">
                        {organData[selectedOrgan].title}
                      </h3>
                      <p className="text-sm text-gray-400 mb-4">
                        {organData[selectedOrgan].description}
                      </p>
                      <h4 className="text-sm font-semibold text-emerald-400 mb-2">
                        Key Facts:
                      </h4>
                      <ul className="text-xs text-gray-300 space-y-2">
                        {organData[selectedOrgan].facts.map((fact, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-400 mt-0.5">•</span>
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
            <h3 className="text-lg font-semibold text-white">Select Organ</h3>
            <div className="space-y-3">
              {organCards.map((organ) => (
                <motion.button
                  key={organ.id}
                  onClick={() => setSelectedOrgan(organ.id as OrganType)}
                  className={`w-full p-4 rounded-xl text-left transition-all ${
                    selectedOrgan === organ.id
                      ? 'glass-card border-emerald-500/50 bg-emerald-500/10'
                      : 'glass-card hover:border-gray-600'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <h4 className="font-semibold text-white text-lg">{organ.title}</h4>
                  <p className="text-xs text-gray-400 mt-1">Click to view in 3D</p>
                </motion.button>
              ))}
            </div>

            <div className="glass-card p-4 mt-6">
              <h4 className="font-semibold text-white mb-3">Controls</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-blue-400" />
                  Left-click + drag to rotate
                </div>
                <div className="flex items-center gap-2">
                  <ZoomIn className="w-4 h-4 text-blue-400" />
                  Scroll to zoom in/out
                </div>
                <div className="flex items-center gap-2">
                  <Move className="w-4 h-4 text-blue-400" />
                  Right-click + drag to pan
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-400" />
                  Toggle labels visibility
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
