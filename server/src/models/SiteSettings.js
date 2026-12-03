import mongoose from 'mongoose'

const sectionConfigSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
)

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
      immutable: true,
    },
    siteTitle: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Darshan Tarsariya | Aspiring Full Stack Web Developer',
    },
    logoText: {
      type: String,
      trim: true,
      maxlength: 12,
      default: 'DT.',
    },
    defaultTheme: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark',
    },
    primaryColor: {
      type: String,
      trim: true,
      default: '#a855f7',
      match: [/^#[0-9a-fA-F]{6}$/, 'Primary color must be a valid hex code'],
    },
    secondaryColor: {
      type: String,
      trim: true,
      default: '#3b82f6',
      match: [/^#[0-9a-fA-F]{6}$/, 'Secondary color must be a valid hex code'],
    },
    accentColor: {
      type: String,
      trim: true,
      default: '#22d3ee',
      match: [/^#[0-9a-fA-F]{6}$/, 'Accent color must be a valid hex code'],
    },
    fontFamily: {
      type: String,
      enum: ['Space Grotesk', 'Inter', 'Plus Jakarta Sans', 'JetBrains Mono'],
      default: 'Space Grotesk',
    },
    borderRadius: {
      type: String,
      enum: ['sharp', 'rounded', 'pill'],
      default: 'rounded',
    },
    sectionSpacing: {
      type: String,
      enum: ['compact', 'normal', 'relaxed'],
      default: 'normal',
    },
    animationsEnabled: {
      type: Boolean,
      default: true,
    },
    sections: {
      type: [sectionConfigSchema],
      default: [
        { id: 'home', label: 'Home', visible: true, order: 0 },
        { id: 'about', label: 'About', visible: true, order: 1 },
        { id: 'skills', label: 'Skills', visible: true, order: 2 },
        { id: 'projects', label: 'Projects', visible: true, order: 3 },
        { id: 'experience', label: 'Experience', visible: true, order: 4 },
        { id: 'github', label: 'GitHub', visible: true, order: 5 },
        { id: 'contact', label: 'Contact', visible: true, order: 6 },
      ],
    },
  },
  { timestamps: true }
)

const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema)

export default SiteSettings
