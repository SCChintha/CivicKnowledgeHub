import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z, ZodError } from 'zod';

import { connectDB, getConfig } from './db.js';
import {
  User,
  Progress,
  ClassRoom,
  CustomQuiz,
  ArticleVerification,
  CustomContent,
  Message,
} from './models.js';
import {
  AppError,
  asyncHandler,
  authenticate,
  optionalAuth,
  authorize,
  requireApproved,
} from './authMiddleware.js';
import { BADGE_CATALOG, updateStreak, evaluateBadges } from './gamification.js';

const app = express();

// Trust Vercel / reverse-proxy headers so express-rate-limit identifies client IPs safely
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowed = getConfig()
        .clientUrl.split(',')
        .map((s) => s.trim());
      if (
        allowed.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        /^http:\/\/localhost:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Ensure MongoDB is connected on Vercel Serverless cold starts
app.use(
  '/api',
  asyncHandler(async (_req, _res, next) => {
    if (getConfig().nodeEnv !== 'test') {
      await connectDB();
    }
    next();
  })
);

const skipInTest = () => getConfig().nodeEnv === 'test';
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTest,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTest,
});

app.use('/api', apiLimiter);

function validate(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return next(new AppError(400, details[0]?.message || 'Validation failed', details));
      }
      next(err);
    }
  };
}

function signToken(user) {
  const { jwtSecret, jwtExpiresIn } = getConfig();
  return jwt.sign({ sub: user._id.toString(), role: user.role }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });
}

// Validation schemas
const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['admin', 'educator', 'citizen', 'legalExpert']),
  language: z.enum(['en', 'hi', 'te']).optional().default('en'),
  classCode: z.string().trim().toUpperCase().max(20).optional().nullable(),
  institution: z.string().trim().max(160).optional().default(''),
  specialization: z.string().trim().max(160).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['admin', 'educator', 'citizen', 'legalExpert']).optional(),
});

const progressSchema = z.object({
  readArticleNumber: z.string().trim().toUpperCase().optional(),
  toggleKnownCardId: z.string().trim().optional(),
  knownCardAction: z.enum(['add', 'remove', 'toggle']).optional().default('toggle'),
  classCode: z.string().trim().toUpperCase().max(20).optional(),
  language: z.enum(['en', 'hi', 'te']).optional(),
});

const quizSubmitSchema = z.object({
  score: z.number().int().min(0).optional(),
  total: z.number().int().min(1).optional(),
  category: z.string().trim().optional().default('mixed'),
  classCode: z.string().trim().toUpperCase().optional().nullable(),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedIndex: z.number().int().min(0).max(3),
      })
    )
    .optional(),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  subject: z.string().trim().min(3, 'Subject is required').max(160),
  category: z
    .enum(['general', 'feedback', 'correction', 'educator-inquiry', 'accessibility'])
    .optional()
    .default('general'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2500),
});

const classSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, 'Class code must be at least 4 characters')
    .max(20)
    .regex(/^[A-Z0-9_-]+$/, 'Use letters, numbers, hyphens, or underscores'),
  name: z.string().trim().min(2, 'Class name is required').max(120),
  description: z.string().trim().max(500).optional().default(''),
  studyList: z.array(z.string().trim().toUpperCase()).optional().default([]),
});

const localizedSchema = z.object({
  en: z.string().trim().min(1, 'English text is required'),
  hi: z.string().trim().optional().default(''),
  te: z.string().trim().optional().default(''),
});

const customQuizSchema = z.object({
  scenario: localizedSchema,
  prompt: localizedSchema,
  options: z.array(localizedSchema).min(2).max(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: localizedSchema,
  articleNumber: z.string().trim().min(1).toUpperCase(),
  category: z.string().trim().optional().default('fundamental-rights'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
  classCode: z.string().trim().toUpperCase().optional().nullable(),
  published: z.boolean().optional().default(true),
});

const verifySchema = z.object({
  verified: z.boolean().optional().default(true),
  expertNote: z.string().trim().max(2000).optional(),
  landmarkCase: z
    .object({
      title: z.string().trim().min(3),
      year: z.number().int().min(1950).max(2100),
      citation: z.string().trim().optional().default(''),
      summary: z.string().trim().min(10).max(1500),
    })
    .optional(),
});

const landmarkCaseSchema = z.object({
  title: z.string().trim().min(3, 'Case title is required'),
  year: z.number().int().min(1950).max(2100),
  citation: z.string().trim().optional().default(''),
  summary: z.string().trim().min(10, 'Case summary is required').max(1500),
});

// Health
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Know Your Constitution Serverless MongoDB API',
    status: 'ok',
  });
});

