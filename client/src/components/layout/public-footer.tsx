import { Link } from 'wouter';
import { footer } from '@shared/homepage-content';
import { publicNav } from '@shared/marketing-pages';
import { trustpilotProfileUrl, trustpilotLinkLabel } from '@shared/site-facts';
import { CookieSettingsLink } from '@/components/consent-bar';

/** Footer for public information pages; same links and wording as the homepage footer. */
export function PublicFooter() {
  return (
    <footer className="bg-brand-navy text-white py-12">
      <div className="container mx-auto px-6 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <p className="font-nunito font-bold text-xl mb-3">PlanWise ESL</p>
          <p className="text-white/60 text-sm max-w-md leading-relaxed">{footer.brandLine}</p>
        </div>
        <ul className="space-y-2 text-sm">
          {[
            ...publicNav,
            { label: 'Student Dashboard & Study PDF', href: '/student-experience' },
            { label: 'For Online Tutors', href: '/for/online-tutors' },
            { label: 'For Freelance Teachers', href: '/for/freelance-esl-teachers' },
            { label: 'For Language Schools', href: '/for/language-schools' },
            { label: 'For New ESL Teachers', href: '/for/new-esl-teachers' },
            { label: 'For Experienced ESL Teachers', href: '/for/experienced-esl-teachers' },
            { label: '4-Lesson Memory Example', href: '/compare/student-memory-proof' },
            { label: 'Blog', href: '/blog' },
            { label: 'Start Free Trial', href: '/auth?register=true' },
            { label: trustpilotLinkLabel, href: trustpilotProfileUrl, external: true },
            { label: 'Privacy', href: '/privacy' },
            { label: 'Terms', href: '/terms' },
          ].map((l: { label: string; href: string; serverPage?: boolean; external?: boolean }) => (
            <li key={l.href}>
              {l.external
                ? <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white">{l.label}</a>
                : l.serverPage
                ? <a href={l.href} className="text-white/60 hover:text-white">{l.label}</a>
                : <Link href={l.href} className="text-white/60 hover:text-white">{l.label}</Link>}
            </li>
          ))}
          <li>
            <CookieSettingsLink className="text-white/60 hover:text-white" />
          </li>
        </ul>
      </div>
      <p className="container mx-auto px-6 mt-8 text-white/40 text-sm">{footer.copyright}</p>
    </footer>
  );
}
