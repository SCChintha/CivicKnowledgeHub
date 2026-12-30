// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../api/index.js';
import { connectDB, disconnectDB } from '../api/_lib/db.js';
import { seedDatabase } from '../scripts/seed.js';
import { User, Message } from '../api/_lib/models.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
}, 30000);

afterAll(async () => {
  await disconnectDB();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

describe('Know Your Constitution Serverless MongoDB API', () => {
  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('Rejects public Admin self-registration with 403', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      email: 'fakeadmin@example.com',
      password: 'Password123',
      role: 'admin',
    });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/cannot be self-registered/i);
  });

  it('Role login check, Admin approval, Educator class/quiz, Legal Expert verify, Citizen progress, and Contact message', async () => {
    await seedDatabase();

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@knowyourconstitution.in',
      password: 'Admin@Constitution2026',
      role: 'admin',
    });
    expect(adminLogin.statusCode).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');
    const adminToken = adminLogin.body.token;

    const wrongRoleLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@knowyourconstitution.in',
      password: 'Admin@Constitution2026',
      role: 'citizen',
    });
    expect(wrongRoleLogin.statusCode).toBe(403);

    const eduReg = await request(app).post('/api/auth/register').send({
      name: 'Dr. Kavita Rao',
      email: 'kavita@school.edu',
      password: 'Password123',
      role: 'educator',
      institution: 'Civic High School',
    });
    expect(eduReg.statusCode).toBe(201);
    expect(eduReg.body.user.approved).toBe(false);
    const eduToken = eduReg.body.token;

    await request(app)
      .post('/api/educator/classes')
      .set('Authorization', `Bearer ${eduToken}`)
      .send({ code: 'POLITY2026', name: 'Polity 101', studyList: ['14', '21'] })
      .expect(403);

    const expReg = await request(app).post('/api/auth/register').send({
      name: 'Adv. Arjun Verma',
      email: 'arjun@law.in',
      password: 'Password123',
      role: 'legalExpert',
      specialization: 'Fundamental Rights',
    });
    expect(expReg.statusCode).toBe(201);
    expect(expReg.body.user.approved).toBe(false);
    const expToken = expReg.body.token;

    await request(app)
      .put('/api/expert/articles/15/verify')
      .set('Authorization', `Bearer ${expToken}`)
      .send({ verified: true, expertNote: 'Verified note' })
      .expect(403);

    await request(app)
      .patch(`/api/admin/users/${eduReg.body.user.id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approved: true })
      .expect(200);

    await request(app)
      .patch(`/api/admin/users/${expReg.body.user.id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approved: true })
      .expect(200);

    await request(app)
      .post('/api/educator/classes')
      .set('Authorization', `Bearer ${eduToken}`)
      .send({
        code: 'POLITY2026',
        name: 'Polity 101',
        studyList: ['14', '21'],
      })
      .expect(201);

    const createQuizRes = await request(app)
      .post('/api/educator/quizzes')
      .set('Authorization', `Bearer ${eduToken}`)
      .send({
        scenario: { en: 'A citizen is denied entry to a public well based on caste.' },
        prompt: { en: 'Which Article prohibits this discrimination?' },
        options: [{ en: 'Article 15' }, { en: 'Article 52' }],
        correctIndex: 0,
        explanation: { en: 'Article 15 prohibits caste discrimination in public spaces.' },
        articleNumber: '15',
        category: 'fundamental-rights',
        classCode: 'POLITY2026',
      });
    expect(createQuizRes.statusCode).toBe(201);

    const verifyRes = await request(app)
      .put('/api/expert/articles/15/verify')
      .set('Authorization', `Bearer ${expToken}`)
      .send({
        verified: true,
        expertNote: 'Article 15(2) binds private citizens on public access.',
        landmarkCase: {
          title: 'Indian Young Lawyers Association v. State of Kerala',
          year: 2018,
          summary: 'Examined Article 15 and Article 25 interplay on equal access.',
        },
      });
    expect(verifyRes.statusCode).toBe(200);
    expect(verifyRes.body.verification.verified).toBe(true);

    const citReg = await request(app).post('/api/auth/register').send({
      name: 'Rohan Iyer',
      email: 'rohan@citizen.in',
      password: 'Password123',
      role: 'citizen',
      classCode: 'POLITY2026',
    });
    expect(citReg.statusCode).toBe(201);
    expect(citReg.body.user.approved).toBe(true);
    const citToken = citReg.body.token;

    const savedCitizen = await User.findOne({ email: 'rohan@citizen.in' }).select('+passwordHash');
    expect(savedCitizen.passwordHash).not.toBe('Password123');
    expect(savedCitizen.passwordHash.startsWith('$2')).toBe(true);

    await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${citToken}`)
      .expect(403);

    const progressRes = await request(app)
      .put('/api/progress')
      .set('Authorization', `Bearer ${citToken}`)
      .send({ readArticleNumber: '14', toggleKnownCardId: 'fc-1' });
    expect(progressRes.statusCode).toBe(200);
    expect(progressRes.body.progress.readArticles).toContain('14');
    expect(progressRes.body.newBadges.some((b) => b.id === 'first-article')).toBe(true);

    const quizSubmitRes = await request(app)
      .post('/api/quiz/submit')
      .set('Authorization', `Bearer ${citToken}`)
      .send({
        answers: [{ questionId: createQuizRes.body.question._id, selectedIndex: 0 }],
        classCode: 'POLITY2026',
      });
    expect(quizSubmitRes.statusCode).toBe(200);
    expect(quizSubmitRes.body.score).toBe(1);
    expect(quizSubmitRes.body.saved).toBe(true);

    const analyticsRes = await request(app)
      .get('/api/educator/analytics')
      .set('Authorization', `Bearer ${eduToken}`);
    expect(analyticsRes.statusCode).toBe(200);
    expect(analyticsRes.body.analytics[0].studentCount).toBe(1);
    expect(analyticsRes.body.analytics[0].students[0].averageScore).toBe(100);

    await request(app)
      .post('/api/contact')
      .send({
        name: 'Priya Nair',
        email: 'priya@example.com',
        subject: 'Hindi audio improvement',
        category: 'accessibility',
        message: 'Please keep adding more regional examples for Article 21.',
      })
      .expect(201);
    expect(await Message.countDocuments()).toBe(1);

    const adminMessagesRes = await request(app)
      .get('/api/admin/messages')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminMessagesRes.statusCode).toBe(200);
    expect(adminMessagesRes.body.messages).toHaveLength(1);
  }, 30000);
});
