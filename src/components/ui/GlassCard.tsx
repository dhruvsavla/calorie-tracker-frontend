import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode } from 'react'
import { clsx } from 'clsx'

interface Props extends HTMLMotionProps<'div'> {
  children: ReactNode
  className?: string
  glow?: boolean
  hover?: boolean
}

export function GlassCard({ children, className, glow, hover = false, ...props }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -2, boxShadow: '0 8px 32px rgba(108, 99, 255, 0.15)' } : undefined}
      className={clsx(
        'glass-card',
        glow && 'shadow-glow',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  )
}
