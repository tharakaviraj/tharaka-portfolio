import SitePage from '../components/site-page';

const features = [
  { number: '01', title: 'Project case studies', code: 'BUILD / ARCHITECTURE', copy: 'Deeper project breakdowns with goals, implementation notes, architecture flows and technology choices.', href: '/case-studies', action: 'Explore case studies' },
  { number: '02', title: 'Professional resume', code: 'PROFILE / PRINT', copy: 'A clean, print-ready technical resume based on published project and skills information. Save it as a PDF from your browser.', href: '/resume', action: 'Open resume' },
  { number: '03', title: 'Tech blog & field notes', code: 'RESEARCH / NOTES', copy: 'Practical writing on safer web apps, local AI workflows and authorised cybersecurity lab learning.', href: '/blog', action: 'Read field notes' },
  { number: '04', title: 'Live system status', code: 'MONITOR / HEALTH', copy: 'Live checks for the portfolio website, public source repository and CHESS ARENA PRO demo.', href: '/status', action: 'View service status' },
  { number: '05', title: 'Achievements & credentials', code: 'MILESTONES / VERIFIED', copy: 'Build milestones and a dedicated place for real certificates. Unverified qualifications are never displayed as credentials.', href: '/achievements', action: 'View achievements' },
];

export default function ExplorePage() {
  return (
    <SitePage eyebrow="Portfolio / Extended modules" title="Explore the engineering workspace." description="Five new areas make the portfolio more useful: deeper project stories, a printable resume, technical field notes, live service checks and verified achievements.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => (
          <article key={feature.number} className="group relative flex min-h-[250px] flex-col overflow-hidden rounded-[24px] border border-white/[.09] bg-[#0b1421]/90 p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30 hover:shadow-[0_24px_70px_-45px_rgba(34,211,238,.35)]">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-cyan-400/[.07] blur-3xl transition group-hover:bg-emerald-400/[.10]" />
            <div className="relative flex items-center justify-between"><span className="font-mono text-xs text-emerald-300">{feature.number}</span><span className="font-mono text-[9px] tracking-[.16em] text-slate-600">{feature.code}</span></div>
            <h2 className="relative mt-8 font-display text-xl font-bold text-white">{feature.title}</h2>
            <p className="relative mt-3 flex-1 text-sm leading-7 text-slate-400">{feature.copy}</p>
            <a href={feature.href} className="relative mt-6 inline-flex min-h-10 items-center gap-2 self-start rounded-xl border border-cyan-300/20 bg-cyan-300/[.06] px-4 text-xs font-bold text-cyan-200 transition hover:border-cyan-200/40 hover:bg-cyan-300/[.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">{feature.action}<span aria-hidden="true">↗</span></a>
          </article>
        ))}
      </div>
      <p className="mt-8 font-mono text-[10px] text-slate-600">MODULES: CASE STUDIES · RESUME · BLOG · STATUS · ACHIEVEMENTS</p>
    </SitePage>
  );
}