// Auth routes
app.post(
  '/api/auth/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, role, language, classCode, institution, specialization } =
      req.body;

    if (role === 'admin') {
      throw new AppError(403, 'Admin accounts cannot be self-registered.');
    }

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    let validClass = null;
    if (classCode) {
      validClass = await ClassRoom.findOne({ code: classCode, active: true });
      if (!validClass) {
        throw new AppError(404, `Class code "${classCode}" was not found or is inactive.`);
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const approved = role === 'citizen';

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      approved,
      language: language || 'en',
      classCode: validClass ? validClass.code : null,
      institution: institution || '',
      specialization: specialization || '',
    });

    if (validClass) {
      await ClassRoom.updateOne({ _id: validClass._id }, { $addToSet: { students: user._id } });
    }

    await Progress.create({ userId: user._id });

    res.status(201).json({
      success: true,
      message: approved
        ? 'Account created successfully.'
        : 'Account created and awaiting Admin approval.',
      token: signToken(user),
      user: user.toSafeJSON(),
    });
  })
);

app.post(
  '/api/auth/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !(await user.comparePassword(password))) {
      throw new AppError(401, 'Invalid email or password.');
    }

    if (role && user.role !== role) {
      throw new AppError(
        403,
        `Role mismatch. This account is registered as "${user.role}", not "${role}".`
      );
    }

    res.json({
      success: true,
      token: signToken(user),
      user: user.toSafeJSON(),
    });
  })
);

app.get(
  '/api/auth/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ success: true, user: req.user.toSafeJSON() });
  })
);

// Public live MongoDB overlays
app.get(
  '/api/content/overrides',
  asyncHandler(async (_req, res) => {
    const [verifications, customContent, publicQuizzes] = await Promise.all([
      ArticleVerification.find(),
      CustomContent.find(),
      CustomQuiz.find({ published: true, classCode: null }).sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      verifications,
      customContent,
      publicQuizzes,
    });
  })
);

// Class lookup
app.get(
  '/api/classes/:code',
  asyncHandler(async (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const classroom = await ClassRoom.findOne({ code, active: true }).populate(
      'educatorId',
      'name institution'
    );
    if (!classroom) {
      throw new AppError(404, `Class code "${code}" was not found or is inactive.`);
    }

    const quizzes = await CustomQuiz.find({ classCode: code, published: true }).sort({
      createdAt: 1,
    });

    res.json({
      success: true,
      classroom: {
        code: classroom.code,
        name: classroom.name,
        description: classroom.description,
        studyList: classroom.studyList,
        educator: classroom.educatorId,
      },
      quizzes,
    });
  })
);

async function getOrCreateProgress(userId) {
  let doc = await Progress.findOne({ userId });
  if (!doc) doc = await Progress.create({ userId });
  return doc;
}

app.get(
  '/api/progress',
  authenticate,
  asyncHandler(async (req, res) => {
    const progress = await getOrCreateProgress(req.user._id);
    let joinedClass = null;
    if (req.user.classCode) {
      joinedClass = await ClassRoom.findOne({ code: req.user.classCode }).populate(
        'educatorId',
        'name institution'
      );
    }

    res.json({
      success: true,
      progress,
      badgeCatalog: BADGE_CATALOG.map(({ id, name, description }) => ({
        id,
        name,
        description,
      })),
      joinedClass,
    });
  })
);

app.put(
  '/api/progress',
  authenticate,
  validate(progressSchema),
  asyncHandler(async (req, res) => {
    const { readArticleNumber, toggleKnownCardId, knownCardAction, classCode, language } =
      req.body;
    const progress = await getOrCreateProgress(req.user._id);

    if (readArticleNumber && !progress.readArticles.includes(readArticleNumber)) {
      progress.readArticles.push(readArticleNumber);
    }

    if (toggleKnownCardId) {
      const idx = progress.knownCards.indexOf(toggleKnownCardId);
      if (knownCardAction === 'add') {
        if (idx === -1) progress.knownCards.push(toggleKnownCardId);
      } else if (knownCardAction === 'remove') {
        if (idx !== -1) progress.knownCards.splice(idx, 1);
      } else {
        if (idx === -1) progress.knownCards.push(toggleKnownCardId);
        else progress.knownCards.splice(idx, 1);
      }
    }

    let joinedClass = null;
    if (classCode) {
      const classroom = await ClassRoom.findOne({ code: classCode, active: true });
      if (!classroom) {
        throw new AppError(404, `Class code "${classCode}" not found or inactive.`);
      }
      await User.updateOne({ _id: req.user._id }, { classCode: classroom.code });
      await ClassRoom.updateOne(
        { _id: classroom._id },
        { $addToSet: { students: req.user._id } }
      );
      req.user.classCode = classroom.code;
      joinedClass = classroom;
    }

    if (language) {
      await User.updateOne({ _id: req.user._id }, { language });
      req.user.language = language;
    }

    updateStreak(progress);
    const newBadges = evaluateBadges(progress);
    await progress.save();

    res.json({
      success: true,
      progress,
      newBadges,
      joinedClass,
      classCode: req.user.classCode,
    });
  })
);

