import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';

export default function MellunaAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: "Hi! I'm Melluna, your AI guide. How can I help you in the Melluna Universe today?" }
  ]);

  const getMissionReply = (input: string) => {
    const question = input.toLowerCase();

    if (question.includes('parachute') || question.includes('air')) {
      return 'On the Moon there is almost no air, so parachutes cannot catch air and slow the lander. Try explaining how thrusters, padding, or a wider base could solve the same problem.';
    }

    if (question.includes('micro') || question.includes('makecode') || (question.includes('code') && !question.includes('scratch'))) {
      return 'For the code path, start in MakeCode with a simple rule: if the micro:bit senses a fast fall, show a warning icon; if movement is gentle, show a check. Test it in your hand before attaching it to a model.';
    }

    if (question.includes('scratch') || question.includes('game') || question.includes('simulator')) {
      return 'For the Scratch path, build a tiny landing simulator with speed, altitude, and fuel variables. The mission rule is simple: safe landing at 2 m/s or less, crash if it is faster.';
    }

    if (question.includes('ai') || question.includes('teachable') || question.includes('model')) {
      return 'For the AI path, train three clear classes such as STOP, SAFE, and FORWARD. Use good lighting, collect varied examples, then test whether the model responds correctly before you trust it.';
    }

    if (question.includes('3d') || question.includes('tinkercad') || question.includes('design')) {
      return 'For the 3D design path, make the base wider than the body, spread the legs evenly, and keep the center of gravity low. A stable lander should stand before it looks fancy.';
    }

    if (question.includes('data') || question.includes('speed') || question.includes('safe')) {
      return 'Use the data path like a flight controller: compare each speed reading to the safe zone of 2 m/s or less, then decide CONTINUE or FIRE THRUSTERS. Your evidence is the pattern you find.';
    }

    if (question.includes('build') || question.includes('cup') || question.includes('prototype')) {
      return 'For the build path, change only one thing at a time: leg width, padding, footpad size, or drop height. That way your test results tell you what actually improved the landing.';
    }

    if (question.includes('evidence') || question.includes('submit') || question.includes('reflect')) {
      return 'Strong mission evidence includes a photo, a short video, a screenshot, a test table, or a link to your digital build. Add one sentence explaining what changed after testing.';
    }

    return 'Try turning your question into a mission test: What will you build, what will you measure, and what evidence will prove it worked?';
  };

  const handleSend = () => {
    if (!message.trim()) return;
    
    const newChat = [...chat, { role: 'user' as const, text: message }];
    const reply = getMissionReply(message);
    setChat(newChat);
    setMessage('');

    setTimeout(() => {
      setChat([...newChat, { role: 'ai' as const, text: reply }]);
    }, 500);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-80 sm:w-96 bg-white rounded-[32px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-brand-blue p-6 flex justify-between items-center text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="font-black text-lg leading-none">Ask Melluna</p>
                  <p className="text-xs opacity-80 font-medium">Your AI Universe Guide</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 h-96 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
              {chat.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${
                    msg.role === 'user' 
                      ? 'bg-brand-blue text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-100">
              <div className="relative">
                <input 
                  type="text" 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask me anything..."
                  className="w-full pl-4 pr-12 py-3 bg-slate-100 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-blue text-white rounded-xl hover:bg-brand-blue/90 transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-brand-blue text-white rounded-full shadow-2xl flex items-center justify-center relative group"
      >
        <div className="absolute inset-0 bg-brand-blue rounded-full animate-ping opacity-20 group-hover:opacity-40" />
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </motion.button>
    </div>
  );
}
