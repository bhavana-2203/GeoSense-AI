import React, { useState, useRef, useEffect } from 'react'
import { Send, X, MessageSquare, Terminal, Cpu, ArrowRight } from 'lucide-react'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { getMockChatResponse } from '../utils/mockData'
import { API_BASE_URL } from '../config'

export default function ChatWidget({ isOpen, onClose, isDemoMode }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am your GeoSense AI municipal command agent. Ask me anything about active incidents, statistics, or mitigation steps in your district.",
      source: 'System'
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || input
    if (!text.trim()) return

    if (!textToSend) setInput('')
    
    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)

    if (isDemoMode) {
      setTimeout(() => {
        const reply = getMockChatResponse(text, messages)
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: reply.response,
          source: reply.source
        }])
        setIsLoading(false)
      }, 500)
      return
    }

    try {
      const history = messages
        .filter(m => m.source !== 'System')
        .map(m => ({
          role: m.role,
          content: m.content
        }))

      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: text,
          history: history
        })
      })

      if (!response.ok) {
        throw new Error('Failed to reach assistant backend.')
      }

      const data = await response.json()
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response,
        source: data.source || 'Local fallback Engine'
      }])
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error connecting to AI Assistant: ${error.message}. Please verify the backend is running.`,
        source: 'Error Handler'
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const suggestions = [
    "Summarize system status",
    "List critical safety hazards",
    "What is our resolution ratio?",
    "Show active utility incidents"
  ]

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[450px] z-[2000] glass-panel-glow shadow-glass border-l border-border flex flex-col transition-all duration-300 animate-slide-in">
      <div className="p-4 border-b border-border/80 flex items-center justify-between bg-card/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-primary/20 flex items-center justify-center border border-accent-primary/30">
            <Terminal className="w-4 h-4 text-accent-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">GeoSense Operations Copilot</h3>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <Cpu className="w-3 h-3 text-emerald-400" />
              Connected to Local Workspace
            </p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 p-1 hover:bg-slate-800/60 rounded"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
          >
            <div 
              className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-accent-primary text-white rounded-br-none' 
                  : 'bg-card/90 border border-border/75 text-slate-200 rounded-bl-none'
              }`}
            >
              {msg.content}
            </div>
            {msg.source && (
              <span className="text-[9px] text-slate-500 mt-1 px-1">
                {msg.source === 'Gemini AI Engine' ? '⚡ ' : '⚙️ '}{msg.source}
              </span>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-1.5 mr-auto bg-card border border-border p-3.5 rounded-2xl rounded-bl-none max-w-[85%]">
            <span className="w-2 h-2 rounded-full bg-accent-primary animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2 h-2 rounded-full bg-accent-primary animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2 h-2 rounded-full bg-accent-primary animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {messages.length === 1 && (
        <div className="px-4 py-2 border-t border-border/30 bg-background/30">
          <p className="text-[10px] text-slate-500 font-medium mb-1.5">Suggested Queries:</p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s, idx) => (
              <button 
                key={idx}
                onClick={() => handleSendMessage(s)}
                className="text-[10px] bg-card border border-border/80 text-slate-300 px-2 py-1 rounded-lg hover:border-accent-primary/60 hover:text-white transition-all flex items-center gap-1 group"
              >
                {s}
                <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      )}

      <form 
        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
        className="p-4 border-t border-border bg-card/30 flex gap-2"
      >
        <Input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask local AI workspace assistant..."
          className="flex-1 bg-background/90"
        />
        <Button 
          type="submit" 
          disabled={!input.trim() || isLoading}
          className="w-10 h-10 px-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}
