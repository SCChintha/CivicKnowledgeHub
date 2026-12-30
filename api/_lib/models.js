import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = ['admin', 'educator', 'citizen', 'legalExpert'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true },
    approved: {
      type: Boolean,
      default: function () {
        return this.role === 'citizen' || this.role === 'admin';
      },
    },
    language: { type: String, enum: ['en', 'hi', 'te'], default: 'en' },
    classCode: { type: String, trim: true, uppercase: true, default: null },
    institution: { type: String, trim: true, default: '' },
    specialization: { type: String, trim: true, default: '' },
  },
  { collection: 'users', timestamps: true }
);

userSchema.index({ role: 1, approved: 1 });
userSchema.index({ classCode: 1 });

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    approved: this.approved,
    language: this.language,
    classCode: this.classCode,
    institution: this.institution,
    specialization: this.specialization,
    createdAt: this.createdAt,
  };
};

const progressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    readArticles: [{ type: String, trim: true, uppercase: true }],
    knownCards: [{ type: String, trim: true }],
    quizAttempts: [
      {
        score: { type: Number, required: true },
        total: { type: Number, required: true },
        percentage: { type: Number, required: true },
        category: { type: String, default: 'mixed' },
        classCode: { type: String, default: null },
        attemptedAt: { type: Date, default: Date.now },
      },
    ],
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActiveDate: { type: String, default: null },
    },
    badges: [
      {
        id: String,
        name: String,
        description: String,
        earnedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { collection: 'progress', timestamps: true }
);

const classRoomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    educatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studyList: [{ type: String, trim: true, uppercase: true }],
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    active: { type: Boolean, default: true },
  },
  { collection: 'classes', timestamps: true }
);
classRoomSchema.index({ educatorId: 1 });

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, default: '', trim: true },
    te: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const customQuizSchema = new mongoose.Schema(
  {
    scenario: { type: localizedTextSchema, required: true },
    prompt: { type: localizedTextSchema, required: true },
    options: { type: [localizedTextSchema], required: true },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: localizedTextSchema, required: true },
    articleNumber: { type: String, required: true, trim: true, uppercase: true },
    category: { type: String, default: 'fundamental-rights', trim: true },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    classCode: { type: String, trim: true, uppercase: true, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    published: { type: Boolean, default: true },
  },
  { collection: 'quizQuestions', timestamps: true }
);
customQuizSchema.index({ classCode: 1, published: 1 });
customQuizSchema.index({ createdBy: 1 });

const articleVerificationSchema = new mongoose.Schema(
  {
    articleNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    verified: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedByName: { type: String, default: '' },
    verifiedBySpecialization: { type: String, default: '' },
    verifiedAt: { type: Date, default: null },
    expertNote: { type: String, default: '', trim: true },
    landmarkCases: [
      {
        title: { type: String, required: true, trim: true },
        year: { type: Number, required: true },
        citation: { type: String, default: '', trim: true },
        summary: { type: String, required: true, trim: true },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      },
    ],
  },
  { collection: 'articleVerifications', timestamps: true }
);

const customContentSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ['article', 'amendment', 'flashcard'],
      required: true,
    },
    key: { type: String, required: true, trim: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { collection: 'customContent', timestamps: true }
);
customContentSchema.index({ kind: 1, key: 1 }, { unique: true });

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['general', 'feedback', 'correction', 'educator-inquiry', 'accessibility'],
      default: 'general',
    },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'reviewed'], default: 'new' },
  },
  { collection: 'messages', timestamps: true }
);
messageSchema.index({ status: 1, createdAt: -1 });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Progress = mongoose.models.Progress || mongoose.model('Progress', progressSchema);
export const ClassRoom = mongoose.models.ClassRoom || mongoose.model('ClassRoom', classRoomSchema);
export const CustomQuiz =
  mongoose.models.CustomQuiz || mongoose.model('CustomQuiz', customQuizSchema);
export const ArticleVerification =
  mongoose.models.ArticleVerification ||
  mongoose.model('ArticleVerification', articleVerificationSchema);
export const CustomContent =
  mongoose.models.CustomContent || mongoose.model('CustomContent', customContentSchema);
export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
