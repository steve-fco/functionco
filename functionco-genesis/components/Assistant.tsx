
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, X, Bot } from 'lucide-react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { sendMessageToGemini } from '../services/geminiService';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const Assistant: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { selectedCompany, filterByCompany, getConfig } = useCompany();
  const { state } = useData(); 
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `Hello! I'm the Functionco Assistant. I see you're viewing **${getConfig().name}**. How can I help with your projects today?` }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    const contextData = {
      projects: filterByCompany(state.projects),
      changeOrders: filterByCompany(state.changeOrders),
      tasks: filterByCompany(state.tasks),
      contractForms: filterByCompany(state.contractForms),
    };

    const response = await sendMessageToGemini(userMsg, contextData, selectedCompany);

    setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed right-8 bottom-28 w-96 h-[600px] z-50 glass-panel rounded-2xl flex flex-col shadow-[0_30px_100px_rgba(0,0,0,0.5)] animate-[scaleIn_0.2s_ease-out] overflow-hidden">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-2 text-white">
          <Sparkles size={18} className="text-accent" />
          <h2 className="font-bold text-base tracking-tight">Functionco AI</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-primary to-accent text-white shadow-lg' 
                : 'bg-white/10 text-slate-200 border border-white/5'
            }`}>
               {msg.role === 'assistant' && <Bot size={16} className="mb-1 text-accent inline mr-2" />}
               {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/5 rounded-2xl px-4 py-3">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white/5 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 glass-input rounded-xl px-4 py-2.5 text-sm placeholder-slate-500"
            placeholder="Ask about projects..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-white/10 hover:bg-white/20 text-white rounded-xl p-2.5 disabled:opacity-50 transition-colors border border-white/10"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
