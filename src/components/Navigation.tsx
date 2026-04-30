import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, UtensilsCrossed, Dumbbell, BarChart2,
  Scale, User, LogOut, Zap, Menu, X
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
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMenu = () => setMobileOpen(false)

  const sidebarContent = (
    <aside className="h-full w-64 glass border-r border-white/5 flex flex-col">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg text-text-primary">CalorAI</h1>
            <p className="text-xs text-text-muted">Smart tracking</p>
          </div>
        </div>
        <button onClick={closeMenu} className="md:hidden p-1 text-text-muted hover:text-text-primary">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          return (
            <NavLink key={to} to={to} onClick={closeMenu}>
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

  return (
    <>
      {/* Hamburger button — mobile only */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 md:hidden p-2.5 glass rounded-xl border border-white/10 text-text-muted hover:text-text-primary"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Desktop sidebar — always visible on md+ */}
      <div className="hidden md:block fixed left-0 top-0 h-full z-40">
        {sidebarContent}
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              onClick={closeMenu}
            />
            <motion.div
              key="drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed left-0 top-0 h-full z-50 md:hidden"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
