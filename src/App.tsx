import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import BiologyPage from './pages/BiologyPage';
import ChemistryPage from './pages/ChemistryPage';
import PhysicsPage from './pages/PhysicsPage';
import AstronomyPage from './pages/AstronomyPage';
import TutorPage from './pages/TutorPage';
import QuizPage from './pages/QuizPage';

function App() {
  return (
    <Router>
      <div className="relative min-h-screen bg-gradient-to-br from-[#0a0f1c] via-[#0d1424] to-[#0a0f1c]">
        {/* Background particles */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-blue-500/30 rounded-full"
              initial={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
              }}
              animate={{
                y: [null, Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800)],
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
            />
          ))}
        </div>

        <Navbar />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/biology" element={<BiologyPage />} />
          <Route path="/chemistry" element={<ChemistryPage />} />
          <Route path="/physics" element={<PhysicsPage />} />
          <Route path="/astronomy" element={<AstronomyPage />} />
          <Route path="/tutor" element={<TutorPage />} />
          <Route path="/quiz" element={<QuizPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
