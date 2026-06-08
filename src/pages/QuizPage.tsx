import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ArrowLeft, Trophy, RefreshCw, Clock, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

const pendoTrack = (name: string, props?: Record<string, any>) => {
  if ((window as any).pendo) {
    (window as any).pendo.track(name, props);
  }
};

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
}

const quizQuestions: Question[] = [
  {
    id: '1',
    question: 'What is the powerhouse of the cell?',
    options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'],
    correctAnswer: 1,
    category: 'Biology',
    difficulty: 'Easy',
    explanation: 'Mitochondria produce ATP through cellular respiration, providing energy for the cell.',
  },
  {
    id: '2',
    question: 'What is the chemical formula for water?',
    options: ['CO₂', 'H₂O', 'NaCl', 'O₂'],
    correctAnswer: 1,
    category: 'Chemistry',
    difficulty: 'Easy',
    explanation: 'Water consists of two hydrogen atoms and one oxygen atom.',
  },
  {
    id: '3',
    question: "What is Newton's first law of motion?",
    options: [
      'F = ma',
      'Every action has an equal and opposite reaction',
      'Objects in motion stay in motion unless acted upon',
      'Energy cannot be created or destroyed',
    ],
    correctAnswer: 2,
    category: 'Physics',
    difficulty: 'Medium',
    explanation: "Newton's first law is the law of inertia - objects resist changes in their state of motion.",
  },
  {
    id: '4',
    question: 'Which organ filters blood in the human body?',
    options: ['Heart', 'Lungs', 'Kidney', 'Liver'],
    correctAnswer: 2,
    category: 'Biology',
    difficulty: 'Easy',
    explanation: 'Kidneys filter about 200 quarts of blood daily to remove waste products.',
  },
  {
    id: '5',
    question: 'What is the most abundant gas in Earth\'s atmosphere?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'],
    correctAnswer: 2,
    category: 'Chemistry',
    difficulty: 'Medium',
    explanation: 'Nitrogen makes up about 78% of Earth\'s atmosphere.',
  },
  {
    id: '6',
    question: 'What is the unit of force in the SI system?',
    options: ['Joule', 'Watt', 'Newton', 'Pascal'],
    correctAnswer: 2,
    category: 'Physics',
    difficulty: 'Medium',
    explanation: 'The Newton (N) is the SI unit of force, named after Sir Isaac Newton.',
  },
  {
    id: '7',
    question: 'What type of bond holds water molecules together?',
    options: ['Ionic bond', 'Covalent bond', 'Hydrogen bond', 'Metallic bond'],
    correctAnswer: 2,
    category: 'Chemistry',
    difficulty: 'Hard',
    explanation: 'Hydrogen bonds form between water molecules due to their polar nature.',
  },
  {
    id: '8',
    question: 'What is the approximate resting heart rate for an adult?',
    options: ['40-50 bpm', '60-100 bpm', '100-120 bpm', '120-150 bpm'],
    correctAnswer: 1,
    category: 'Biology',
    difficulty: 'Medium',
    explanation: 'A normal resting heart rate for adults ranges from 60 to 100 beats per minute.',
  },
  {
    id: '9',
    question: 'What is the speed of light in vacuum?',
    options: ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'],
    correctAnswer: 1,
    category: 'Physics',
    difficulty: 'Hard',
    explanation: 'The speed of light in vacuum is approximately 299,792,458 m/s, rounded to 3×10⁸ m/s.',
  },
  {
    id: '10',
    question: 'What is the main function of red blood cells?',
    options: ['Fight infections', 'Clot blood', 'Carry oxygen', 'Produce hormones'],
    correctAnswer: 2,
    category: 'Biology',
    difficulty: 'Easy',
    explanation: 'Red blood cells contain hemoglobin which binds and transports oxygen throughout the body.',
  },
  {
  id:'11',
  question:'Which planet is known as the Red Planet?',
  options:[
    'Earth',
    'Mars',
    'Venus',
    'Jupiter'
  ],
  correctAnswer:1,
  category:'Astronomy',
  difficulty:'Easy',
  explanation:
  'Mars is called the Red Planet because iron oxide gives its surface a reddish appearance.'
},

