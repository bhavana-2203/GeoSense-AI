import React from 'react'

export const Select = React.forwardRef(({ children, className = '', ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={`w-full px-4 py-2.5 rounded-lg bg-background/60 border border-border text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary/50 focus:border-accent-primary transition-all duration-200 cursor-pointer appearance-none ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 1rem center',
        backgroundSize: '1.25em'
      }}
      {...props}
    >
      {children}
    </select>
  )
})
Select.displayName = 'Select'
