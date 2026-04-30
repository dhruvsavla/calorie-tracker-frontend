import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Type, Image, Upload, Check, Edit2, Loader2 } from 'lucide-react'
import { useAnalyseMeal, useAnalyseMealImage, useCreateMeal } from '../hooks/useMeals'
import type { MealAnalyseResult, MealType } from '../types'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: 'border-primary/60 bg-primary/10 text-primary',
  lunch: 'border-secondary/60 bg-secondary/10 text-secondary',
  dinner: 'border-amber/60 bg-amber/10 text-amber',
  snack: 'border-accent/60 bg-accent/10 text-accent',
}

export function LogMeal() {
  const [tab, setTab] = useState<'text' | 'image'>('text')
  const [mealType, setMealType] = useState<MealType>('lunch')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [result, setResult] = useState<MealAnalyseResult | null>(null)
  const [editingResult, setEditingResult] = useState<MealAnalyseResult | null>(null)

  const navigate = useNavigate()
  const { mutate: analyseText, isPending: analysingText } = useAnalyseMeal()
  const { mutate: analyseImage, isPending: analysingImage } = useAnalyseMealImage()
  const { mutate: createMeal, isPending: saving } = useCreateMeal()

  const isAnalysing = analysingText || analysingImage

  const onDrop = useCallback((files: File[]) => {
    const file = files[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setResult(null)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  })

  const handleTextAnalyse = () => {
    if (!description.trim()) return toast.error('Describe your meal first')
    analyseText({ description, meal_type: mealType }, {
      onSuccess: (r) => { setResult(r); setEditingResult({ ...r }) },
      onError: () => toast.error('Analysis failed — try again'),
    })
  }

  const handleImageAnalyse = () => {
    if (!imageFile) return toast.error('Upload an image first')
    const fd = new FormData()
    fd.append('file', imageFile)
    fd.append('meal_type', mealType)
    analyseImage(fd, {
      onSuccess: (r) => { setResult(r); setEditingResult({ ...r }) },
      onError: () => toast.error('Image analysis failed — try again'),
    })
  }

  const handleSave = () => {
    if (!editingResult) return
    createMeal({
      meal_type: mealType,
      description: editingResult.description || description,
      calories: editingResult.calories,
      protein_g: editingResult.protein_g,
      carbs_g: editingResult.carbs_g,
      fat_g: editingResult.fat_g,
      fiber_g: editingResult.fiber_g,
      ai_confidence: editingResult.confidence,
    } as any, {
      onSuccess: () => {
        toast.success('Meal logged!')
        navigate('/dashboard')
      },
      onError: () => toast.error('Failed to save meal'),
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="page-header">Log a Meal</h1>
        <p className="text-text-muted mt-1">Describe your meal or upload a photo — AI handles the rest</p>
      </div>

      {/* Meal type selector */}
      <div className="glass-card p-4">
        <p className="label mb-3">Meal type</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MEAL_TYPES.map((type) => (
            <motion.button
              key={type}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setMealType(type)}
              className={clsx(
                'py-2.5 rounded-xl text-sm font-medium border capitalize transition-all',
                mealType === type ? MEAL_COLORS[type] : 'border-white/10 text-text-muted hover:border-white/20'
              )}
            >
              {type}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 p-1 glass rounded-xl">
        {[{ key: 'text', icon: Type, label: 'Text Mode' }, { key: 'image', icon: Image, label: 'Image Mode' }].map(({ key, icon: Icon, label }) => (
          <motion.button
            key={key}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setTab(key as 'text' | 'image'); setResult(null) }}
            className={clsx(
              'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
              tab === key ? 'bg-gradient-primary text-white shadow-glow' : 'text-text-muted hover:text-text-primary'
            )}
          >
            <Icon size={15} /> {label}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'text' ? (
          <motion.div key="text" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
            <div className="glass-card p-5">
              <label className="label">What did you eat?</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. 2 scrambled eggs, 2 slices of whole wheat toast, a glass of orange juice"
                rows={4}
                className="input-field resize-none"
              />
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleTextAnalyse}
                disabled={isAnalysing || !description.trim()}
                className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
              >
                {isAnalysing ? <><Loader2 size={16} className="animate-spin" /> Analysing...</> : '🔍 Analyse with AI'}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="image" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
            <div className="glass-card p-5">
              {imagePreview ? (
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={imagePreview} alt="Meal preview" className="w-full h-48 object-cover" />
                    <button
                      onClick={() => { setImagePreview(null); setImageFile(null); setResult(null) }}
                      className="absolute top-2 right-2 bg-bg/80 text-white p-1.5 rounded-lg text-xs"
                    >
                      Change
                    </button>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleImageAnalyse}
                    disabled={isAnalysing}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {isAnalysing ? (
                      <><Loader2 size={16} className="animate-spin" /> Analysing image...</>
                    ) : '🔍 Analyse Photo'}
                  </motion.button>
                </div>
              ) : (
                <div
                  {...getRootProps()}
                  className={clsx(
                    'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
                    isDragActive ? 'border-primary bg-primary/10' : 'border-white/15 hover:border-primary/40'
                  )}
                >
                  <input {...getInputProps()} />
                  <Upload size={32} className="mx-auto text-text-muted mb-3" />
                  <p className="text-text-primary font-medium">Drop your meal photo here</p>
                  <p className="text-text-muted text-sm mt-1">or click to browse — JPEG, PNG, WebP up to 10MB</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result card */}
      <AnimatePresence>
        {result && editingResult && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="glass-card p-6 border border-secondary/30"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <span className="text-secondary">✓</span> Analysis Complete
              </h3>
              <span className="text-xs text-text-muted bg-surface-2 px-2 py-1 rounded-lg">
                {Math.round(editingResult.confidence * 100)}% confidence
              </span>
            </div>

            {result.foods_detected?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-text-muted mb-2">Detected foods:</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.foods_detected.map((f, i) => (
                    <span key={i} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">{f}</span>
                  ))}
                </div>
              </div>
            )}

            {result.portion_size_notes && (
              <p className="text-xs text-text-muted mb-4 italic">{result.portion_size_notes}</p>
            )}

            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Calories', key: 'calories', suffix: ' kcal', color: 'text-secondary' },
                { label: 'Protein', key: 'protein_g', suffix: 'g', color: 'text-primary' },
                { label: 'Carbs', key: 'carbs_g', suffix: 'g', color: 'text-secondary' },
                { label: 'Fat', key: 'fat_g', suffix: 'g', color: 'text-amber' },
              ].map(({ label, key, suffix, color }) => (
                <div key={key} className="bg-surface-2 rounded-xl p-3">
                  <label className="text-xs text-text-muted">{label}</label>
                  <div className="flex items-center gap-1 mt-1">
                    <input
                      type="number"
                      step={key === 'calories' ? '1' : '0.1'}
                      value={(editingResult as any)[key]}
                      onChange={(e) => setEditingResult((r) => r ? { ...r, [key]: parseFloat(e.target.value) || 0 } : r)}
                      className={`bg-transparent font-heading font-bold text-xl ${color} w-full border-0 outline-none`}
                    />
                    <span className="text-text-muted text-xs">{suffix}</span>
                  </div>
                </div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={saving}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Check size={16} /> Save Meal</>}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
