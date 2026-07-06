import React from 'react'

export const Label = ({ children, className = '', ...props }) => {
  return (
    <label
      className={`block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 ${className}`}
      {...props}
    >
      {children}
    </label>
  )
}
