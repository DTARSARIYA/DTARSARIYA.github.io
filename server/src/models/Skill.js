import mongoose from 'mongoose'

export const SKILL_STAGES = [
  'Beginner',
  'Learning',
  'Familiar',
  'Practical Experience',
]

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      trim: true,
      maxlength: 50,
    },
    stage: {
      type: String,
      enum: SKILL_STAGES,
      default: 'Learning',
    },
    stageLevel: {
      type: Number,
      min: 1,
      max: 4,
      default: 2,
    },
    icon: {
      type: String,
      trim: true,
      maxlength: 50,
      default: '',
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

skillSchema.index({ published: 1, category: 1, order: 1 })

const Skill = mongoose.model('Skill', skillSchema)

export default Skill
