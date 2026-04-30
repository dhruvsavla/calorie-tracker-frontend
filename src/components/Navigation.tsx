import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, UtensilsCrossed, Dumbbell, BarChart2,
  Scale, User, LogOut, Zap
} from 'lucide-react'
import { useLogout } from '../hooks/useAuth'
import { clsx } from 'clsx'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/log-meal', icon: UtensilsCrossed, label: 'Log Meal' },
  { to: '/log-workout', icon: Dumbbell, label: 'Log Workout' },
  { to: '/analysis', icon: BarChart2, label: 'Analysis' },
  { to: '/weight', icon: Scale, label: 'Weight' },
  { to: '/profile', icon: User, label: 'Profile' },
]

export function Navigation() {
  const location = useLocation()
  const logout = useLogout()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 glass border-r border-white/5 flex flex-col z-40">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg text-text-primary">CalorAI</h1>
            <p className="text-xs text-text-muted">Smart tracking</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          return (
            <NavLink key={to} to={to}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                className={clsx('nav-item', active && 'nav-item-active')}
              >
                <Icon size={18} className={active ? 'text-primary' : 'text-text-muted'} />
                <span className={active ? 'text-text-primary font-semibold' : ''}>{label}</span>
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                  />
                )}
              </motion.div>
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <motion.button
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          onClick={logout}
          className="nav-item w-full text-accent hover:bg-accent/10 hover:text-accent"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </motion.button>
      </div>
    </aside>
  )
}
