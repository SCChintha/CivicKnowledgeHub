import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();

  const focusLinkClass =
    'inline-flex items-center gap-1.5 text-sm text-slate-200 hover:text-[#ff9933] transition-colors rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9933] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050519]';

  return (
    <footer
      className="bg-[#050519] text-slate-100 border-t border-[#ff9933]/30 mt-auto"
      aria-label="Site footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
          {/* Column 1: Explore the Constitution */}
          <div>
            <h2 className="font-serif text-base font-bold tracking-wide text-[#ff9933] mb-4">
              {t('footer.exploreHeading')}
            </h2>
            <ul className="space-y-2.5">
              <li>
                <Link to="/preamble" className={focusLinkClass}>
                  {t('footer.preamble')}
                </Link>
              </li>
              <li>
                <Link to="/parts-schedules" className={focusLinkClass}>
                  {t('footer.partsSchedules')}
                </Link>
              </li>
              <li>
                <Link to="/amendments" className={focusLinkClass}>
                  {t('footer.amendments')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: About */}
          <div>
            <h2 className="font-serif text-base font-bold tracking-wide text-[#ff9933] mb-4">
              {t('footer.aboutHeading')}
            </h2>
            <ul className="space-y-2.5">
              <li>
                <Link to="/about" className={focusLinkClass}>
                  {t('footer.aboutPortal')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className={focusLinkClass}>
                  {t('footer.contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: References */}
          <div>
            <h2 className="font-serif text-base font-bold tracking-wide text-[#ff9933] mb-4">
              {t('footer.referencesHeading')}
            </h2>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://lawmin.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={focusLinkClass}
                >
                  <span>{t('footer.ministryLaw')}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href="https://egazette.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={focusLinkClass}
                >
                  <span>{t('footer.gazette')}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-400">{t('footer.bottomNote')}</p>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ff9933]" aria-hidden="true" />
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-white" aria-hidden="true" />
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#138808]" aria-hidden="true" />
            <span>Satyameva Jayate</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
