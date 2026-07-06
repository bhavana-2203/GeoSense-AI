import React, { useState, useEffect } from 'react'
import Dashboard from './pages/Dashboard'
import ReportIssue from './pages/ReportIssue'
import { BarChart3, FileEdit } from 'lucide-react'
import { initializeMockStorage } from './utils/mockData'
import { API_BASE_URL } from './config'

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard') 
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [isConnectionChecked, setIsConnectionChecked] = useState(false)

  useEffect(() => {
    initializeMockStorage()

    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/reports`)
        if (res.ok) {
          setIsDemoMode(false)
        } else {
          setIsDemoMode(true)
        }
      } catch (e) {
        setIsDemoMode(true)
      } finally {
        setIsConnectionChecked(true)
      }
    }
    checkBackend()
  }, [])

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col">
      <header className="border-b border-border/80 bg-card/25 backdrop-blur-md sticky top-0 z-[1100]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <img 
              src="/logo.png" 
              alt="GeoSense AI Logo" 
              className="w-9 h-9 rounded-xl object-cover shadow-glow border border-accent-primary/20"
            />
            <div>
              <span className="font-display font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-300">
                GeoSense AI
              </span>
              <span className="text-[9px] uppercase tracking-widest font-extrabold text-accent-primary block -mt-1 font-sans">
                Local Command
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDemoMode(prev => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase border transition-all cursor-pointer select-none ${
                isDemoMode 
                  ? 'bg-amber-500/10 border-amber-500/35 text-amber-400 hover:bg-amber-500/20' 
                  : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400 hover:bg-emerald-500/20'
              }`}
              title="Click to manually toggle Live API or Mock Demo Mode"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'}`}></span>
              {isDemoMode ? '⚡ Demo Mode' : '🟢 Live API'}
            </button>

            <nav className="flex items-center gap-1.5 sm:gap-2 border-l border-border/80 pl-3">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all border ${
                  currentView === 'dashboard'
                    ? 'bg-accent-primary/10 border-accent-primary/45 text-white shadow-glow'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Command Center
              </button>
              <button
                onClick={() => setCurrentView('report')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all border ${
                  currentView === 'report'
                    ? 'bg-accent-primary/10 border-accent-primary/45 text-white shadow-glow'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <FileEdit className="w-3.5 h-3.5" />
                Report Issue
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all">
        {currentView === 'dashboard' ? (
          <Dashboard isDemoMode={isDemoMode} />
        ) : (
          <ReportIssue isDemoMode={isDemoMode} />
        )}
      </main>

      <footer className="border-t border-border/60 py-4 bg-card/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500">
          <p>© {new Date().getFullYear()} GeoSense AI. Zero-Cost, Local-First Spatial Service Harness.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              FastAPI + PostGIS (Active)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
              Gemini Local Pipeline (Active)
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