app.post(
  '/api/quiz/submit',
  optionalAuth,
  validate(quizSubmitSchema),
  asyncHandler(async (req, res) => {
    const { answers, category, classCode } = req.body;
    let score = req.body.score ?? 0;
    let total = req.body.total ?? 0;
    const results = [];

    if (answers && answers.length > 0) {
      const ids = answers.map((a) => a.questionId);
      const dbQuestions = await CustomQuiz.find({ _id: { $in: ids } });
      const map = new Map(dbQuestions.map((q) => [q._id.toString(), q]));

      score = 0;
      for (const ans of answers) {
        const q = map.get(ans.questionId);
        if (!q) continue;
        const isCorrect = ans.selectedIndex === q.correctIndex;
        if (isCorrect) score += 1;
        results.push({
          questionId: q._id.toString(),
          selectedIndex: ans.selectedIndex,
          correctIndex: q.correctIndex,
          isCorrect,
          articleNumber: q.articleNumber,
          explanation: q.explanation,
        });
      }
      if (results.length > 0) total = results.length;
    }

    if (!total || total < 1) {
      throw new AppError(400, 'Quiz total must be at least 1.');
    }

    const percentage = Math.round((score / total) * 100);

    if (!req.user) {
      return res.json({
        success: true,
        saved: false,
        score,
        total,
        percentage,
        results,
        newBadges: [],
      });
    }

    const progress = await getOrCreateProgress(req.user._id);
    progress.quizAttempts.push({
      score,
      total,
      percentage,
      category: category || 'mixed',
      classCode: classCode || null,
      attemptedAt: new Date(),
    });

    updateStreak(progress);
    const newBadges = evaluateBadges(progress);
    await progress.save();

    res.json({
      success: true,
      saved: true,
      score,
      total,
      percentage,
      results,
      streak: progress.streak,
      badges: progress.badges,
      newBadges,
    });
  })
);

const handleContact = asyncHandler(async (req, res) => {
  const doc = await Message.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Your message has been saved.',
    id: doc._id,
  });
});

app.post('/api/contact', validate(contactSchema), handleContact);
app.post('/api/messages', validate(contactSchema), handleContact);

// Educator routes
const educatorRouter = express.Router();
educatorRouter.use(authenticate, authorize('educator', 'admin'), requireApproved);

educatorRouter.get(
  '/classes',
  asyncHandler(async (req, res) => {
    const filter = req.user.role === 'admin' ? {} : { educatorId: req.user._id };
    const classes = await ClassRoom.find(filter)
      .populate('students', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, classes });
  })
);

educatorRouter.post(
  '/classes',
  validate(classSchema),
  asyncHandler(async (req, res) => {
    const exists = await ClassRoom.findOne({ code: req.body.code });
    if (exists) throw new AppError(409, `Class code "${req.body.code}" already exists.`);
    const classroom = await ClassRoom.create({ ...req.body, educatorId: req.user._id });
    res.status(201).json({ success: true, classroom });
  })
);

educatorRouter.patch(
  '/classes/:id',
  asyncHandler(async (req, res) => {
    const classroom = await ClassRoom.findById(req.params.id);
    if (!classroom) throw new AppError(404, 'Class not found.');
    if (req.user.role !== 'admin' && classroom.educatorId.toString() !== req.user._id.toString()) {
      throw new AppError(403, 'You can only update your own classes.');
    }
    const { name, description, studyList, active } = req.body;
    if (name !== undefined) classroom.name = name;
    if (description !== undefined) classroom.description = description;
    if (Array.isArray(studyList)) classroom.studyList = studyList.map((s) => s.toUpperCase());
    if (typeof active === 'boolean') classroom.active = active;
    await classroom.save();
    res.json({ success: true, classroom });
  })
);

educatorRouter.delete(
  '/classes/:id',
  asyncHandler(async (req, res) => {
    const classroom = await ClassRoom.findById(req.params.id);
    if (!classroom) throw new AppError(404, 'Class not found.');
    if (req.user.role !== 'admin' && classroom.educatorId.toString() !== req.user._id.toString()) {
      throw new AppError(403, 'You can only delete your own classes.');
    }
    await classroom.deleteOne();
    res.json({ success: true, message: 'Class deleted.' });
  })
);

