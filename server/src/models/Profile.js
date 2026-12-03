import mongoose from 'mongoose'

const otherLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    url: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { _id: false }
)

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
      immutable: true,
    },
    brandLogo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 12,
      default: 'DT.',
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    shortName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    animatedRoles: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    heroIntro: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    aboutMe: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    careerGoals: {
      type: String,
      trim: true,
      maxlength: 800,
      default: '',
    },
    availability: {
      active: { type: Boolean, default: true },
      label: { type: String, trim: true, maxlength: 140, default: '' },
    },
    interests: {
      type: [String],
      default: [],
    },
    spokenLanguages: {
      type: [String],
      default: [],
    },
    socials: {
      githubUsername: { type: String, trim: true, maxlength: 60, default: '' },
      githubUrl: { type: String, trim: true, maxlength: 300, default: '' },
      linkedinUrl: { type: String, trim: true, maxlength: 300, default: '' },
      email: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
      phone: { type: String, trim: true, maxlength: 30, default: '' },
      websiteUrl: { type: String, trim: true, maxlength: 300, default: '' },
      twitterUrl: { type: String, trim: true, maxlength: 300, default: '' },
      otherLinks: { type: [otherLinkSchema], default: [] },
    },
    resume: {
      resumeUrl: { type: String, trim: true, maxlength: 400, default: '' },
      fileName: { type: String, trim: true, maxlength: 140, default: 'Darshan_Tarsariya_Resume.pdf' },
      showResumeButton: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
)

const Profile = mongoose.model('Profile', profileSchema)

export default Profile
