export type Sex = 'male' | 'female' | 'other'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type Goal = 'lose_weight' | 'maintain' | 'gain_muscle'
export type GoalPace = 'slow' | 'moderate' | 'fast'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export type WorkoutType = 'cardio' | 'strength' | 'yoga' | 'sports' | 'other'
export type Intensity = 'low' | 'medium' | 'high'
export type InsightType = 'daily_tip' | 'weekly_report' | 'goal_check'

export interface User {
  id: number
  email: string
  full_name: string
  created_at: string
  age: number | null
  sex: Sex | null
  height_cm: number | null
  weight_kg: number | null
  activity_level: ActivityLevel | null
  dietary_restrictions: string | null
  allergies: string | null
  medical_notes: string | null
  goal: Goal | null
  goal_pace: GoalPace | null
  target_weight_kg: number | null
  daily_calorie_target: number | null
  daily_protein_target_g: number | null
  daily_carb_target_g: number | null
  daily_fat_target_g: number | null
  weekly_report_enabled: boolean
  timezone: string
}

export interface NutritionPlan {
  daily_calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  bmr: number
  tdee: number
  welcome_message: string
  tips: string[]
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface RegisterResponse {
  user: User
  access_token: string
  refresh_token: string
  nutrition_plan: NutritionPlan
}

export interface MealLog {
  id: number
  user_id: number
  logged_at: string
  meal_type: MealType
  description: string
  image_path: string | null
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  ai_confidence: number
  notes: string | null
}

export interface MealAnalyseResult {
  foods_detected: string[]
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  confidence: number
  meal_type: MealType
  description: string
  portion_size_notes?: string
}

export interface WorkoutLog {
  id: number
  user_id: number
  logged_at: string
  workout_type: WorkoutType
  description: string
  duration_minutes: number
  calories_burned: number
  intensity: Intensity
}

export interface WorkoutAnalyseResult {
  calories_burned: number
  met_value: number
  notes: string
  workout_type: WorkoutType
  description: string
  duration_minutes: number
  intensity: Intensity
}

export interface DailyStats {
  date: string
  total_calories_consumed: number
  total_protein_g: number
  total_carbs_g: number
  total_fat_g: number
  total_calories_burned_exercise: number
  net_calories: number
  goal_met: boolean
  water_intake_ml: number
}

export interface AnalyticsSummary {
  avg_daily_calories: number
  avg_protein_g: number
  avg_carbs_g: number
  avg_fat_g: number
  total_workouts: number
  days_on_goal: number
  days_tracked: number
  days_on_goal_pct: number
  current_streak: number
  total_calories_burned: number
  avg_net_calories: number
}

export interface WeightLog {
  id: number
  user_id: number
  logged_at: string
  weight_kg: number
  notes: string | null
}

export interface AIInsight {
  id: number
  insight_type: InsightType
  content: string
  created_at: string
}

export interface AIAnalysis {
  what_is_working: string
  what_needs_improvement: string
  recommendations: string[]
  projected_timeline: string
  overall_score: number
}