educatorRouter.get(
  '/quizzes',
  asyncHandler(async (req, res) => {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    const quizzes = await CustomQuiz.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, quizzes });
  })
);

educatorRouter.post(
  '/quizzes',
  validate(customQuizSchema),
  asyncHandler(async (req, res) => {
    if (req.body.classCode && req.user.role !== 'admin') {
      const owns = await ClassRoom.exists({
        code: req.body.classCode,
        educatorId: req.user._id,
      });
      if (!owns) {
        throw new AppError(403, `Class "${req.body.classCode}" does not belong to you.`);
      }
    }
    const question = await CustomQuiz.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, question });
  })
);

educatorRouter.delete(
  '/quizzes/:id',
  asyncHandler(async (req, res) => {
    const question = await CustomQuiz.findById(req.params.id);
    if (!question) throw new AppError(404, 'Quiz question not found.');
    if (req.user.role !== 'admin' && question.createdBy?.toString() !== req.user._id.toString()) {
      throw new AppError(403, 'You can only delete questions you created.');
    }
    await question.deleteOne();
    res.json({ success: true, message: 'Question deleted.' });
  })
);

educatorRouter.get(
  '/analytics',
  asyncHandler(async (req, res) => {
    const filter = req.user.role === 'admin' ? {} : { educatorId: req.user._id };
    const classes = await ClassRoom.find(filter).sort({ createdAt: -1 });

    const analytics = await Promise.all(
      classes.map(async (c) => {
        const students = await User.find({
          $or: [{ _id: { $in: c.students } }, { classCode: c.code }],
        }).select('name email');

        const progressDocs = await Progress.find({
          userId: { $in: students.map((s) => s._id) },
        });
        const pMap = new Map(progressDocs.map((p) => [p.userId.toString(), p]));

        const studentStats = students.map((st) => {
          const p = pMap.get(st._id.toString());
          const attempts = p?.quizAttempts || [];
          const avgScore = attempts.length
            ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
            : 0;
          return {
            studentId: st._id,
            name: st.name,
            email: st.email,
            articlesRead: p?.readArticles?.length || 0,
            knownCards: p?.knownCards?.length || 0,
            quizAttempts: attempts.length,
            averageScore: avgScore,
            currentStreak: p?.streak?.current || 0,
          };
        });

        const active = studentStats.filter((s) => s.quizAttempts > 0);
        const classAverageScore = active.length
          ? Math.round(active.reduce((sum, s) => sum + s.averageScore, 0) / active.length)
          : 0;

        return {
          classId: c._id,
          code: c.code,
          name: c.name,
          studyList: c.studyList,
          studentCount: studentStats.length,
          classAverageScore,
          students: studentStats,
        };
      })
    );

    res.json({ success: true, analytics });
  })
);

app.use('/api/educator', educatorRouter);

// Legal Expert routes
const expertRouter = express.Router();
expertRouter.use(authenticate, authorize('legalExpert', 'admin'), requireApproved);

expertRouter.get(
  '/verifications',
  asyncHandler(async (_req, res) => {
    const verifications = await ArticleVerification.find().sort({ articleNumber: 1 });
    res.json({ success: true, verifications });
  })
);

expertRouter.put(
  '/articles/:number/verify',
  validate(verifySchema),
  asyncHandler(async (req, res) => {
    const articleNumber = req.params.number.trim().toUpperCase();
    const { verified, expertNote, landmarkCase } = req.body;

    let doc = await ArticleVerification.findOne({ articleNumber });
    if (!doc) {
      doc = new ArticleVerification({ articleNumber });
    }

    doc.verified = verified;
    doc.verifiedBy = verified ? req.user._id : null;
    doc.verifiedByName = verified ? req.user.name : '';
    doc.verifiedBySpecialization = verified ? req.user.specialization || 'Constitutional Law' : '';
    doc.verifiedAt = verified ? new Date() : null;

    if (expertNote !== undefined) {
      doc.expertNote = expertNote;
    }

    if (landmarkCase) {
      doc.landmarkCases.push({ ...landmarkCase, addedBy: req.user._id });
    }

    await doc.save();

    res.json({
      success: true,
      message: verified
        ? `Article ${articleNumber} verified by Legal Expert.`
        : `Verification removed for Article ${articleNumber}.`,
      verification: doc,
    });
  })
);

