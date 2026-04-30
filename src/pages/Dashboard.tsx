import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Flame, Droplets, Zap, Trophy, TrendingDown, UtensilsCrossed, Dumbbell } from 'lucide-react'
import { useMe } from '../hooks/useAuth'
import { useMeals, useDeleteMeal } from '../hooks/useMeals'
import { useWorkouts, useDeleteWorkout } from '../hooks/useWorkouts'
import { useTodayStats, useLogWater } from '../hooks/useAnalytics'
import { CalorieRing } from '../components/CalorieRing'
import { MacroBars } from '../components/MacroBars'
import { MealCard } from '../components/MealCard'
import { WorkoutCard } from '../components/WorkoutCard'
import { AIInsightCard } from '../components/AIInsightCard'
import { GlassCard } from '../components/ui/GlassCard'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import { SkeletonCard } from '../components/ui/SkeletonCard'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export function Dashboard() {
  const { data: user } = useMe()
  const { data: meals = [], isLoading: mealsLoading } = useMeals()
  const { data: workouts = [] } = useWorkouts()
  const { data: todayStats } = useTodayStats()
  const { mutate: deleteMeal } = useDeleteMeal()
  const { mutate: deleteWorkout } = useDeleteWorkout()
  const { mutate: logWater } = useLogWater()

  const stats = todayStats?.[0]
  const consumed = stats?.total_calories_consumed ?? 0
  const burned = stats?.total_calories_burned_exercise ?? 0
  const net = consumed - burned
  const water = stats?.water_intake_ml ?? 0
  const waterGlasses = Math.floor(water / 250)
  const calTarget = user?.daily_calorie_target ?? 2000

  const protein = stats?.total_protein_g ?? 0
  const carbs = stats?.total_carbs_g ?? 0
  // const fat = stats?.total_fat_g ?? 0
  const fat = stats?.total_fat_g ?? 0

  const netColor = net > calTarget * 1.1 ? 'text-accent' : net < calTarget * 0.6 ? 'text-amber' : 'text-secondary'

  const handleDeleteMeal = (id: number) => {
    deleteMeal(id, { onSuccess: () => toast.success('Meal removed') })
  }

  const handleDeleteWorkout = (id: number) => {
    deleteWorkout(id, { onSuccess: () => toast.success('Workout removed') })
  }

  const handleWater = () => {
    logWater(250, { onSuccess: () => toast.success('+250ml logged!') })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-header">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-text-muted mt-1">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/log-meal">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Log Meal
            </motion.button>
          </Link>
          <Link to="/log-workout">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary flex items-center gap-2 text-sm">
              <Dumbbell size={15} /> Log Workout
            </motion.button>
          </Link>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Calorie Ring */}
        <GlassCard className="col-span-12 lg:col-span-4 p-6 flex flex-col items-center">
          <h2 className="font-semibold text-text-primary mb-4 self-start">Today's Calories</h2>
          {mealsLoading ? (
            <div className="w-[220px] h-[220px] flex items-center justify-center">
              <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <CalorieRing consumed={consumed} target={calTarget} burned={burned} meals={meals} />
          )}
        </GlassCard>

        {/* Right column */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          {/* Stats row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <GlassCard className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Flame size={16} className="text-accent" />
                <span className="text-text-muted text-xs">Net Calories</span>
              </div>
              <AnimatedNumber value={net} className={`font-heading font-bold text-2xl ${netColor}`} suffix=" kcal" />
              <p className="text-text-muted text-xs mt-1">consumed − burned</p>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={16} className="text-amber" />
                <span className="text-text-muted text-xs">Burned</span>
              </div>
              <AnimatedNumber value={burned} className="font-heading font-bold text-2xl text-amber" suffix=" kcal" />
              <p className="text-text-muted text-xs mt-1">{workouts.length} workout{workouts.length !== 1 ? 's' : ''} today</p>
            </GlassCard>

            <GlassCard className="p-4 cursor-pointer hover:border-secondary/30 border border-transparent transition-all" onClick={handleWater}>
              <div className="flex items-center gap-2 mb-2">
                <Droplets size={16} className="text-secondary" />
                <span className="text-text-muted text-xs">Water (tap +)</span>
              </div>
              <div className="flex items-end gap-1.5">
                <AnimatedNumber value={water} className="font-heading font-bold text-2xl text-secondary" suffix="ml" />
              </div>
              <div className="flex gap-1 mt-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className={`w-4 h-4 rounded-full ${i < waterGlasses ? 'bg-secondary' : 'bg-surface-2'}`}
                    animate={i < waterGlasses ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Macros */}
          <GlassCard className="p-5">
            <h3 className="font-semibold text-text-primary mb-4">Macro Breakdown</h3>
            <MacroBars
              protein={protein} targetProtein={user?.daily_protein_target_g ?? 150}
              carbs={carbs} targetCarbs={user?.daily_carb_target_g ?? 200}
              fat={fat} targetFat={user?.daily_fat_target_g ?? 65}
            />
          </GlassCard>
        </div>

        {/* AI Tip */}
        <div className="col-span-12">
          <AIInsightCard />
        </div>

        {/* Meals list */}
        <div className="col-span-12 lg:col-span-7">
          <GlassCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <UtensilsCrossed size={16} className="text-primary" /> Today's Meals
              </h3>
              <Link to="/log-meal" className="text-xs text-primary hover:underline">+ Add meal</Link>
            </div>
            <div className="space-y-2">
              {mealsLoading ? (
                <><SkeletonCard /><SkeletonCard /></>
              ) : meals.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-4xl mb-2">🍽️</p>
                  <p className="text-text-muted text-sm">No meals logged yet today</p>
                  <Link to="/log-meal" className="text-primary text-sm hover:underline">Log your first meal →</Link>
                </div>
              ) : (
                <AnimatePresence>
                  {meals.map((meal) => (
                    <MealCard key={meal.id} meal={meal} onDelete={handleDeleteMeal} />
                  ))}
                </AnimatePresence>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Workouts */}
        <div className="col-span-12 lg:col-span-5">
          <GlassCard className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <Dumbbell size={16} className="text-secondary" /> Today's Workouts
              </h3>
              <Link to="/log-workout" className="text-xs text-secondary hover:underline">+ Add</Link>
            </div>
            <div className="space-y-2">
              {workouts.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-4xl mb-2">🏋️</p>
                  <p className="text-text-muted text-sm">No workouts logged</p>
                </div>
              ) : (
                <AnimatePresence>
                  {workouts.map((workout) => (
                    <WorkoutCard key={workout.id} workout={workout} onDelete={handleDeleteWorkout} />
                  ))}
                </AnimatePresence>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