{
  id:'12',
  question:'What is the largest planet in our solar system?',
  options:[
    'Saturn',
    'Earth',
    'Jupiter',
    'Neptune'
  ],
  correctAnswer:2,
  category:'Astronomy',
  difficulty:'Easy',
  explanation:
  'Jupiter is the largest planet in the Solar System.'
},

{
  id:'13',
  question:'What galaxy contains our Solar System?',
  options:[
    'Andromeda',
    'Whirlpool Galaxy',
    'Milky Way',
    'Triangulum Galaxy'
  ],
  correctAnswer:2,
  category:'Astronomy',
  difficulty:'Medium',
  explanation:
  'Earth and our Solar System are located inside the Milky Way Galaxy.'
},

{
  id:'14',
  question:'What is a black hole?',
  options:[
    'A dead planet',
    'A collapsed star with extremely strong gravity',
    'A comet',
    'A type of asteroid'
  ],
  correctAnswer:1,
  category:'Astronomy',
  difficulty:'Hard',
  explanation:
  'A black hole forms from collapsed stars and has gravity so strong that light cannot escape.'
},
{
  id:'15',
  question:'Which blood cells fight infections?',
  options:[
    'Red Blood Cells',
    'White Blood Cells',
    'Platelets',
    'Plasma'
  ],
  correctAnswer:1,
  category:'Biology',
  difficulty:'Medium',
  explanation:
  'White blood cells defend the body against infection.'
},

{
  id:'16',
  question:'Which planet has rings?',
  options:[
    'Mars',
    'Saturn',
    'Earth',
    'Mercury'
  ],
  correctAnswer:1,
  category:'Astronomy',
  difficulty:'Easy',
  explanation:
  'Saturn is famous for its ring system.'
},

{
  id:'17',
  question:'What particle carries negative charge?',
  options:[
    'Proton',
    'Electron',
    'Neutron',
    'Photon'
  ],
  correctAnswer:1,
  category:'Chemistry',
  difficulty:'Easy',
  explanation:
  'Electrons carry negative electrical charge.'
},
];

type CategoryFilter =
  | 'All'
  | 'Biology'
  | 'Chemistry'
  | 'Physics'
  | 'Astronomy';

export default function QuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [quizComplete, setQuizComplete] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] =
  useState<Question[]>([]);
  const [,setLoadingQuiz]
= useState(false);