expertRouter.post(
  '/articles/:number/cases',
  validate(landmarkCaseSchema),
  asyncHandler(async (req, res) => {
    const articleNumber = req.params.number.trim().toUpperCase();
    let doc = await ArticleVerification.findOne({ articleNumber });
    if (!doc) {
      doc = new ArticleVerification({ articleNumber });
    }
    doc.landmarkCases.push({ ...req.body, addedBy: req.user._id });
    await doc.save();

    res.status(201).json({
      success: true,
      message: `Landmark case added for Article ${articleNumber}.`,
      verification: doc,
    });
  })
);

app.use('/api/expert', expertRouter);

// Admin routes
const adminRouter = express.Router();
adminRouter.use(authenticate, authorize('admin'));

adminRouter.get(
  '/users',
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.role && req.query.role !== 'all') filter.role = req.query.role;
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, users: users.map((u) => u.toSafeJSON()) });
  })
);

adminRouter.patch(
  '/users/:id/approve',
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError(404, 'User not found.');
    user.approved = typeof req.body.approved === 'boolean' ? req.body.approved : true;
    await user.save();
    res.json({ success: true, user: user.toSafeJSON() });
  })
);

adminRouter.delete(
  '/users/:id',
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user._id.toString()) {
      throw new AppError(400, 'Cannot delete your own admin account.');
    }
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError(404, 'User not found.');
    await Progress.deleteOne({ userId: user._id });
    await user.deleteOne();
    res.json({ success: true, message: 'User deleted.' });
  })
);

adminRouter.get(
  '/analytics',
  asyncHandler(async (_req, res) => {
    const [
      totalUsers,
      pendingApprovals,
      verifiedArticles,
      customContentCount,
      customQuizzesCount,
      classesCount,
      unreadMessages,
      progressDocs,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: { $in: ['educator', 'legalExpert'] }, approved: false }),
      ArticleVerification.countDocuments({ verified: true }),
      CustomContent.countDocuments(),
      CustomQuiz.countDocuments(),
      ClassRoom.countDocuments(),
      Message.countDocuments({ status: 'new' }),
      Progress.find().select('quizAttempts readArticles'),
    ]);

    const totalQuizAttempts = progressDocs.reduce(
      (sum, p) => sum + (p.quizAttempts?.length || 0),
      0
    );

    res.json({
      success: true,
      analytics: {
        totalUsers,
        pendingApprovals,
        verifiedArticles,
        customContentCount,
        customQuizzesCount,
        classesCount,
        unreadMessages,
        totalQuizAttempts,
      },
    });
  })
);

adminRouter.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const items = await CustomContent.find().sort({ createdAt: -1 });
    res.json({ success: true, items });
  })
);

adminRouter.post(
  '/content',
  asyncHandler(async (req, res) => {
    const { kind, key, payload } = req.body;
    if (!['article', 'amendment', 'flashcard'].includes(kind) || !key || !payload) {
      throw new AppError(400, 'Valid kind, key, and payload are required.');
    }
    const item = await CustomContent.findOneAndUpdate(
      { kind, key: String(key).trim() },
      { kind, key: String(key).trim(), payload, createdBy: req.user._id },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true, item });
  })
);

adminRouter.delete(
  '/content/:id',
  asyncHandler(async (req, res) => {
    const deleted = await CustomContent.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError(404, 'Content item not found.');
    res.json({ success: true, message: 'Custom content item removed.' });
  })
);

adminRouter.get(
  '/quizzes',
  asyncHandler(async (_req, res) => {
    const quizzes = await CustomQuiz.find().sort({ createdAt: -1 });
    res.json({ success: true, quizzes });
  })
);

adminRouter.post(
  '/quizzes',
  validate(customQuizSchema),
  asyncHandler(async (req, res) => {
    const question = await CustomQuiz.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, question });
  })
);

adminRouter.delete(
  '/quizzes/:id',
  asyncHandler(async (req, res) => {
    const deleted = await CustomQuiz.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError(404, 'Quiz question not found.');
    res.json({ success: true, message: 'Quiz question removed.' });
  })
);

adminRouter.get(
  '/messages',
  asyncHandler(async (_req, res) => {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json({ success: true, messages });
  })
);

adminRouter.patch(
  '/messages/:id',
  asyncHandler(async (req, res) => {
    const msg = await Message.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status === 'new' ? 'new' : 'reviewed' },
      { new: true }
    );
    if (!msg) throw new AppError(404, 'Message not found.');
    res.json({ success: true, message: msg });
  })
);

app.use('/api/admin', adminRouter);

// 404 & Central Error Handler
app.use((req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

app.use((err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with these details already exists.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = err.message;
  }

  const body = { success: false, message };
  if (err.details) body.details = err.details;
  res.status(statusCode).json(body);
});

export default app;
