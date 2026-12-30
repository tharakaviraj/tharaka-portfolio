import type { ReactNode } from 'react';

const links = [
  ['Explore', '/explore'],
  ['Case studies', '/case-studies'],
  ['Resume', '/resume'],
  ['Tech blog', '/blog'],
  ['Live status', '/status'],
  ['Achievements', '/achievements'],
] as const;

export default function SitePage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="site-page relative min-h-screen overflow-hidden bg-[#070b12] text-slate-100">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 opacity-40">
        <div className="absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-cyan-500/[.10] blur-[120px]" />
        <div className="absolute -bottom-48 -left-40 h-[34rem] w-[34rem] rounded-full bg-emerald-500/[.07] blur-[120px]" />
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(56,189,248,.10)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,.10)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>
      <header className="relative z-10 border-b border-white/[.08] bg-[#070b12]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-300/[.08] font-mono text-sm font-bold text-cyan-200">TV</span>
            <span><strong className="block text-sm tracking-wide text-white">THARAKA VIRAJ</strong><span className="mt-1 block font-mono text-[9px] uppercase tracking-[.18em] text-slate-500">Engineering / Cybersecurity</span></span>
          </a>
          <nav aria-label="Portfolio pages" className="flex max-w-full flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-slate-400 sm:gap-x-5">
            {links.map(([label, href]) => <a key={href} href={href} className="transition hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">{label}</a>)}
          </nav>
        </div>
      </header>
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="mb-4 flex items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-[.22em] text-emerald-300"><span className="h-px w-8 bg-emerald-300/60" />{eyebrow}</p>
          <h1 className="font-display text-4xl font-bold tracking-[-.045em] text-white sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">{description}</p>
        </div>
        {children}
      </div>
      <footer className="relative z-10 border-t border-white/[.08] px-4 py-7 text-center text-xs text-slate-500 sm:px-6">
        <p className="font-semibold tracking-wide text-slate-300">THARAKA VIRAJ</p>
        <p className="mt-2">Cybersecurity · Full-Stack AI · Hardware · Kegalle, Sri Lanka</p>
        <div className="mt-3 flex flex-wrap justify-center gap-4"><a className="hover:text-cyan-200" href="/">Main portfolio</a><a className="hover:text-cyan-200" href="mailto:tharaka.viraj7@gmail.com">Email</a><a className="hover:text-cyan-200" href="https://wa.me/94754913401" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
        <p className="mt-4 text-[10px] text-slate-600">© 2026 Tharaka Viraj Chathuranga</p>
      </footer>
    </main>
  );
}