const generateQuiz = async () => {

  setLoadingQuiz(true);

  try{

    const response = await fetch(

      'https://api.openai.com/v1/chat/completions',

      {

        method:'POST',

        headers:{

          'Content-Type':'application/json',

          Authorization:
          `Bearer ${import.meta.env.VITE_OPENAI_KEY}`

        },

        body:JSON.stringify({

          model:'gpt-4o-mini',

          response_format:{
            type:'json_object'
          },

          messages:[

            {

              role:'system',

              content:`

Generate 10 NEW science MCQ questions.

Subjects:

Biology
Chemistry
Physics
Astronomy

Return ONLY valid JSON.

Format:

{
 "questions":[
   {
     "id":"1",
     "question":"...",
     "options":["A","B","C","D"],
     "correctAnswer":0,
     "category":"Physics",
     "difficulty":"Easy",
     "explanation":"..."
   }
 ]
}

Generate DIFFERENT questions every request.

`

            }

          ]

        })

      }

    );

    const data =
    await response.json();
    console.log(
"OPENAI QUIZ RESPONSE:",
data
);

    console.log(data);

    const generated =
    JSON.parse(
      data.choices[0]
      .message.content
    );

    setShuffledQuestions(
      generated.questions
    );

    pendoTrack("quiz_generated", {
      questionCount: generated.questions?.length ?? 0,
      categoryFilter,
      model: "gpt-4o-mini",
      generationSuccess: true,
    });

  }

  catch(err){

    console.error(err);
    pendoTrack("quiz_generation_failed", {
      errorMessage: err instanceof Error ? err.message.substring(0, 100) : "unknown",
      categoryFilter,
    });

  }

  setLoadingQuiz(false);

};
  const filteredQuestions =
  shuffledQuestions.length > 0
    ? shuffledQuestions
    : (
        categoryFilter === 'All'
          ? quizQuestions
          : quizQuestions.filter(
              (q)=>
              q.category===categoryFilter
            )
      );

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timerActive && !quizComplete) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, quizComplete]);

  useEffect(() => {
    if (!quizComplete && answeredQuestions.size === 0) {
      setTimerActive(true);
    }
  }, [quizComplete, answeredQuestions.size]);
  useEffect(()=>{

generateQuiz();

},[categoryFilter]);

  const handleAnswer = (answerIndex: number) => {
    if (answeredQuestions.has(currentQuestion)) return;

    setSelectedAnswer(answerIndex);
    setShowResult(true);
    setTimerActive(false);

    const isCorrect = answerIndex === filteredQuestions[currentQuestion].correctAnswer;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setAnsweredQuestions((prev) => new Set([...prev, currentQuestion]));

    pendoTrack("quiz_answer_submitted", {
      questionId: filteredQuestions[currentQuestion].id,
      questionText: filteredQuestions[currentQuestion].question.substring(0, 100),
      category: filteredQuestions[currentQuestion].category,
      difficulty: filteredQuestions[currentQuestion].difficulty,
      selectedAnswerIndex: answerIndex,
      correctAnswerIndex: filteredQuestions[currentQuestion].correctAnswer,
      isCorrect,
      currentScore: isCorrect ? score + 1 : score,
      questionNumber: currentQuestion + 1,
      totalQuestions: filteredQuestions.length,
      timeElapsed,
    });
  };

  const nextQuestion = () => {
    if (currentQuestion < filteredQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setTimerActive(true);
    } else {
      setQuizComplete(true);
      const accuracyPct = filteredQuestions.length > 0 ? Math.round((score / filteredQuestions.length) * 100) : 0;
      pendoTrack("quiz_completed", {
        finalScore: score,
        totalQuestions: filteredQuestions.length,
        accuracyPercentage: accuracyPct,
        timeElapsed,
        categoryFilter,
        questionsCorrect: score,
        questionsIncorrect: filteredQuestions.length - score,
        wasAIGenerated: shuffledQuestions.length > 0,
      });
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setAnsweredQuestions(new Set());
    setQuizComplete(false);
    setTimeElapsed(0);
    generateQuiz();
    setTimerActive(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'text-green-400 bg-green-400/10';
      case 'Medium':
        return 'text-amber-400 bg-amber-400/10';
      case 'Hard':
        return 'text-red-400 bg-red-400/10';
      default:
        return 'text-gray-400';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Biology':
        return 'from-emerald-500 to-teal-500';
      case 'Chemistry':
        return 'from-blue-500 to-cyan-500';
      case 'Physics':
        return 'from-amber-500 to-orange-500';
      case 'Astronomy':
        return'from-purple-500 to-indigo-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const question = filteredQuestions[currentQuestion];
  const percentage = answeredQuestions.size > 0 ? Math.round((score / answeredQuestions.size) * 100) : 0;

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-rose-400 to-pink-400 bg-clip-text text-transparent mb-2">
          Science Quiz
        </h1>
        <p className="text-gray-400">Test your knowledge across Biology, Chemistry, and Physics</p>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-wrap gap-2 mb-6">
          {([
 'All',
 'Biology',
 'Chemistry',
 'Physics',
 'Astronomy'
] as CategoryFilter[]).map((cat) => (
            <motion.button
              key={cat}
              onClick={() => {
                pendoTrack("quiz_category_filtered", {
                  selectedCategory: cat,
                  previousCategory: categoryFilter,
                });
                setCategoryFilter(cat);
                resetQuiz();
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                categoryFilter === cat
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white'
                  : 'glass-card text-gray-400 hover:text-white'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {cat}
            </motion.button>
          ))}
        </div>

        {quizComplete ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center"
            >
              <Trophy className="w-12 h-12 text-white" />
            </motion.div>

            <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
            <p className="text-gray-400 mb-8">Here's how you performed</p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="glass-card p-4">
                <div className="text-3xl font-bold text-rose-400">{score}</div>
                <div className="text-sm text-gray-500">Correct</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-3xl font-bold text-gray-400">{filteredQuestions.length - score}</div>
                <div className="text-sm text-gray-500">Incorrect</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-3xl font-bold text-cyan-400">{formatTime(timeElapsed)}</div>
                <div className="text-sm text-gray-500">Time</div>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Accuracy</span>
                <span className="text-white font-semibold">{percentage}%</span>
              </div>
              <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className={`h-full rounded-full ${
                    percentage >= 80
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                      : percentage >= 60
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                      : 'bg-gradient-to-r from-red-500 to-rose-500'
                  }`}
                />
              </div>
            </div>

            <motion.button
              onClick={() => {
                pendoTrack("quiz_retried", {
                  previousScore: score,
                  previousAccuracy: filteredQuestions.length > 0 ? Math.round((score / filteredQuestions.length) * 100) : 0,
                  previousTimeElapsed: timeElapsed,
                  categoryFilter,
                });
                resetQuiz();
              }}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold flex items-center gap-2 mx-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <RefreshCw className="w-5 h-5" />
              Try Again
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-6"
              >
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <div className={`px-3 py-1 rounded-lg text-xs font-medium bg-gradient-to-r ${getCategoryColor(question.category)} text-white`}>
                    {question.category}
                  </div>
                  <div className={`px-3 py-1 rounded-lg text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                    {question.difficulty}
                  </div>
                  <div className="ml-auto flex items-center gap-2 text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span className="font-mono">{formatTime(timeElapsed)}</span>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Question {currentQuestion + 1} of {filteredQuestions.length}</span>
                    <span className="text-gray-400">{Math.round(((currentQuestion + 1) / filteredQuestions.length) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentQuestion + 1) / filteredQuestions.length) * 100}%` }}
                      className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full"
                    />
                  </div>
                </div>

                <h2 className="text-xl md:text-2xl font-semibold text-white mb-6">{question.question}</h2>

                <div className="space-y-3">
                  {question.options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrect = index === question.correctAnswer;
                    const showCorrect = showResult && isCorrect;
                    const showIncorrect = showResult && isSelected && !isCorrect;

                    return (
                      <motion.button
                        key={index}
                        onClick={() => handleAnswer(index)}
                        disabled={showResult}
                        className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-4 ${
                          showCorrect
                            ? 'bg-green-500/20 border border-green-500/50'
                            : showIncorrect
                            ? 'bg-red-500/20 border border-red-500/50'
                            : 'glass-card hover:border-gray-600'
                        }`}
                        whileHover={!showResult ? { scale: 1.01 } : {}}
                        whileTap={!showResult ? { scale: 0.99 } : {}}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold ${
                            showCorrect
                              ? 'bg-green-500 text-white'
                              : showIncorrect
                              ? 'bg-red-500 text-white'
                              : 'bg-gray-700 text-gray-400'
                          }`}
                        >
                          {showCorrect ? <CheckCircle className="w-4 h-4" /> : showIncorrect ? <XCircle className="w-4 h-4" /> : String.fromCharCode(65 + index)}
                        </div>
                        <span className={`${showCorrect ? 'text-green-400' : showIncorrect ? 'text-red-400' : 'text-gray-300'}`}>{option}</span>
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showResult && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-6 glass-card p-4"
                    >
                      <h4 className="font-semibold text-white mb-2">Explanation</h4>
                      <p className="text-sm text-gray-400">{question.explanation}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {showResult && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex justify-end">
                    <motion.button
                      onClick={nextQuestion}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {currentQuestion < filteredQuestions.length - 1 ? 'Next Question' : 'See Results'}
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>
            </div>

            <div className="space-y-4">
              <div className="glass-card p-4">
                <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-rose-400" />
                  Statistics
                </h4>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Score</div>
                    <div className="text-2xl font-bold text-white">
                      {score}/{answeredQuestions.size}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Accuracy</div>
                    <div className={`text-2xl font-bold ${percentage >= 80 ? 'text-green-400' : percentage >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{percentage}%</div>
                  </div>
                </div>
              </div>

              <div className="glass-card p-4">
                <h4 className="font-semibold text-white mb-4">Progress</h4>
                <div className="grid grid-cols-5 gap-2">
                  {filteredQuestions.map((_, index) => {
                    const isAnswered = answeredQuestions.has(index);
                    const isCurrent = index === currentQuestion;
                    return (
                      <div
                        key={index}
                        className={`w-full aspect-square rounded ${
                          isCurrent ? 'bg-rose-500 border-2 border-rose-400' : isAnswered ? 'bg-gray-600' : 'bg-gray-800'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
