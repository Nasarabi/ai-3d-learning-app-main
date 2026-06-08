import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, ArrowLeft, BookOpen, Atom, Zap, Lightbulb, Brain } from 'lucide-react';
import { Link } from 'react-router-dom';

const pendoTrack = (name: string, props?: Record<string, any>) => {
  if ((window as any).pendo) {
    (window as any).pendo.track(name, props);
  }
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedQuestions = [
  { question: "Explain how photosynthesis works in plants", icon: BookOpen, color: 'from-emerald-500 to-teal-500' },
  { question: "What is the structure of an atom?", icon: Atom, color: 'from-blue-500 to-cyan-500' },
  { question: "How does Newton's third law apply to rockets?", icon: Zap, color: 'from-amber-500 to-orange-500' },
  { question: "Why is the sky blue during the day?", icon: Lightbulb, color: 'from-sky-500 to-indigo-500' },
];

const aiResponses: Record<string, string> = {
  photosynthesis: `**Photosynthesis** is the process by which plants convert light energy into chemical energy.

## The Process

1. **Light Absorption**: Chlorophyll in chloroplasts absorbs sunlight
2. **Water Splitting**: Water molecules are split, releasing oxygen
3. **Carbon Fixation**: CO₂ from the air is converted into glucose

**Fun Fact**: Plants produce about 70% of the oxygen we breathe!`,

  atom: `**Atomic Structure** describes the fundamental building blocks of matter.

## Components

- **Protons**: Positively charged, found in nucleus
- **Neutrons**: Neutral, found in nucleus
- **Electrons**: Negatively charged, orbit the nucleus

**Did you know?** The diameter of an atom is about 100,000 times the diameter of its nucleus!`,

  newton: `**Newton's Third Law** states that for every action, there is an equal and opposite reaction.

## Rocket Application

When a rocket:
1. **Expels** exhaust gases downward (action)
2. **Experiences** upward thrust (reaction)

**Example**: The Saturn V rocket generated 35 million newtons of thrust to escape Earth's gravity!`,

  sky: `**Why the Sky is Blue** - A phenomenon called Rayleigh scattering!

## The Explanation

1. **Sunlight contains all colors** of the visible spectrum
2. **Blue light** has a shorter wavelength than other colors
3. **Scattering**: Short wavelengths scatter more when hitting air molecules
4. **Result**: Blue light scatters in all directions, reaching our eyes

**Fun Fact**: On the Moon, where there's no atmosphere, the sky is always black!`,

  default: `I'd be happy to help explain that topic!

## Overview
This is an interesting scientific concept that involves several key principles.

### Key Points:
1. Understanding the basic mechanism
2. Real-world applications
3. Implications and discoveries

**Tip**: Try the interactive 3D models on our Biology, Chemistry, or Physics pages!`,
};

function generateAIResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();

  if (lowerMessage.includes('photosynthesis') || lowerMessage.includes('plant')) return aiResponses['photosynthesis'];
  if (lowerMessage.includes('atom') || lowerMessage.includes('atomic')) return aiResponses['atom'];
  if (lowerMessage.includes('newton') || lowerMessage.includes('rocket') || lowerMessage.includes('third law')) return aiResponses['newton'];
  if (lowerMessage.includes('sky') || lowerMessage.includes('blue')) return aiResponses['sky'];

  return aiResponses['default'];
}

export default function TutorPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    pendoTrack("tutor_question_asked", {
      questionText: text.substring(0, 100),
      questionLength: text.length,
      isSuggestedQuestion: !!messageText,
      messageCount: messages.length + 1,
    });

    setTimeout(() => {
      const responseContent = generateAIResponse(text);
      const lowerText = text.toLowerCase();
      const isDefault = !['photosynthesis', 'plant', 'atom', 'atomic', 'newton', 'rocket', 'third law', 'sky', 'blue'].some(k => lowerText.includes(k));
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseContent,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false);

      pendoTrack("tutor_response_generated", {
        questionText: text.substring(0, 100),
        isDefaultResponse: isDefault,
        responseLength: responseContent.length,
        messageCount: messages.length + 2,
      });
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-10 flex flex-col">
      <div className="max-w-4xl mx-auto px-4 py-8 w-full">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-3">
          <motion.div
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Brain className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Tutor
            </h1>
            <p className="text-gray-400">Your personal learning assistant</p>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-4xl mx-auto px-4 w-full flex flex-col">
        <div className="flex-1 glass-card p-4 mb-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 400px)', minHeight: '300px' }}>
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-block p-4 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 mb-6"
              >
                <Sparkles className="w-8 h-8 text-purple-400" />
              </motion.div>
              <h2 className="text-xl font-semibold text-white mb-2">Hello! I'm your AI Tutor</h2>
              <p className="text-gray-400 mb-6">Ask me anything about science and I'll help you understand.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                {suggestedQuestions.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleSend(item.question)}
                      className="p-3 rounded-xl glass-card text-left hover:border-purple-500/50 transition-all group"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`p-1.5 rounded-lg bg-gradient-to-br ${item.color}`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xs text-gray-500">Ask about</span>
                      </div>
                      <p className="text-sm text-gray-300 group-hover:text-white transition-colors">{item.question}</p>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        message.role === 'user' ? 'bg-blue-500/20' : 'bg-gradient-to-br from-purple-500 to-pink-500'
                      }`}
                    >
                      {message.role === 'user' ? <User className="w-4 h-4 text-blue-400" /> : <Bot className="w-4 h-4 text-white" />}
                    </div>
                    <div className={`max-w-[80%] p-3 rounded-xl ${message.role === 'user' ? 'bg-blue-500/20 text-white' : 'glass-card'}`}>
                      <p className="text-sm">{message.content}</p>
                      <span className="text-xs text-gray-500 mt-1 block">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="glass-card p-3 rounded-xl">
                    <div className="flex gap-1">
                      {[0, 0.2, 0.4].map((delay, i) => (
                        <motion.div
                          key={i}
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity, delay }}
                          className="w-2 h-2 bg-purple-400 rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="glass-card p-3">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about science..."
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500"
              disabled={isTyping}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
