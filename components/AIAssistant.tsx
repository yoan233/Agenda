
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, AlertTriangle, CheckCircle, Info, Flame, Sparkles } from 'lucide-react';
import { generateAIResponse } from '../services/geminiService';
import { AppContextState, ChatMessage, AIAction, AIBanner } from '../types';
import { db } from '../db';
import { marked } from 'marked';
import katex from 'katex';

interface AIAssistantProps {
  context: AppContextState;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ context }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init', role: 'model', text: 'Salut ! Je suis ton coach Saint Jean. Analyse en cours...', timestamp: Date.now() }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isProcessing]);

  // --- RENDERER (Markdown + LaTeX) ---
  const renderMessage = (text: string) => {
    // 1. Rendu Markdown
    let html = marked.parse(text) as string;

    // 2. Rendu LaTeX (Remplace $...$ par le HTML KaTeX)
    html = html.replace(/\$([^$]+)\$/g, (match, latex) => {
      try {
        return katex.renderToString(latex, { throwOnError: false });
      } catch (e) {
        return match;
      }
    });

    return { __html: html };
  };

  // --- EXECUTION DES ACTIONS ---
  const executeAction = async (action: AIAction) => {
    try {
      switch (action.type) {
        case 'ADD_TASK':
          await db.homeTasks.add({
             title: action.payload.title,
             category: action.payload.category || 'general',
             priority: action.payload.priority || 1,
             completed: false
          });
          break;
        case 'ADD_EVENT':
           await db.events.add({
             title: action.payload.title,
             date: action.payload.date,
             time: action.payload.time,
             category: action.payload.category || 'general'
           });
           break;
        case 'ADD_SUBJECT':
           await db.subjects.add({
             name: action.payload.name,
             credits: action.payload.credits || 2,
             semester: action.payload.semester || 1,
             color: `hsl(${Math.random() * 360}, 70%, 50%)`,
             icon: 'book'
           });
           break;
      }
    } catch (e) {
      console.error("Échec de l'action", e);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsProcessing(true);

    try {
      // Appel au "Serveur" Gemini
      const response = await generateAIResponse(userMsg.text, context);
      
      // Exécution des actions si présentes
      if (response.action) {
        const actions = Array.isArray(response.action) ? response.action : [response.action];
        actions.forEach(executeAction);
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.reply,
        timestamp: Date.now(),
        banner: response.banner // Bannière intelligente
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Erreur critique du système. Vérifiez les logs.", timestamp: Date.now() }]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Composant pour les Bannières Intelligentes
  const SmartBanner: React.FC<{ banner: AIBanner }> = ({ banner }) => {
    const styles = {
      warning: "bg-orange-500/10 border-orange-500/30 text-orange-200",
      danger: "bg-red-500/10 border-red-500/30 text-red-200",
      success: "bg-green-500/10 border-green-500/30 text-green-200",
      info: "bg-blue-500/10 border-blue-500/30 text-blue-200"
    };
    const Icons = {
      warning: AlertTriangle,
      danger: Flame,
      success: CheckCircle,
      info: Info
    };
    const Icon = Icons[banner.type] || Info;

    return (
      <div className={`mb-3 p-3 rounded-xl border flex items-start gap-3 ${styles[banner.type]} animate-fade-in shadow-sm`}>
        <div className="mt-0.5 p-1 rounded-full bg-white/5">
            <Icon size={16} className="shrink-0" />
        </div>
        <div>
          <div className="font-bold text-xs uppercase tracking-widest mb-0.5">{banner.title}</div>
          <div className="text-sm opacity-90 leading-snug">{banner.message}</div>
        </div>
      </div>
    );
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-[var(--accent-primary)] text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-transform z-40 btn-glow ${isOpen ? 'hidden' : 'flex'}`}
      >
        <Sparkles size={24} />
      </button>

      <div 
        className={`fixed bottom-6 right-6 w-[90vw] max-w-[380px] h-[550px] max-h-[80vh] glass rounded-[2rem] flex flex-col shadow-2xl transition-all duration-300 transform z-50 border border-[var(--border-color)] overflow-hidden ${isOpen ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95 pointer-events-none'}`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/90 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-purple-600 flex items-center justify-center shadow-lg">
                <Bot size={20} className="text-white" />
            </div>
            <div>
                <h3 className="font-heading font-bold text-[var(--text-primary)] leading-tight">Coach IA</h3>
                <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest font-bold">Saint Jean v3.2</p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-full text-[var(--text-secondary)] transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[var(--bg-primary)]/50">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {msg.role === 'model' && (
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] text-[var(--accent-primary)] border border-[var(--border-color)] flex items-center justify-center shrink-0 shadow-sm mt-1">
                    <Bot size={14} />
                  </div>
              )}
              
              <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {/* Smart Banner Display */}
                {msg.banner && <SmartBanner banner={msg.banner} />}
                
                <div 
                  className={`p-3.5 rounded-2xl text-sm shadow-md leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[var(--accent-primary)] text-white rounded-tr-sm' 
                      : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-tl-sm border border-[var(--border-color)]'
                  }`}
                >
                  <div className="prose prose-invert prose-sm max-w-none [&>p]:mb-2 last:[&>p]:mb-0" dangerouslySetInnerHTML={renderMessage(msg.text)} />
                </div>
                <span className="text-[10px] text-[var(--text-secondary)] mt-1 px-1 opacity-60">
                    {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>
          ))}
          
          {/* Loading Indicator */}
          {isProcessing && (
             <div className="flex gap-3 animate-pulse">
               <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center shrink-0 border border-[var(--border-color)]">
                 <Sparkles size={14} className="text-[var(--accent-primary)]" />
               </div>
               <div className="bg-[var(--bg-tertiary)] px-4 py-3 rounded-2xl rounded-tl-sm border border-[var(--border-color)] flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 bg-[var(--text-secondary)] rounded-full animate-bounce"></div>
                   <div className="w-1.5 h-1.5 bg-[var(--text-secondary)] rounded-full animate-bounce delay-100"></div>
                   <div className="w-1.5 h-1.5 bg-[var(--text-secondary)] rounded-full animate-bounce delay-200"></div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/90 backdrop-blur flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
                if(e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                }
            }}
            placeholder="Demander quelque chose..."
            rows={1}
            className="flex-1 bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] border border-[var(--border-color)] transition-all shadow-inner resize-none max-h-[100px] custom-scrollbar"
            style={{ minHeight: '46px' }}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            className="p-3 bg-[var(--accent-primary)] text-white rounded-xl hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg h-[46px] w-[46px] flex items-center justify-center"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </>
  );
};
