import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck, Globe, Users, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      icon: BookOpen,
      title: 'Plain-Language First',
      desc: 'Every constitutional article is paired with a citizen-friendly summary, an everyday real-life example, and why it matters to you.',
    },
    {
      icon: ShieldCheck,
      title: 'Verified Legal Scholarship',
      desc: 'Approved Legal Experts review articles, attach plain-language Expert Notes and Landmark Supreme Court cases, and issue Verified badges.',
    },
    {
      icon: Globe,
      title: 'Multilingual & Accessible',
      desc: 'Switch seamlessly between English, Hindi (हिन्दी), and Telugu (తెలుగు), listen via Web Speech read-aloud, adjust font sizes, and toggle dark mode.',
    },
    {
      icon: Users,
      title: 'Built for Classrooms & Self-Study',
      desc: 'Educators organize study lists and scenario quizzes under shareable class codes while learners track streaks, flashcards, and badges.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron">
          About the Portal
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-2 mb-4">
          Simplifying the Constitution of India for Every Citizen
        </h1>
        <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
          Know Your Constitution is an educational civic-awareness initiative built to bridge the gap between dense legal texts and everyday life. Whether you are a student preparing for civics exams, a first-time voter at 18, or a citizen seeking to know your rights during daily situations, our goal is clarity without jargon.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 p-6 shadow-sm"
            >
              <Icon className="w-7 h-7 text-[#ff9933] mb-3" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-2">
                {item.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-civic-navy text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold mb-1">
            Have a question, correction, or classroom request?
          </h2>
          <p className="text-sm text-slate-300">
            Reach out through our Contact page—messages are reviewed directly by our portal team.
          </p>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff9933] text-[#050519] font-bold text-sm hover:bg-amber-400 transition-colors shrink-0"
        >
          <span>Contact Us</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
