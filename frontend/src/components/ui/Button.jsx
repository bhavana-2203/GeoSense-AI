import React from 'react'

export const Button = ({ children, className = '', variant = 'primary', ...props }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-primary focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
  
  const variants = {
    primary: "bg-accent-primary text-white hover:bg-indigo-500 shadow-glow pulse-glow-hover",
    secondary: "bg-card border border-border text-slate-200 hover:bg-slate-800",
    danger: "bg-priority-high text-white hover:bg-red-500",
    success: "bg-priority-low text-white hover:bg-emerald-655",
    ghost: "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
  }
  
  return (
    <button
      className={`${baseStyle} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
