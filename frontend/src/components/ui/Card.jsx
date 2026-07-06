import React from 'react'

export const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`glass-panel rounded-xl p-5 shadow-glass overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export const CardHeader = ({ children, className = '' }) => (
  <div className={`mb-4 flex flex-col gap-1 ${className}`}>{children}</div>
)

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-lg font-semibold font-display tracking-tight text-slate-100 ${className}`}>{children}</h3>
)

export const CardDescription = ({ children, className = '' }) => (
  <p className={`text-sm text-slate-400 ${className}`}>{children}</p>
)

export const CardContent = ({ children, className = '' }) => (
  <div className={`${className}`}>{children}</div>
)

export const CardFooter = ({ children, className = '' }) => (
  <div className={`mt-4 flex items-center border-t border-border/40 pt-3 ${className}`}>{children}</div>
)
