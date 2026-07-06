import React from 'react'

export const Textarea = React.forwardRef(({ className = '', ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={`w-full px-4 py-2.5 rounded-lg bg-background/60 border border-border text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:border-accent-primary transition-all duration-200 min-h-[100px] resize-y ${className}`}
      {...props}
    />
  )
})
Textarea.displayName = 'Textarea'
