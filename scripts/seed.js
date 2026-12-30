import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { connectDB, disconnectDB, getConfig } from '../api/_lib/db.js';
import {
  User,
  Progress,
  ClassRoom,
  ArticleVerification,
  CustomQuiz,
} from '../api/_lib/models.js';

export async function seedDatabase() {
  const config = getConfig();
  const adminHash = await bcrypt.hash(config.adminPassword, 10);
  const demoHash = await bcrypt.hash('Demo@1234', 10);

  let admin = await User.findOne({ email: config.adminEmail });
  if (!admin) {
    admin = await User.create({
      name: config.adminName,
      email: config.adminEmail,
      passwordHash: adminHash,
      role: 'admin',
      approved: true,
      language: 'en',
    });
    await Progress.create({ userId: admin._id });
  }

  let expert = await User.findOne({ email: 'expert@knowyourconstitution.in' });
  if (!expert) {
    expert = await User.create({
      name: 'Adv. Meera Deshmukh',
      email: 'expert@knowyourconstitution.in',
      passwordHash: demoHash,
      role: 'legalExpert',
      approved: true,
      language: 'en',
      specialization: 'Constitutional & Fundamental Rights Law',
    });
    await Progress.create({ userId: expert._id });
  }

  let educator = await User.findOne({ email: 'educator@knowyourconstitution.in' });
  if (!educator) {
    educator = await User.create({
      name: 'Prof. Raghavendra Rao',
      email: 'educator@knowyourconstitution.in',
      passwordHash: demoHash,
      role: 'educator',
      approved: true,
      language: 'en',
      institution: 'National Civic Literacy Fellowship',
    });
    await Progress.create({ userId: educator._id });
  }

  let citizen = await User.findOne({ email: 'citizen@knowyourconstitution.in' });
  if (!citizen) {
    citizen = await User.create({
      name: 'Ananya Sharma',
      email: 'citizen@knowyourconstitution.in',
      passwordHash: demoHash,
      role: 'citizen',
      approved: true,
      language: 'en',
      classCode: 'CIVICS101',
    });
    await Progress.create({
      userId: citizen._id,
      readArticles: ['14', '21', '32'],
      streak: { current: 2, longest: 2, lastActiveDate: new Date().toISOString().slice(0, 10) },
      badges: [
        {
          id: 'first-article',
          name: 'Preamble Pioneer',
          description: 'Read your first constitutional article in plain language.',
        },
      ],
    });
  }

  let classroom = await ClassRoom.findOne({ code: 'CIVICS101' });
  if (!classroom) {
    classroom = await ClassRoom.create({
      code: 'CIVICS101',
      name: 'Constitutional Rights for First-Time Voters',
      description: 'Core Fundamental Rights, Duties, and Electoral Awareness module.',
      educatorId: educator._id,
      studyList: ['14', '15', '19', '21', '21A', '22', '32', '51A', '324'],
      students: [citizen._id],
      active: true,
    });
  }

  const initialVerifications = [
    {
      articleNumber: '14',
      expertNote:
        'Article 14 prohibits class legislation while permitting reasonable classification based on intelligible differentia with a rational nexus to the objective.',
    },
    {
      articleNumber: '19',
      expertNote:
        'Only the specific grounds listed in Articles 19(2) to 19(6) justify restrictions on these six citizen freedoms.',
    },
    {
      articleNumber: '21',
      expertNote:
        'Post-Maneka Gandhi (1978), any law affecting life or personal liberty must satisfy fairness, non-arbitrariness, and due process.',
    },
    {
      articleNumber: '22',
      expertNote:
        'Always verify that the police prepare a written arrest memo signed by a witness and produce the arrested person before a Magistrate within 24 hours.',
    },
    {
      articleNumber: '32',
      expertNote:
        'Citizens can approach the Supreme Court directly under Article 32 or their State High Court under Article 226 for speedy writ relief.',
    },
  ];

  for (const item of initialVerifications) {
    await ArticleVerification.updateOne(
      { articleNumber: item.articleNumber },
      {
        $setOnInsert: {
          articleNumber: item.articleNumber,
          verified: true,
          verifiedBy: expert._id,
          verifiedByName: expert.name,
          verifiedBySpecialization: expert.specialization,
          verifiedAt: new Date(),
          expertNote: item.expertNote,
          landmarkCases: [],
        },
      },
      { upsert: true }
    );
  }

  const existingClassQuiz = await CustomQuiz.countDocuments({ classCode: 'CIVICS101' });
  if (existingClassQuiz === 0) {
    await CustomQuiz.create({
      scenario: {
        en: 'A first-time 18-year-old voter discovers their polling booth officials are following independent rules set by the Election Commission rather than local municipal leaders.',
        hi: 'एक 18 वर्षीय पहली बार के मतदाता को पता चलता है कि मतदान केंद्र का संचालन स्थानीय नेताओं के बजाय स्वतंत्र निर्वाचन आयोग के नियमों से होता है।',
        te: '18 ఏళ్ల మొదటిసారి ఓటరు తమ పోలింగ్ కేంద్రం స్థానిక నాయకుల కింద కాకుండా స్వతంత్ర ఎన్నికల సంఘం నియమాల ప్రకారం నడుస్తుందని గమనించారు.',
      },
      prompt: {
        en: 'Which Article vests superintendence and control of Indian elections in an independent Election Commission?',
        hi: 'कौन सा अनुच्छेद भारत के चुनावों का नियंत्रण एक स्वतंत्र निर्वाचन आयोग को सौंपता है?',
        te: 'భారత ఎన్నికల పర్యవేక్షణను స్వతంత్ర ఎన్నికల సంఘానికి అప్పగించే ఆర్టికల్ ఏది?',
      },
      options: [
        { en: 'Article 324', hi: 'अनुच्छेद 324', te: 'ఆర్టికల్ 324' },
        { en: 'Article 17', hi: 'अनुच्छेद 17', te: 'ఆర్టికల్ 17' },
        { en: 'Article 44', hi: 'अनुच्छेद 44', te: 'ఆర్టికల్ 44' },
        { en: 'Article 52', hi: 'अनुच्छेद 52', te: 'ఆర్టికల్ 52' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'Article 324 empowers an independent Election Commission to ensure free and fair elections.',
        hi: 'अनुच्छेद 324 स्वतंत्र और निष्पक्ष चुनाव सुनिश्चित करने के लिए निर्वाचन आयोग को शक्ति देता है।',
        te: 'ఆర్టికల్ 324 స్వేచ్ఛాయుత, నిష్పక్షపాత ఎన్నికల కోసం ఎన్నికల సంఘానికి అధికారం ఇస్తుంది.',
      },
      articleNumber: '324',
      category: 'elections-local-bodies',
      difficulty: 'beginner',
      classCode: 'CIVICS101',
      createdBy: educator._id,
      published: true,
    });
  }

  return { admin, expert, educator, citizen, classroom };
}

const isDirectCli =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectCli) {
  const config = getConfig();
  connectDB()
    .then(async () => {
      await seedDatabase();
      console.log('Seed completed successfully!');
      console.log(`Admin login: ${config.adminEmail} / ${config.adminPassword}`);
      console.log('Demo Legal Expert: expert@knowyourconstitution.in / Demo@1234');
      console.log('Demo Educator: educator@knowyourconstitution.in / Demo@1234 (Class: CIVICS101)');
      console.log('Demo Citizen: citizen@knowyourconstitution.in / Demo@1234');
      await disconnectDB();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
